import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { useLanguage, useLocalizedContent } from '../context/LanguageContext';

const SITE_ORIGIN = 'https://kinomuseumberlin.de';
const DEFAULT_OG_IMAGE = `${SITE_ORIGIN}/og-preview.jpg`;

function upsertMeta(selector: string, attrs: Record<string, string>, content: string) {
  let el = document.head.querySelector<HTMLMetaElement>(selector);
  if (!el) {
    el = document.createElement('meta');
    Object.entries(attrs).forEach(([k, v]) => el!.setAttribute(k, v));
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function upsertLink(rel: string, href: string) {
  let el = document.head.querySelector<HTMLLinkElement>(`link[rel="${rel}"]`);
  if (!el) {
    el = document.createElement('link');
    el.setAttribute('rel', rel);
    document.head.appendChild(el);
  }
  el.setAttribute('href', href);
}

function setRouteJsonLd(data: Record<string, unknown> | null) {
  const id = 'kmb-route-jsonld';
  const existing = document.getElementById(id);
  if (!data) {
    if (existing) existing.remove();
    return;
  }
  const script = existing || document.createElement('script');
  script.id = id;
  script.setAttribute('type', 'application/ld+json');
  script.textContent = JSON.stringify(data);
  if (!existing) document.head.appendChild(script);
}

function toAbsoluteUrl(img?: string): string {
  if (!img) return DEFAULT_OG_IMAGE;
  if (img.startsWith('http://') || img.startsWith('https://')) return img;
  return `${SITE_ORIGIN}${img.startsWith('/') ? img : `/${img}`}`;
}

export function SeoManager() {
  const { pathname } = useLocation();
  const { lang, t } = useLanguage();
  const content = useLocalizedContent();

  useEffect(() => {
    const isAdmin = pathname.startsWith('/admin');

    // Normalize alias routes (/events -> /veranstaltungen) for canonical URL
    let canonicalPath = pathname;
    if (canonicalPath === '/events') canonicalPath = '/veranstaltungen';
    if (canonicalPath.startsWith('/events/')) {
      canonicalPath = canonicalPath.replace('/events/', '/veranstaltungen/');
    }
    if (canonicalPath.length > 1 && canonicalPath.endsWith('/')) {
      canonicalPath = canonicalPath.slice(0, -1);
    }

    const canonicalUrl = `${SITE_ORIGIN}${canonicalPath === '/' ? '/' : canonicalPath}`;

    let title = t(
      'Kinomuseum Berlin e. V. – Vergangenheit bewahren. Filmkultur erleben.',
      'Kinomuseum Berlin e. V. – Preserving the Past. Experiencing Film Culture.',
    );
    let description = t(
      'Kinomuseum Berlin e. V. – Gemeinnütziger Kulturverein zur Bewahrung und Vermittlung der Berliner Kinogeschichte, analoger Filmtechnik (8 mm bis 70 mm), historischer Filmplakate und Filmkultur im ALEXA am Alexanderplatz.',
      'Kinomuseum Berlin e. V. – Non-profit cultural association dedicated to preserving Berlin cinema history, analog film technology (8 mm to 70 mm), historical movie posters, and film culture at ALEXA Alexanderplatz.',
    );
    let image = DEFAULT_OG_IMAGE;
    let routeJsonLd: Record<string, unknown> | null = null;

    if (isAdmin) {
      title = 'Admin Studio | Kinomuseum Berlin e. V.';
      description = 'Interner Verwaltungsbereich des Kinomuseum Berlin e. V.';
    } else if (canonicalPath === '/museum') {
      title = t('Das Museum | Kinomuseum Berlin e. V.', 'The Museum | Kinomuseum Berlin e. V.');
      description = t(
        'Leitbild, Dauerausstellung im ALEXA Shopping Center am Alexanderplatz und die Vision eines eigenen Kinomuseums mit Cinémathèque in Berlin.',
        'Mission, permanent exhibition at ALEXA Shopping Center near Alexanderplatz, and the vision of a dedicated cinema museum and cinémathèque in Berlin.',
      );
      routeJsonLd = {
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Start', item: `${SITE_ORIGIN}/` },
          { '@type': 'ListItem', position: 2, name: t('Museum', 'Museum'), item: canonicalUrl },
        ],
      };
    } else if (canonicalPath === '/sammlung') {
      title = t('Sammlung & Archiv | Kinomuseum Berlin e. V.', 'Collection & Archive | Kinomuseum Berlin e. V.');
      description = t(
        'Historische Filmprojektoren, 8 mm bis 70 mm Filmformate, Berliner Filmtheater-Archiv, originale Filmplakate und analoge Kinotechnik im Archiv des Kinomuseum Berlin e. V.',
        'Historical film projectors, 8 mm to 70 mm film formats, Berlin movie theater archive, original film posters, and analog cinema technology at Kinomuseum Berlin e. V.',
      );
      routeJsonLd = {
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Start', item: `${SITE_ORIGIN}/` },
          { '@type': 'ListItem', position: 2, name: t('Sammlung', 'Collection'), item: canonicalUrl },
        ],
      };
    } else if (canonicalPath.startsWith('/sammlung/')) {
      const itemId = canonicalPath.replace('/sammlung/', '');
      const item = content.collection.find((c) => c.id === itemId);
      if (item) {
        title = `${item.title} | ${t('Sammlung', 'Collection')} | Kinomuseum Berlin e. V.`;
        description = (item.shortDescription || item.title).replace(/\s+/g, ' ').slice(0, 160);
        image = toAbsoluteUrl(item.image);
        routeJsonLd = {
          '@context': 'https://schema.org',
          '@graph': [
            {
              '@type': 'BreadcrumbList',
              itemListElement: [
                { '@type': 'ListItem', position: 1, name: 'Start', item: `${SITE_ORIGIN}/` },
                { '@type': 'ListItem', position: 2, name: t('Sammlung', 'Collection'), item: `${SITE_ORIGIN}/sammlung` },
                { '@type': 'ListItem', position: 3, name: item.title, item: canonicalUrl },
              ],
            },
            {
              '@type': 'CreativeWork',
              name: item.title,
              description: item.shortDescription,
              image,
              url: canonicalUrl,
              identifier: item.archiveNumber,
            },
          ],
        };
      }
    } else if (canonicalPath === '/ausstellung') {
      title = t('Ausstellungen | Kinomuseum Berlin e. V.', 'Exhibitions | Kinomuseum Berlin e. V.');
      description = t(
        'Aktuelle Dauerausstellung „Kino zum Anfassen“ im ALEXA Berlin (Eintritt frei) sowie dokumentierte Sonderausstellungen seit 2010.',
        'Current permanent exhibition "Hands-On Cinema" at ALEXA Berlin (free admission) as well as documented special exhibitions since 2010.',
      );
      routeJsonLd = {
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Start', item: `${SITE_ORIGIN}/` },
          { '@type': 'ListItem', position: 2, name: t('Ausstellungen', 'Exhibitions'), item: canonicalUrl },
        ],
      };
    } else if (canonicalPath === '/veranstaltungen') {
      title = t('Veranstaltungen & Programm | Kinomuseum Berlin e. V.', 'Events & Program | Kinomuseum Berlin e. V.');
      description = t(
        'Analoge 70mm- und 35mm-Filmvorführungen, Festival-Kooperationen, Workshops und das Veranstaltungsarchiv des Kinomuseum Berlin e. V.',
        'Analog 70mm and 35mm film screenings, festival collaborations, workshops, and the event archive of Kinomuseum Berlin e. V.',
      );
      routeJsonLd = {
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Start', item: `${SITE_ORIGIN}/` },
          { '@type': 'ListItem', position: 2, name: t('Veranstaltungen', 'Events'), item: canonicalUrl },
        ],
      };
    } else if (canonicalPath.startsWith('/veranstaltungen/')) {
      const eventId = canonicalPath.replace('/veranstaltungen/', '');
      const ev = content.chronicleEvents.find((e) => e.id === eventId);
      if (ev) {
        title = `${ev.title} | ${t('Veranstaltungen', 'Events')} | Kinomuseum Berlin e. V.`;
        description = (ev.description || ev.title).replace(/\s+/g, ' ').slice(0, 160);
        image = toAbsoluteUrl(ev.image);
        routeJsonLd = {
          '@context': 'https://schema.org',
          '@graph': [
            {
              '@type': 'BreadcrumbList',
              itemListElement: [
                { '@type': 'ListItem', position: 1, name: 'Start', item: `${SITE_ORIGIN}/` },
                { '@type': 'ListItem', position: 2, name: t('Veranstaltungen', 'Events'), item: `${SITE_ORIGIN}/veranstaltungen` },
                { '@type': 'ListItem', position: 3, name: ev.title, item: canonicalUrl },
              ],
            },
            {
              '@type': 'Event',
              name: ev.title,
              description: ev.description,
              image,
              url: canonicalUrl,
              location: {
                '@type': 'Place',
                name: ev.location,
                address: {
                  '@type': 'PostalAddress',
                  addressLocality: ev.city || 'Berlin',
                  addressCountry: 'DE',
                },
              },
              organizer: {
                '@type': 'Organization',
                name: 'Kinomuseum Berlin e. V.',
                url: `${SITE_ORIGIN}/`,
              },
            },
          ],
        };
      }
    } else if (canonicalPath === '/kinogeschichte') {
      title = t('Berliner Kinogeschichte | Kinomuseum Berlin e. V.', 'Berlin Cinema History | Kinomuseum Berlin e. V.');
      description = t(
        'Chronik der Berliner Filmtheater und des Kinomuseum Berlin e. V. seit 2010: historische Kinos, analoge Projektionstechnik und 70mm-Kultur.',
        'Chronicle of Berlin movie theaters and Kinomuseum Berlin e. V. since 2010: historic cinemas, analog projection technology, and 70mm film culture.',
      );
      routeJsonLd = {
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Start', item: `${SITE_ORIGIN}/` },
          { '@type': 'ListItem', position: 2, name: t('Kinogeschichte', 'Cinema History'), item: canonicalUrl },
        ],
      };
    } else if (canonicalPath === '/verein') {
      title = t('Der Verein & Mitgliedschaft | Kinomuseum Berlin e. V.', 'Association & Membership | Kinomuseum Berlin e. V.');
      description = t(
        'Kinomuseum Berlin e. V. unterstützen: Mitglied werden, spenden, Ehrenamt und gemeinnützige Arbeit für die Berliner Kinokultur.',
        'Support Kinomuseum Berlin e. V.: become a member, donate, volunteer, and learn about our non-profit work for Berlin film culture.',
      );
      routeJsonLd = {
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Start', item: `${SITE_ORIGIN}/` },
          { '@type': 'ListItem', position: 2, name: t('Verein', 'Association'), item: canonicalUrl },
        ],
      };
    } else if (canonicalPath === '/besuch') {
      title = t('Besuch, Öffnungszeiten & Kontakt | Kinomuseum Berlin e. V.', 'Visit, Opening Hours & Contact | Kinomuseum Berlin e. V.');
      description = t(
        'Besuchen Sie die Dauerausstellung des Kinomuseum Berlin e. V. im ALEXA am Alexanderplatz (Grunerstraße 20, 2. OG): Öffnungszeiten Mo–Sa 13–20 Uhr, Eintritt frei, Anfahrt und Kontaktformular.',
        'Visit the permanent exhibition of Kinomuseum Berlin e. V. at ALEXA Alexanderplatz (Grunerstraße 20, 2nd floor): Open Mon–Sat 13:00–20:00, free admission, directions and contact form.',
      );
      routeJsonLd = {
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Start', item: `${SITE_ORIGIN}/` },
          { '@type': 'ListItem', position: 2, name: t('Besuch', 'Visit'), item: canonicalUrl },
        ],
      };
    } else if (canonicalPath === '/impressum') {
      title = t('Impressum | Kinomuseum Berlin e. V.', 'Imprint | Kinomuseum Berlin e. V.');
      description = t(
        'Rechtliche Angaben und Impressum des gemeinnützigen Kulturvereins Kinomuseum Berlin e. V.',
        'Legal notice and imprint of the non-profit cultural association Kinomuseum Berlin e. V.',
      );
    } else if (canonicalPath === '/datenschutz') {
      title = t('Datenschutzerklärung | Kinomuseum Berlin e. V.', 'Privacy Policy | Kinomuseum Berlin e. V.');
      description = t(
        'Datenschutzhinweise gemäß DSGVO für die Website des Kinomuseum Berlin e. V.',
        'GDPR privacy policy for the website of Kinomuseum Berlin e. V.',
      );
    }

    document.title = title;
    upsertMeta('meta[name="description"]', { name: 'description' }, description);
    upsertMeta(
      'meta[name="robots"]',
      { name: 'robots' },
      isAdmin
        ? 'noindex, nofollow'
        : 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1',
    );
    upsertLink('canonical', canonicalUrl);

    upsertMeta('meta[property="og:title"]', { property: 'og:title' }, title);
    upsertMeta('meta[property="og:description"]', { property: 'og:description' }, description);
    upsertMeta('meta[property="og:url"]', { property: 'og:url' }, canonicalUrl);
    upsertMeta('meta[property="og:locale"]', { property: 'og:locale' }, lang === 'en' ? 'en_US' : 'de_DE');
    upsertMeta('meta[property="og:image"]', { property: 'og:image' }, image);

    upsertMeta('meta[name="twitter:title"]', { name: 'twitter:title' }, title);
    upsertMeta('meta[name="twitter:description"]', { name: 'twitter:description' }, description);
    upsertMeta('meta[name="twitter:image"]', { name: 'twitter:image' }, image);

    setRouteJsonLd(routeJsonLd);
  }, [pathname, lang, t, content]);

  return null;
}
