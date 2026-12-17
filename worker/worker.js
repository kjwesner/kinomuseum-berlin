const ALLOWED_ORIGINS = new Set([
  "https://kinomuseumberlin.de",
  "https://www.kinomuseumberlin.de",
  "https://kinomuseum-berlin.pages.dev",
  "http://127.0.0.1:4173",
  "http://localhost:4173",
  "http://localhost:5173",
  "http://127.0.0.1:5173"
]);

const DEFAULT_ADMIN_EMAILS = ["karl.johann.wesner@gmail.com"];
const SENDER_FROM = "Kinomuseum Berlin <noreply@kinomuseumberlin.de>";
const MAILBOX_ADDRESS = "info@kinomuseumberlin.de";
const MAILBOX_FROM = "Kinomuseum Berlin e. V. <info@kinomuseumberlin.de>";
const FORWARD_CC_ADDRESS = "kinomuseumberlin@gmail.com";
const FORWARD_BCC_ADDRESS = "jakob.luis.wesner@gmail.com";

async function sha256Hex(str) {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(str));
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

function corsHeaders(req) {
  const origin = req.headers.get("Origin") || "";
  const allow =
    ALLOWED_ORIGINS.has(origin) || origin.endsWith(".kinomuseum-berlin.pages.dev")
      ? origin
      : "https://kinomuseumberlin.de";
  return {
    "Access-Control-Allow-Origin": allow,
    "Access-Control-Allow-Methods": "GET, POST, PUT, PATCH, DELETE, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type, Authorization",
    "Vary": "Origin"
  };
}

function jsonResp(req, data, status = 200, extraHeaders = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      ...corsHeaders(req),
      ...extraHeaders
    }
  });
}

async function getAdminEmails(env) {
  const raw = await env.CMS_KV.get("auth_admin_emails");
  if (!raw) return DEFAULT_ADMIN_EMAILS;
  try {
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length > 0) {
      return parsed.map((e) => String(e).trim().toLowerCase()).filter(Boolean);
    }
  } catch {}
  return DEFAULT_ADMIN_EMAILS;
}

async function createSession(env, email) {
  const token = crypto.randomUUID() + "-" + crypto.randomUUID();
  await env.CMS_KV.put("session:" + token, JSON.stringify({ email, createdAt: Date.now() }), {
    expirationTtl: 60 * 60 * 24 * 7
  });
  return token;
}

async function verifyBearer(req, env) {
  const auth = req.headers.get("Authorization") || "";
  if (!auth.startsWith("Bearer ")) return null;
  const token = auth.slice(7).trim();
  if (!token) return null;
  const valid = await env.CMS_KV.get("session:" + token);
  if (!valid) return null;
  if (valid === "1") return { email: DEFAULT_ADMIN_EMAILS[0] };
  try {
    return JSON.parse(valid);
  } catch {
    return { email: DEFAULT_ADMIN_EMAILS[0] };
  }
}

function generateSixDigitPin() {
  const arr = new Uint32Array(1);
  crypto.getRandomValues(arr);
  return String(100000 + (arr[0] % 900000));
}

/* ==========================================================================
   Lightweight MIME Email Parser (zero external deps for Cloudflare Workers)
   ========================================================================== */

