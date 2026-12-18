import type { SiteContent } from '../context/SiteContentContext';

/**
 * Museum-grade English translations for Kinomuseum Berlin e. V.
 * Applied dynamically when the visitor switches to EN (default is DE).
 */
export function localizeContentToEn(base: SiteContent): SiteContent {
  return {
    ...base,
    home: {
      ...base.home,
      hero: {
        ...base.home.hero,
        line1: base.home.hero.line1 === 'KINO IST' ? 'CINEMA IS' : base.home.hero.line1,
        line2: base.home.hero.line2 === 'GESCHICHTE.' ? 'HISTORY.' : base.home.hero.line2,
        subtitleLine1:
          base.home.hero.subtitleLine1 === 'Kinomuseum Berlin e. V. –'
            ? 'Kinomuseum Berlin e. V. –'
            : base.home.hero.subtitleLine1,
        subtitleLine2:
          base.home.hero.subtitleLine2 === 'Vergangenheit bewahren. Filmkultur erleben.'
            ? 'Preserving the past. Experiencing cinema culture.'
            : base.home.hero.subtitleLine2,
      },
      museumSpread: {
        ...base.home.museumSpread,
        heading:
          base.home.museumSpread.heading === 'DAS MUSEUM'
            ? 'THE MUSEUM'
            : base.home.museumSpread.heading,
        body: base.home.museumSpread.body.startsWith('Das Kinomuseum Berlin e. V.')
          ? 'Kinomuseum Berlin e. V. preserves, collects, and shares the history of cinema — with historical projection equipment, rare film posters, archival artifacts, and live screenings.'
          : base.home.museumSpread.body,
        ctaLabel:
          base.home.museumSpread.ctaLabel === 'MEHR ÜBER UNS'
            ? 'MORE ABOUT US'
            : base.home.museumSpread.ctaLabel,
      },
      pillars: {
        ...base.home.pillars,
        heading:
          base.home.pillars.heading === 'KINO ZUM ANFASSEN.'
            ? 'HANDS-ON CINEMA.'
            : base.home.pillars.heading,
        lead: base.home.pillars.lead.startsWith('Seit 2008 bewahrt')
          ? 'Since 2008, the non-profit association has preserved Berlin’s cinema heritage: historical projection machines, 8 mm to 70 mm film gauges, original film posters, and living film culture.'
          : base.home.pillars.lead,
        items: base.home.pillars.items.map((item, idx) => {
          if (idx === 0) {
            return {
              ...item,
              title: 'Analog & Digital Equipment',
              text: 'Historical 35mm and 70mm cinema projectors, sound systems, and optical instruments — explained up close instead of behind glass.',
            };
          }
          if (idx === 1) {
            return {
              ...item,
              title: 'Film Gauges & 70mm Archive',
              text: 'From 8 mm and 16 mm to 35 mm and Todd-AO 70 mm wide-gauge film: illuminated wall charts, original reels, and special screenings.',
            };
          }
          if (idx === 2) {
            return {
              ...item,
              title: 'Berlin Cinema History',
              text: 'Photographs of historic Berlin movie palaces since 1895, original film posters, lobby cards, and rare cinema literature.',
            };
          }
          return item;
        }),
        panoramaCaptionLeft: 'EXHIBITION · ALEXA SHOPPING CENTER, 2ND FLOOR · BERLIN-MITTE',
        panoramaCaptionRight: 'FREE ADMISSION',
      },
      collectionSection: {
        ...base.home.collectionSection,
        heading: 'THE COLLECTION',
        ctaLabel: 'Explore full collection',
      },
      programSection: {
        ...base.home.programSection,
        heading: 'SCREENINGS & CHRONICLE',
        ctaLabel: 'All events',
        noticeLabel: 'WEEKLY SATURDAY MEETING',
      },
      visitSection: {
        ...base.home.visitSection,
        heading: 'VISIT AT ALEXA',
        ctaLabel: 'Directions & Contact',
        supportHeading: 'PRESERVE FILM HERITAGE',
        supportBody:
          'Support the non-profit Kinomuseum & Cinémathèque project — through a donation, an association membership (€12 annual fee), or volunteering.',
        supportCtaLabel: 'Become a member & statutes',
      },
    },
    vereinInfo: {
      ...base.vereinInfo,
      tagline: 'Kinomuseum Berlin e. V. – Preserving the past. Experiencing cinema culture.',
      exhibitionLocation: {
        ...base.vereinInfo.exhibitionLocation,
        floor: '2nd Floor',
        hoursNote: 'Monday to Saturday, 1:00 PM to 8:00 PM',
        hoursDetail:
          'Opening hours apply Monday through Saturday. Sunday and public holiday hours are not currently published; please check in advance before visiting.',
        admission: 'Free admission',
        admissionDetail:
          'Free admission to the exhibition at ALEXA Shopping Center. Separate ticket prices may apply for public special film screenings (reduced for members).',
        saturdayMeeting:
          'Every Saturday at 7:45 PM: informal get-together with project presentation (prior registration by email kindly requested).',
      },
      postalAddress: {
        ...base.vereinInfo.postalAddress,
        country: 'Germany',
      },
      legal: {
        ...base.vereinInfo.legal,
        nonProfitStatus: 'Recognized non-profit cultural association',
      },
      bank: {
        ...base.vereinInfo.bank,
        annualFee: '€12 annual membership fee',
      },
    },
    collection: base.collection.map((item) => {
      const catMap: Record<string, string> = {
        Projektionstechnik: 'Projection Technology',
        Filmformate: 'Film Formats',
        'Filmtheater-Archiv': 'Cinema Theater Archive',
        'Plakatkunst & Literatur': 'Poster Art & Literature',
      };
      const enById: Record<string, { title: string; shortDescription: string; era: string }> = {
        'projektionstechnik-analog-digital': {
          title: 'Mechanical & Digital Cinema Projectors',
          era: 'Historical eras through DCI',
          shortDescription:
            'Historical 35mm and 70mm theater projectors, optical lenses, sound heads, and mechanical drive systems from Berlin movie theaters.',
        },
        'filmformate-8mm-bis-70mm': {
          title: 'Film Formats from 8 mm to 70 mm',
          era: '1895 to present',
          shortDescription:
            'Original film strips, reels, splicing equipment, and backlit format charts comparing 8 mm, 16 mm, 35 mm, VistaVision, and 70 mm Todd-AO.',
        },
        'berliner-filmtheater-archiv': {
          title: 'Berlin Movie Theater Archive',
          era: 'Since 1895',
          shortDescription:
            'Photographic documentation of Berlin cinema architecture, facades, auditoriums, and projection booths across all districts.',
        },
        'filmplakate-und-literatur': {
          title: 'Original Film Posters, Stills & Literature',
          era: 'Silent era to modern cinema',
          shortDescription:
            'Original theatrical posters, lobby cards, star postcards, historical cinema programs, and specialist film technology literature.',
        },
      };
      const mapped = enById[item.id];
      return {
        ...item,
        category: (catMap[item.category] || item.category) as typeof item.category,
        ...(mapped || {}),
      };
    }),
    exhibitions: base.exhibitions.map((ex, idx) => {
      if (idx === 0) {
        return {
          ...ex,
          status: 'Permanent Exhibition' as typeof ex.status,
          period: 'Since June 2021',
          title: 'Impressions of Cinema – Hands-On Cinema at ALEXA',
          description:
            'Permanent exhibition of Kinomuseum Berlin e. V. on the 2nd floor of ALEXA Shopping Center near Alexanderplatz: historical projectors, 8 mm to 70 mm film reels, Berlin movie theater photography, original posters, and cinema memorabilia — with free admission.',
        };
      }
      if (idx === 1) {
        return {
          ...ex,
          status: 'In Planning' as typeof ex.status,
          title: 'Kinomuseum & Cinémathèque Berlin',
          description:
            'Long-term vision of the association: combining an interactive cinema technology museum with a working repertory cinema for authentic 35mm and 70mm analog film screenings.',
        };
      }
      return {
        ...ex,
        status: (ex.status === 'Archiv' ? 'Archive' : ex.status) as typeof ex.status,
      };
    }),
  };
}

export const EN_CATEGORY_LABELS: Record<string, string> = {
  Alle: 'All',
  '70mm-Festival': '70mm Festival',
  Vorführung: 'Screening',
  Ausstellung: 'Exhibition',
  Workshop: 'Workshop',
  Kooperation: 'Cooperation',
  Projektionstechnik: 'Projection Technology',
  Filmformate: 'Film Formats',
  'Filmtheater-Archiv': 'Cinema Archive',
  'Plakatkunst & Literatur': 'Posters & Literature',
};