function safeDecodeBytes(bytes, charset = "utf-8") {
  const norm = String(charset || "utf-8").trim().toLowerCase().replace(/['"]/g, "");
  try {
    return new TextDecoder(norm).decode(bytes);
  } catch {
    return new TextDecoder("utf-8", { fatal: false }).decode(bytes);
  }
}

function decodeQuotedPrintableBytes(str) {
  const cleaned = str.replace(/=\r?\n/g, "");
  const out = [];
  for (let i = 0; i < cleaned.length; i++) {
    if (cleaned[i] === "=" && /^[0-9A-Fa-f]{2}$/.test(cleaned.slice(i + 1, i + 3))) {
      out.push(parseInt(cleaned.slice(i + 1, i + 3), 16));
      i += 2;
    } else {
      out.push(cleaned.charCodeAt(i) & 0xff);
    }
  }
  return new Uint8Array(out);
}

function decodeBase64Bytes(str) {
  const cleaned = str.replace(/\s+/g, "");
  try {
    const bin = atob(cleaned);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return bytes;
  } catch {
    return new TextEncoder().encode(str);
  }
}

function decodeRfc2047(value) {
  if (!value) return "";
  return value.replace(/=\?([^?]+)\?([BQ])\?([^?]*)\?=/gi, (_, charset, enc, text) => {
    try {
      if (enc.toUpperCase() === "B") {
        return safeDecodeBytes(decodeBase64Bytes(text), charset);
      }
      const qStr = text.replace(/_/g, " ");
      return safeDecodeBytes(decodeQuotedPrintableBytes(qStr), charset);
    } catch {
      return text;
    }
  });
}

function parseHeaders(headerBlock) {
  const unfolded = headerBlock.replace(/\r?\n[ \t]+/g, " ");
  const headers = {};
  for (const line of unfolded.split(/\r?\n/)) {
    const idx = line.indexOf(":");
    if (idx === -1) continue;
    const key = line.slice(0, idx).trim().toLowerCase();
    const val = line.slice(idx + 1).trim();
    if (!headers[key]) headers[key] = val;
  }
  return headers;
}

function splitHeaderAndBody(rawStr) {
  const match = rawStr.match(/\r?\n\r?\n/);
  if (!match || match.index === undefined) {
    return { headerBlock: rawStr, body: "" };
  }
  return {
    headerBlock: rawStr.slice(0, match.index),
    body: rawStr.slice(match.index + match[0].length)
  };
}

function extractBodyPart(rawPart) {
  const { headerBlock, body } = splitHeaderAndBody(rawPart);
  const headers = parseHeaders(headerBlock);
  const ct = headers["content-type"] || "text/plain; charset=utf-8";
  const cte = (headers["content-transfer-encoding"] || "").toLowerCase().trim();
  const disp = (headers["content-disposition"] || "").toLowerCase();

  if (disp.startsWith("attachment")) {
    return { text: "", html: "" };
  }

  const boundaryMatch = ct.match(/boundary=(?:"([^"]+)"|([^;\s]+))/i);
  if (/^multipart\//i.test(ct) && boundaryMatch) {
    const boundary = boundaryMatch[1] || boundaryMatch[2];
    const parts = body.split("--" + boundary);
    let text = "";
    let html = "";
    for (let i = 1; i < parts.length; i++) {
      const part = parts[i];
      if (part.startsWith("--")) break;
      const trimmed = part.replace(/^\r?\n/, "").replace(/\r?\n$/, "");
      const sub = extractBodyPart(trimmed);
      if (sub.text && !text) text = sub.text;
      if (sub.html && !html) html = sub.html;
    }
    return { text, html };
  }

  const charsetMatch = ct.match(/charset=(?:"([^"]+)"|([^;\s]+))/i);
  const charset = charsetMatch ? charsetMatch[1] || charsetMatch[2] : "utf-8";

  let decoded = body;
  if (cte === "base64") {
    decoded = safeDecodeBytes(decodeBase64Bytes(body), charset);
  } else if (cte === "quoted-printable") {
    decoded = safeDecodeBytes(decodeQuotedPrintableBytes(body), charset);
  } else {
    const bytes = new Uint8Array(body.length);
    for (let i = 0; i < body.length; i++) bytes[i] = body.charCodeAt(i) & 0xff;
    decoded = safeDecodeBytes(bytes, charset);
  }

  if (/text\/html/i.test(ct)) {
    return { text: "", html: decoded.trim() };
  }
  if (/text\/plain/i.test(ct) || !ct) {
    return { text: decoded.trim(), html: "" };
  }
  return { text: "", html: "" };
}

function stripHtmlToText(html) {
  return String(html || "")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<\/p>/gi, "\n\n")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/[ \t]+/g, " ")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

function parseFromHeader(rawFrom, fallbackAddress) {
  const decoded = decodeRfc2047(rawFrom || "").trim();
  const angle = decoded.match(/^(.*?)<([^>]+)>$/);
  if (angle) {
    return {
      name: angle[1].trim().replace(/^["']|["']$/g, ""),
      address: angle[2].trim().toLowerCase()
    };
  }
  return {
    name: "",
    address: (decoded || fallbackAddress || "").trim().toLowerCase()
  };
}

function parseRawEmail(arrayBuffer, envelopeFrom, envelopeTo) {
  const rawStr = new TextDecoder("latin1").decode(arrayBuffer);
  const { headerBlock } = splitHeaderAndBody(rawStr);
  const headers = parseHeaders(headerBlock);
  const fromParsed = parseFromHeader(headers["from"], envelopeFrom);
  const subject = decodeRfc2047(headers["subject"] || "").trim() || "(Kein Betreff)";
  const { text, html } = extractBodyPart(rawStr);
  const finalText = text || stripHtmlToText(html);

  return {
    fromAddress: fromParsed.address || envelopeFrom || "",
    fromName: fromParsed.name || "",
    toAddress: envelopeTo || headers["to"] || MAILBOX_ADDRESS,
    subject,
    textBody: finalText.slice(0, 120000),
    htmlBody: html.slice(0, 200000),
    messageId: (headers["message-id"] || "").trim(),
    inReplyTo: (headers["in-reply-to"] || "").trim()
  };
}

function escapeHtml(str) {
  return String(str || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function buildBrandedReplyHtml(plainText) {
  const bodyHtml = escapeHtml(plainText).replace(/\n/g, "<br/>");
  return (
    "<div style='font-family:Georgia,serif;color:#111111;font-size:15px;line-height:1.65;max-width:640px'>" +
    "<div>" + bodyHtml + "</div>" +
    "<hr style='border:none;border-top:2px solid #A32328;margin:28px 0 16px'/>" +
    "<p style='font-family:sans-serif;font-size:12px;color:#555555;margin:0;line-height:1.5'>" +
    "<strong>Kinomuseum Berlin e. V.</strong><br/>" +
    "Ausstellung im ALEXA Shopping Center, 2. OG · Grunerstraße 20 · 10179 Berlin<br/>" +
    "Web: <a href='https://kinomuseumberlin.de' style='color:#A32328'>kinomuseumberlin.de</a> · E-Mail: info@kinomuseumberlin.de" +
    "</p></div>"
  );
}

async function forwardCopyToTeam(env, { fromName, fromAddress, subject, textBody, sourceLabel }) {
  try {
    const resendKey = await env.CMS_KV.get("auth_resend_api_key");
    if (!resendKey) return false;
    const senderDisplay = fromName ? `${fromName} <${fromAddress}>` : fromAddress;
    const safeSender = escapeHtml(senderDisplay);
    const safeSubject = escapeHtml(subject);
    const safeSource = escapeHtml(sourceLabel);
    const safeBodyHtml = escapeHtml(textBody).replace(/\n/g, "<br/>");

    const html =
      "<div style='font-family:Georgia,serif;background:#F0EDE4;color:#111111;padding:24px;max-width:620px;margin:0 auto;border:1px solid #111111'>" +
      "<div style='background:#111111;color:#F0EDE4;padding:14px 18px;border-bottom:3px solid #A32328;margin:-24px -24px 20px'>" +
      "<div style='font-family:Courier New,monospace;font-size:11px;letter-spacing:1.4px;text-transform:uppercase;color:#A32328;margin-bottom:4px'>" +
      safeSource +
      "</div>" +
      "<div style='font-family:Arial,sans-serif;font-size:16px;font-weight:700;color:#F0EDE4'>" +
      safeSubject +
      "</div></div>" +
      "<p style='font-family:Courier New,monospace;font-size:12px;color:#333;margin:0 0 16px;padding-bottom:12px;border-bottom:1px solid #d5d0c5'>" +
      "<strong>Von:</strong> " + safeSender + "<br/>" +
      "<strong>An:</strong> " + MAILBOX_ADDRESS +
      "</p>" +
      "<div style='font-size:15px;line-height:1.68;color:#111111;background:#FFFFFF;padding:16px 18px;border:1px solid #d5d0c5'>" +
      safeBodyHtml +
      "</div>" +
      "<p style='font-family:Arial,sans-serif;font-size:12px;color:#555;margin:18px 0 0'>" +
      "Diese Nachricht liegt auch im Admin-Postfach unter <a href='https://kinomuseumberlin.de/admin/dashboard' style='color:#A32328'>kinomuseumberlin.de/admin/dashboard</a>. Ein Klick auf Antworten geht direkt an " +
      escapeHtml(fromAddress) +
      ".</p></div>";

    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: "Bearer " + resendKey,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        from: SENDER_FROM,
        to: [FORWARD_CC_ADDRESS],
        bcc: [FORWARD_BCC_ADDRESS],
        ...(fromAddress && fromAddress.includes("@") ? { reply_to: fromAddress } : {}),
        headers: { "X-KMB-Forwarded": "1" },
        subject: "[info@kinomuseumberlin.de] " + subject,
        text:
          sourceLabel +
          "\nVon: " +
          senderDisplay +
          "\nAn: " +
          MAILBOX_ADDRESS +
          "\nBetreff: " +
          subject +
          "\n\n" +
          textBody,
        html
      })
    });
    return res.ok;
  } catch (err) {
    console.error("Team forward failed:", err);
    return false;
  }
}

export default {
  /* ========================================================================
     INBOUND EMAIL HANDLER (Cloudflare Email Routing -> D1 Mailbox)
     ======================================================================== */
  async email(message, env) {
    try {
      const rawBuffer = await new Response(message.raw).arrayBuffer();
      const parsed = parseRawEmail(rawBuffer, message.from, message.to);
      const id = crypto.randomUUID();
      const createdAt = new Date().toISOString();

      await env.MAIL_DB.prepare(
        `INSERT INTO emails (id, folder, from_address, from_name, to_address, subject, text_body, html_body, message_id, in_reply_to, is_read, created_at)
         VALUES (?, 'inbox', ?, ?, ?, ?, ?, ?, ?, ?, 0, ?)`
      )
        .bind(
          id,
          parsed.fromAddress,
          parsed.fromName,
          parsed.toAddress,
          parsed.subject,
          parsed.textBody,
          parsed.htmlBody,
          parsed.messageId,
          parsed.inReplyTo,
          createdAt
        )
        .run();

      // Kopie an kinomuseumberlin@gmail.com (CC/To) & jakob.luis.wesner@gmail.com (BCC)
      const isLoop =
        parsed.fromAddress === "noreply@kinomuseumberlin.de" ||
        message.headers.get("x-kmb-forwarded") === "1";
      if (!isLoop) {
        await forwardCopyToTeam(env, {
          fromName: parsed.fromName,
          fromAddress: parsed.fromAddress,
          subject: parsed.subject,
          textBody: parsed.textBody || "(Kein Textinhalt)",
          sourceLabel: "Neue E-Mail an info@kinomuseumberlin.de"
        });
      }
    } catch (err) {
      console.error("Failed to store inbound email:", err);
      message.setReject("Temporary mailbox storage error");
    }
  },

  /* ========================================================================
     HTTP API HANDLER (CMS + Auth + Admin Mailbox)
     ======================================================================== */
  async fetch(req, env) {
    if (req.method === "OPTIONS") {
      return new Response(null, { status: 204, headers: corsHeaders(req) });
    }

    const url = new URL(req.url);

    // 1. Public: GET /api/content
    if (req.method === "GET" && url.pathname === "/api/content") {
      const raw = await env.CMS_KV.get("site_content");
      if (!raw) {
        return jsonResp(req, { hasCustomContent: false, content: null }, 200, {
          "Cache-Control": "no-store"
        });
      }
      return new Response(JSON.stringify({ hasCustomContent: true, content: JSON.parse(raw) }), {
        status: 200,
        headers: {
          "Content-Type": "application/json; charset=utf-8",
          "Cache-Control": "no-store",
          ...corsHeaders(req)
        }
      });
    }

    // 2. Public: POST /api/contact (Kontaktformular -> direkt ins Postfach info@kinomuseumberlin.de)
    if (req.method === "POST" && url.pathname === "/api/contact") {
      const body = await req.json().catch(() => ({}));
      // Honeypot gegen Spam-Bots
      if (typeof body.website === "string" && body.website.trim().length > 0) {
        return jsonResp(req, { ok: true });
      }

      const name = typeof body.name === "string" ? body.name.trim() : "";
      const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
      const subjectRaw = typeof body.subject === "string" ? body.subject.trim() : "";
      const message = typeof body.message === "string" ? body.message.trim() : "";

      if (!name || name.length > 160) {
        return jsonResp(req, { ok: false, error: "Bitte geben Sie Ihren Namen ein." }, 400);
      }
      if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        return jsonResp(req, { ok: false, error: "Bitte geben Sie eine gültige E-Mail-Adresse ein." }, 400);
      }
      if (!message || message.length < 3 || message.length > 10000) {
        return jsonResp(req, { ok: false, error: "Bitte geben Sie eine Nachricht ein." }, 400);
      }

      // Einfaches Rate-Limiting pro IP (max. 5 Anfragen pro 10 Minuten)
      const ip = req.headers.get("CF-Connecting-IP") || "unknown";
      const rlKey = "contact_rl:" + (await sha256Hex(ip)).slice(0, 24);
      const currentCount = Number((await env.CMS_KV.get(rlKey)) || "0");
      if (currentCount >= 5) {
        return jsonResp(
          req,
          { ok: false, error: "Zu viele Anfragen in kurzer Zeit. Bitte versuchen Sie es in wenigen Minuten erneut." },
          429
        );
      }
      await env.CMS_KV.put(rlKey, String(currentCount + 1), { expirationTtl: 60 * 10 });

      const subject = subjectRaw || `Kontaktanfrage über Website von ${name}`;
      const id = crypto.randomUUID();
      const createdAt = new Date().toISOString();
      const messageId = `<contact-${id}@kinomuseumberlin.de>`;
      const textBody = `${message}\n\n---\nGesendet über das Kontaktformular auf kinomuseumberlin.de/besuch\nName: ${name}\nE-Mail: ${email}`;

      await env.MAIL_DB.prepare(
        `INSERT INTO emails (id, folder, from_address, from_name, to_address, subject, text_body, html_body, message_id, in_reply_to, is_read, created_at)
         VALUES (?, 'inbox', ?, ?, ?, ?, ?, '', ?, '', 0, ?)`
      )
        .bind(id, email, name, MAILBOX_ADDRESS, subject, textBody, messageId, createdAt)
        .run();

      // Weiterleitung an kinomuseumberlin@gmail.com & BCC an jakob.luis.wesner@gmail.com
      await forwardCopyToTeam(env, {
        fromName: name,
        fromAddress: email,
        subject,
        textBody: message,
        sourceLabel: "Kontaktformular kinomuseumberlin.de/besuch"
      });

      // Automatische Eingangsbestätigung von noreply@kinomuseumberlin.de an Absender
      let confirmationSent = false;
      try {
        const resendKey = await env.CMS_KV.get("auth_resend_api_key");
        if (resendKey) {
          const safeName = escapeHtml(name);
          const safeSubject = escapeHtml(subject);
          const safeMsgHtml = escapeHtml(message).replace(/\n/g, "<br/>");
          const dateLabel = new Date().toLocaleString("de-DE", {
            timeZone: "Europe/Berlin",
            day: "2-digit",
            month: "2-digit",
            year: "numeric",
            hour: "2-digit",
            minute: "2-digit"
          });
          const confirmHtml =
            "<!doctype html><html lang='de'><body style='margin:0;padding:0;background-color:#E6E2D8;'>" +
            "<table role='presentation' width='100%' cellpadding='0' cellspacing='0' style='background-color:#E6E2D8;padding:28px 12px;'>" +
            "<tr><td align='center'>" +
            "<table role='presentation' width='100%' cellpadding='0' cellspacing='0' style='max-width:600px;background-color:#F0EDE4;border:1px solid #111111;'>" +
            /* Masthead */
            "<tr><td style='background-color:#111111;padding:24px 32px;border-bottom:3px solid #A32328;'>" +
            "<table role='presentation' width='100%' cellpadding='0' cellspacing='0'><tr>" +
            "<td width='74' valign='middle' style='padding-right:16px;'>" +
            "<img src='https://kinomuseumberlin.de/favicon-dark.png' alt='Kinomuseum Berlin e. V.' width='62' height='62' style='display:block;border:0;width:62px;height:62px;' />" +
            "</td>" +
            "<td valign='middle'>" +
            "<div style='font-family:Arial Narrow,Helvetica,Arial,sans-serif;font-size:20px;font-weight:700;letter-spacing:2px;text-transform:uppercase;color:#F0EDE4;line-height:1.15;'>KINOMUSEUM BERLIN E. V.</div>" +
            "<div style='font-family:Georgia,serif;font-style:italic;font-size:13px;color:#B8B4AB;margin-top:4px;'>Vergangenheit bewahren. Filmkultur erleben.</div>" +
            "</td>" +
            "</tr></table>" +
            "</td></tr>" +
            /* Ivory Editorial Body */
            "<tr><td style='padding:34px 32px 28px;background-color:#F0EDE4;color:#111111;'>" +
            "<h1 style='margin:0 0 12px;font-family:Impact,Arial Narrow,Helvetica,Arial,sans-serif;font-size:28px;font-weight:700;letter-spacing:1px;text-transform:uppercase;color:#111111;line-height:1.1;'>IHRE NACHRICHT IST EINGEGANGEN.</h1>" +
            "<div style='width:54px;height:3px;background-color:#A32328;margin:0 0 22px;'></div>" +
            "<p style='margin:0 0 14px;font-family:Georgia,serif;font-size:15px;line-height:1.7;color:#111111;'>Guten Tag " + safeName + ",</p>" +
            "<p style='margin:0 0 24px;font-family:Georgia,serif;font-size:15px;line-height:1.7;color:#2b2926;'>vielen Dank für Ihre Nachricht an das Kinomuseum Berlin e. V. Ihre Anfrage ist sicher in unserem Postfach eingegangen – wir melden uns schnellstmöglich persönlich bei Ihnen.</p>" +
            /* Archive Ticket Copy Box */
            "<table role='presentation' width='100%' cellpadding='0' cellspacing='0' style='background-color:#FFFFFF;border:1px solid #111111;border-left:4px solid #A32328;margin:0 0 26px;'>" +
            "<tr><td style='padding:18px 20px;'>" +
            "<div style='font-family:Courier New,Courier,monospace;font-size:11px;letter-spacing:1.4px;text-transform:uppercase;color:#A32328;margin:0 0 10px;'>KOPIE IHRER ANFRAGE &middot; " + dateLabel + " UHR</div>" +
            "<div style='font-family:Arial,Helvetica,sans-serif;font-size:13px;font-weight:700;color:#111111;margin:0 0 10px;padding-bottom:10px;border-bottom:1px solid #E6E2D8;'>Betreff: " + safeSubject + "</div>" +
            "<div style='font-family:Georgia,serif;font-size:14px;line-height:1.68;color:#222222;'>" + safeMsgHtml + "</div>" +
            "</td></tr></table>" +
            /* CTA Link */
            "<table role='presentation' cellpadding='0' cellspacing='0' style='margin:0 0 8px;'><tr>" +
            "<td style='border:1px solid #111111;background-color:#F0EDE4;'>" +
            "<a href='https://kinomuseumberlin.de/' style='display:inline-block;padding:11px 22px;font-family:Arial,Helvetica,sans-serif;font-size:12px;font-weight:700;letter-spacing:1.8px;text-transform:uppercase;color:#111111;text-decoration:none;'>ZUR WEBSITE &rarr;</a>" +
            "</td></tr></table>" +
            "</td></tr>" +
            /* Dark Footer */
            "<tr><td style='background-color:#111111;padding:24px 32px;border-top:2px solid #A32328;color:#B8B4AB;'>" +
            "<div style='font-family:Arial,Helvetica,sans-serif;font-size:12px;font-weight:700;letter-spacing:1.4px;text-transform:uppercase;color:#F0EDE4;margin:0 0 8px;'>KINOMUSEUM BERLIN E. V.</div>" +
            "<div style='font-family:Georgia,serif;font-size:13px;line-height:1.65;color:#B8B4AB;margin:0 0 12px;'>" +
            "Ausstellung im ALEXA Shopping Center, 2. OG &middot; Grunerstra&szlig;e 20 &middot; 10179 Berlin<br/>" +
            "Montag bis Samstag, 13:00 bis 20:00 Uhr &middot; Eintritt frei" +
            "</div>" +
            "<div style='font-family:Courier New,Courier,monospace;font-size:12px;line-height:1.6;margin:0 0 14px;'>" +
            "<a href='https://kinomuseumberlin.de/' style='color:#F0EDE4;text-decoration:underline;'>kinomuseumberlin.de</a>" +
            " &nbsp;&middot;&nbsp; " +
            "<a href='mailto:info@kinomuseumberlin.de' style='color:#F0EDE4;text-decoration:underline;'>info@kinomuseumberlin.de</a>" +
            "</div>" +
            "<div style='font-family:Arial,Helvetica,sans-serif;font-size:11px;line-height:1.5;color:#827E76;padding-top:12px;border-top:1px solid #262626;'>" +
            "Dies ist eine automatisch versendete Eingangsbest&auml;tigung von noreply@kinomuseumberlin.de. Bei R&uuml;ckfragen k&ouml;nnen Sie direkt auf diese E-Mail antworten." +
            "</div>" +
            "</td></tr>" +
            "</table>" +
            "</td></tr></table>" +
            "</body></html>";

          const confirmRes = await fetch("https://api.resend.com/emails", {
            method: "POST",
            headers: {
              Authorization: "Bearer " + resendKey,
              "Content-Type": "application/json"
            },
            body: JSON.stringify({
              from: SENDER_FROM,
              reply_to: MAILBOX_ADDRESS,
              to: [email],
              subject: "Eingangsbestätigung: " + subject,
              text:
                "Guten Tag " +
                name +
                ",\n\nvielen Dank für Ihre Nachricht an das Kinomuseum Berlin e. V. Wir haben Ihre Anfrage erhalten und melden uns schnellstmöglich bei Ihnen.\n\n" +
                "Ihre übermittelte Nachricht:\n" +
                "Betreff: " +
                subject +
                "\n\n" +
                message +
                "\n\n---\nKinomuseum Berlin e. V.\nAusstellung im ALEXA Shopping Center, 2. OG · Grunerstraße 20 · 10179 Berlin\nMontag bis Samstag, 13:00 bis 20:00 Uhr · Eintritt frei\nWeb: https://kinomuseumberlin.de · E-Mail: info@kinomuseumberlin.de\n\nHinweis: Dies ist eine automatisch versendete Eingangsbestätigung von noreply@kinomuseumberlin.de.",
              html: confirmHtml
            })
          });
          confirmationSent = confirmRes.ok;
        }
      } catch (err) {
        console.error("Contact confirmation email failed:", err);
      }

      return jsonResp(req, { ok: true, id, confirmationSent });
    }

    // 3. Public: GET /api/auth/config
    if (req.method === "GET" && url.pathname === "/api/auth/config") {
      const googleClientId = (await env.CMS_KV.get("auth_google_client_id")) || "";
      const hasResend = Boolean(await env.CMS_KV.get("auth_resend_api_key"));
      return jsonResp(
        req,
        {
          googleClientId,
          emailConfigured: hasResend,
          senderEmail: "noreply@kinomuseumberlin.de"
        },
        200,
        { "Cache-Control": "no-store" }
      );
    }

    // 3. Auth: POST /api/auth/google
    if (req.method === "POST" && url.pathname === "/api/auth/google") {
      const body = await req.json().catch(() => ({}));
      const credential = typeof body.credential === "string" ? body.credential.trim() : "";
      const expectedClientId = (await env.CMS_KV.get("auth_google_client_id")) || "";
      if (!expectedClientId) {
        return jsonResp(req, { ok: false, error: "Google Login ist nicht konfiguriert." }, 400);
      }
      if (!credential) {
        return jsonResp(req, { ok: false, error: "Kein Google-Token erhalten." }, 400);
      }

      const verifyRes = await fetch(
        "https://oauth2.googleapis.com/tokeninfo?id_token=" + encodeURIComponent(credential)
      );
      if (!verifyRes.ok) {
        return jsonResp(
          req,
          { ok: false, error: "Google-Anmeldung ungültig oder abgelaufen." },
          401
        );
      }
      const info = await verifyRes.json();
      const email = String(info.email || "").trim().toLowerCase();
      if (info.aud !== expectedClientId || String(info.email_verified) !== "true") {
        return jsonResp(
          req,
          { ok: false, error: "Google-Token konnte nicht verifiziert werden." },
          401
        );
      }

      const allowed = await getAdminEmails(env);
      if (!allowed.includes(email)) {
        return jsonResp(
          req,
          { ok: false, error: "Diese Google-E-Mail-Adresse ist nicht als Admin freigeschaltet." },
          403
        );
      }

      const token = await createSession(env, email);
      return jsonResp(req, { ok: true, token, email });
    }

    // 4. Auth: POST /api/auth/email/request-pin
    if (req.method === "POST" && url.pathname === "/api/auth/email/request-pin") {
      const body = await req.json().catch(() => ({}));
      const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
      if (!email || !email.includes("@")) {
        return jsonResp(
          req,
          { ok: false, error: "Bitte eine gültige E-Mail-Adresse eingeben." },
          400
        );
      }

      const allowed = await getAdminEmails(env);
      if (!allowed.includes(email)) {
        return jsonResp(
          req,
          { ok: false, error: "Diese E-Mail-Adresse ist nicht für den Admin-Bereich freigeschaltet." },
          403
        );
      }

      const resendKey = await env.CMS_KV.get("auth_resend_api_key");
      if (!resendKey) {
        return jsonResp(req, { ok: false, error: "E-Mail-Versand ist nicht konfiguriert." }, 400);
      }

      const pin = generateSixDigitPin();
      const pinHash = await sha256Hex("pin:" + email + ":" + pin);
      await env.CMS_KV.put("pin:" + email, JSON.stringify({ hash: pinHash, attempts: 0 }), {
        expirationTtl: 60 * 10
      });

      const mailRes = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: "Bearer " + resendKey,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          from: SENDER_FROM,
          to: [email],
          subject: "Dein 6-stelliger Anmelde-PIN – Kinomuseum Berlin Studio",
          text:
            "Dein einmaliger 6-stelliger Anmelde-PIN für das Kinomuseum Berlin Website-Studio lautet: " +
            pin +
            "\n\nDer PIN ist 10 Minuten gültig. Falls du diese Anmeldung nicht angefordert hast, kannst du diese E-Mail ignorieren.",
          html:
            "<div style='font-family:Georgia,serif;background:#111111;color:#F0EDE4;padding:32px;max-width:480px;margin:0 auto;border:1px solid #333'><p style='font-family:sans-serif;font-size:12px;letter-spacing:2px;text-transform:uppercase;color:#A32328;margin:0 0 12px'>KINOMUSEUM BERLIN E. V. · STUDIO</p><h1 style='font-family:sans-serif;font-size:24px;margin:0 0 16px;color:#F0EDE4'>Dein Anmelde-PIN</h1><p style='font-size:15px;line-height:1.6;color:#B8B4AB;margin:0 0 24px'>Gib folgenden 6-stelligen Code auf der Anmeldeseite ein:</p><div style='background:#1B1B1B;border:2px solid #A32328;padding:18px;text-align:center;font-family:monospace;font-size:34px;letter-spacing:10px;color:#FFFFFF;font-weight:bold'>" +
            pin +
            "</div><p style='font-size:12px;color:#B8B4AB;margin:20px 0 0'>Dieser PIN ist 10 Minuten gültig. Absender: noreply@kinomuseumberlin.de</p></div>"
        })
      });

      if (!mailRes.ok) {
        const errText = await mailRes.text().catch(() => "");
        return jsonResp(
          req,
          {
            ok: false,
            error:
              "E-Mail konnte nicht gesendet werden (" +
              mailRes.status +
              "): " +
              errText.slice(0, 180)
          },
          502
        );
      }

      return jsonResp(req, { ok: true, sentTo: email, from: "noreply@kinomuseumberlin.de" });
    }

    // 5. Auth: POST /api/auth/email/verify-pin
    if (req.method === "POST" && url.pathname === "/api/auth/email/verify-pin") {
      const body = await req.json().catch(() => ({}));
      const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
      const pin = typeof body.pin === "string" ? body.pin.replace(/\D/g, "") : "";
      if (!email || pin.length !== 6) {
        return jsonResp(
          req,
          { ok: false, error: "Bitte den vollständigen 6-stelligen PIN eingeben." },
          400
        );
      }

      const storedRaw = await env.CMS_KV.get("pin:" + email);
      if (!storedRaw) {
        return jsonResp(
          req,
          {
            ok: false,
            error: "Kein gültiger PIN gefunden oder PIN abgelaufen. Bitte neu anfordern."
          },
          401
        );
      }

      const stored = JSON.parse(storedRaw);
      if (stored.attempts >= 5) {
        await env.CMS_KV.delete("pin:" + email);
        return jsonResp(
          req,
          { ok: false, error: "Zu viele Fehlversuche. Bitte neuen PIN anfordern." },
          429
        );
      }

      const actualHash = await sha256Hex("pin:" + email + ":" + pin);
      if (actualHash !== stored.hash) {
        stored.attempts += 1;
        await env.CMS_KV.put("pin:" + email, JSON.stringify(stored), { expirationTtl: 60 * 10 });
        return jsonResp(
          req,
          { ok: false, error: "Falscher PIN-Code. Noch " + (5 - stored.attempts) + " Versuche." },
          401
        );
      }

      await env.CMS_KV.delete("pin:" + email);
      const token = await createSession(env, email);
      return jsonResp(req, { ok: true, token, email });
    }

    // 6. Protected: PUT /api/content
    if (req.method === "PUT" && url.pathname === "/api/content") {
      if (!(await verifyBearer(req, env))) {
        return jsonResp(req, { ok: false, error: "Nicht autorisiert. Bitte erneut anmelden." }, 401);
      }
      const text = await req.text();
      if (text.length > 20 * 1024 * 1024) {
        return jsonResp(req, { ok: false, error: "Inhalt zu groß (max. 20 MB)." }, 413);
      }
      try {
        JSON.parse(text);
      } catch {
        return jsonResp(req, { ok: false, error: "Ungültiges JSON." }, 400);
      }
      await env.CMS_KV.put("site_content", text);
      return jsonResp(req, { ok: true, updatedAt: new Date().toISOString() });
    }

    // 7. Protected: GET /api/admin/settings
    if (req.method === "GET" && url.pathname === "/api/admin/settings") {
      if (!(await verifyBearer(req, env))) {
        return jsonResp(req, { ok: false, error: "Nicht autorisiert." }, 401);
      }
      const adminEmails = await getAdminEmails(env);
      const googleClientId = (await env.CMS_KV.get("auth_google_client_id")) || "";
      const hasResendKey = Boolean(await env.CMS_KV.get("auth_resend_api_key"));
      return jsonResp(req, { ok: true, adminEmails, googleClientId, hasResendKey });
    }

    // 8. Protected: PUT /api/admin/settings
    if (req.method === "PUT" && url.pathname === "/api/admin/settings") {
      if (!(await verifyBearer(req, env))) {
        return jsonResp(req, { ok: false, error: "Nicht autorisiert." }, 401);
      }
      const body = await req.json().catch(() => ({}));
      if (Array.isArray(body.adminEmails)) {
        const cleaned = body.adminEmails
          .map((e) => String(e).trim().toLowerCase())
          .filter((e) => e.includes("@"));
        if (cleaned.length === 0) {
          return jsonResp(
            req,
            { ok: false, error: "Mindestens eine gültige Admin-E-Mail erforderlich." },
            400
          );
        }
        await env.CMS_KV.put("auth_admin_emails", JSON.stringify(cleaned));
      }
      if (typeof body.googleClientId === "string") {
        await env.CMS_KV.put("auth_google_client_id", body.googleClientId.trim());
      }
      if (typeof body.resendApiKey === "string" && body.resendApiKey.trim().length > 0) {
        await env.CMS_KV.put("auth_resend_api_key", body.resendApiKey.trim());
      }
      return jsonResp(req, { ok: true });
    }

    // 9. Protected Mailbox: GET /api/admin/mail
    if (req.method === "GET" && url.pathname === "/api/admin/mail") {
      if (!(await verifyBearer(req, env))) {
        return jsonResp(req, { ok: false, error: "Nicht autorisiert." }, 401);
      }
      const folderParam = url.searchParams.get("folder") || "inbox";
      const folder = ["inbox", "sent", "trash"].includes(folderParam) ? folderParam : "inbox";
      const q = (url.searchParams.get("q") || "").trim();

      let listQuery;
      if (q) {
        const like = "%" + q + "%";
        listQuery = env.MAIL_DB.prepare(
          `SELECT id, folder, from_address, from_name, to_address, subject, substr(text_body, 1, 220) AS snippet, message_id, in_reply_to, is_read, created_at
           FROM emails
           WHERE folder = ? AND (subject LIKE ? OR from_address LIKE ? OR from_name LIKE ? OR to_address LIKE ? OR text_body LIKE ?)
           ORDER BY created_at DESC
           LIMIT 100`
        ).bind(folder, like, like, like, like, like);
      } else {
        listQuery = env.MAIL_DB.prepare(
          `SELECT id, folder, from_address, from_name, to_address, subject, substr(text_body, 1, 220) AS snippet, message_id, in_reply_to, is_read, created_at
           FROM emails
           WHERE folder = ?
           ORDER BY created_at DESC
           LIMIT 100`
        ).bind(folder);
      }

      const [listRes, unreadRes] = await Promise.all([
        listQuery.all(),
        env.MAIL_DB.prepare(
          `SELECT COUNT(*) AS cnt FROM emails WHERE folder = 'inbox' AND is_read = 0`
        ).first()
      ]);

      return jsonResp(
        req,
        {
          ok: true,
          mailboxAddress: MAILBOX_ADDRESS,
          unreadCount: Number(unreadRes?.cnt || 0),
          emails: listRes.results || []
        },
        200,
        { "Cache-Control": "no-store" }
      );
    }

    // 10. Protected Mailbox: POST /api/admin/mail/send
    if (req.method === "POST" && url.pathname === "/api/admin/mail/send") {
      if (!(await verifyBearer(req, env))) {
        return jsonResp(req, { ok: false, error: "Nicht autorisiert." }, 401);
      }
      const body = await req.json().catch(() => ({}));
      const toRaw = typeof body.to === "string" ? body.to.trim() : "";
      const subject = typeof body.subject === "string" ? body.subject.trim() : "";
      const text = typeof body.text === "string" ? body.text.trim() : "";
      const inReplyTo = typeof body.inReplyTo === "string" ? body.inReplyTo.trim() : "";

      const recipients = toRaw
        .split(/[,;]+/)
        .map((s) => s.trim())
        .filter((s) => s.includes("@"));

      if (recipients.length === 0) {
        return jsonResp(req, { ok: false, error: "Bitte eine gültige Empfänger-Adresse angeben." }, 400);
      }
      if (!subject) {
        return jsonResp(req, { ok: false, error: "Bitte einen Betreff eingeben." }, 400);
      }
      if (!text) {
        return jsonResp(req, { ok: false, error: "Bitte einen Nachrichtentext eingeben." }, 400);
      }

      const resendKey = await env.CMS_KV.get("auth_resend_api_key");
      if (!resendKey) {
        return jsonResp(req, { ok: false, error: "Resend API-Key ist nicht konfiguriert." }, 400);
      }

      const htmlBody = buildBrandedReplyHtml(text);
      const headers = {};
      if (inReplyTo) {
        headers["In-Reply-To"] = inReplyTo;
        headers["References"] = inReplyTo;
      }

      const resendPayload = {
        from: MAILBOX_FROM,
        reply_to: MAILBOX_ADDRESS,
        to: recipients,
        subject,
        text,
        html: htmlBody,
        ...(Object.keys(headers).length > 0 ? { headers } : {})
      };

      const sendRes = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: "Bearer " + resendKey,
          "Content-Type": "application/json"
        },
        body: JSON.stringify(resendPayload)
      });

      const sendData = await sendRes.json().catch(() => ({}));
      if (!sendRes.ok) {
        return jsonResp(
          req,
          {
            ok: false,
            error:
              "E-Mail konnte nicht gesendet werden (" +
              sendRes.status +
              "): " +
              (sendData.message || sendData.error || "Unbekannter Fehler")
          },
          502
        );
      }

      const id = crypto.randomUUID();
      const createdAt = new Date().toISOString();
      const messageId = sendData.id ? `<${sendData.id}@resend.dev>` : `<${id}@kinomuseumberlin.de>`;

      await env.MAIL_DB.prepare(
        `INSERT INTO emails (id, folder, from_address, from_name, to_address, subject, text_body, html_body, message_id, in_reply_to, is_read, created_at)
         VALUES (?, 'sent', ?, 'Kinomuseum Berlin e. V.', ?, ?, ?, ?, ?, ?, 1, ?)`
      )
        .bind(
          id,
          MAILBOX_ADDRESS,
          recipients.join(", "),
          subject,
          text,
          htmlBody,
          messageId,
          inReplyTo,
          createdAt
        )
        .run();

      return jsonResp(req, {
        ok: true,
        email: {
          id,
          folder: "sent",
          from_address: MAILBOX_ADDRESS,
          from_name: "Kinomuseum Berlin e. V.",
          to_address: recipients.join(", "),
          subject,
          text_body: text,
          html_body: htmlBody,
          message_id: messageId,
          in_reply_to: inReplyTo,
          is_read: 1,
          created_at: createdAt
        }
      });
    }

    // 11. Protected Mailbox: GET / PATCH / DELETE /api/admin/mail/:id
    if (url.pathname.startsWith("/api/admin/mail/")) {
      if (!(await verifyBearer(req, env))) {
        return jsonResp(req, { ok: false, error: "Nicht autorisiert." }, 401);
      }
      const mailId = decodeURIComponent(url.pathname.slice("/api/admin/mail/".length)).trim();
      if (!mailId) {
        return jsonResp(req, { ok: false, error: "Ungültige E-Mail-ID." }, 400);
      }

      if (req.method === "GET") {
        const email = await env.MAIL_DB.prepare(`SELECT * FROM emails WHERE id = ?`)
          .bind(mailId)
          .first();
        if (!email) {
          return jsonResp(req, { ok: false, error: "E-Mail nicht gefunden." }, 404);
        }
        if (email.is_read === 0) {
          await env.MAIL_DB.prepare(`UPDATE emails SET is_read = 1 WHERE id = ?`).bind(mailId).run();
          email.is_read = 1;
        }
        return jsonResp(req, { ok: true, email }, 200, { "Cache-Control": "no-store" });
      }

      if (req.method === "PATCH") {
        const body = await req.json().catch(() => ({}));
        if (typeof body.is_read === "boolean") {
          await env.MAIL_DB.prepare(`UPDATE emails SET is_read = ? WHERE id = ?`)
            .bind(body.is_read ? 1 : 0, mailId)
            .run();
        }
        if (typeof body.folder === "string" && ["inbox", "sent", "trash"].includes(body.folder)) {
          await env.MAIL_DB.prepare(`UPDATE emails SET folder = ? WHERE id = ?`)
            .bind(body.folder, mailId)
            .run();
        }
        return jsonResp(req, { ok: true });
      }

      if (req.method === "DELETE") {
        await env.MAIL_DB.prepare(`DELETE FROM emails WHERE id = ?`).bind(mailId).run();
        return jsonResp(req, { ok: true });
      }
    }

    return jsonResp(req, { ok: false, error: "Not found" }, 404);
  }
};
