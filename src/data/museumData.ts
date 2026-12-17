/* ==========================================================================
   Kinomuseum Berlin e. V. — Verifizierte Inhaltsdaten
   Ausschließlich recherchierte Fakten von https://kinomuseumberlin.wixsite.com/main
   und den offiziellen Vereinsdokumenten (Satzung 2013, Beitrittserklärung).
   ========================================================================== */

export const VEREIN_INFO = {
  name: 'Kinomuseum Berlin e. V.',
  shortName: 'KMB',
  foundedYear: 2008,
  tagline: 'Kinomuseum Berlin e. V. – Vergangenheit bewahren. Filmkultur erleben.',
  subtitle:
    'Impressions of Cinema: Analoge und digitale Apparate, Filmrollen, Souvenirs, Plakate, Szenenfotos, Filmliteratur, Star-Postkarten',
  exhibitionLocation: {
    venue: 'ALEXA Shopping Center',
    floor: '2. Obergeschoss',
    street: 'Grunerstraße 20',
    zipCity: '10179 Berlin',
    district: 'Berlin-Mitte (Alexanderplatz)',
    hoursNote: 'Montag bis Samstag, 13:00 bis 20:00 Uhr',
    hoursDetail:
      'Hinweis: Auf der bisherigen Website wird im Kopfbereich 13:00 bis 20:00 Uhr und in früheren Standortangaben 12:00 bis 20:00 Uhr (Montag bis Samstag) genannt. Sonn- und Feiertagsregelungen sind derzeit nicht veröffentlicht; vor einem Besuch empfiehlt sich eine kurze Rückfrage.',
    admission: 'Eintritt frei',
    admissionDetail:
      'Freier Eintritt in die Ausstellung im ALEXA Shopping Center. Bei öffentlichen Sonderfilmvorführungen gelten ggf. gesonderte Eintrittspreise (ermäßigt für Mitglieder).',
    saturdayMeeting:
      'Jeden Samstag um 19:45 Uhr: zwangloses Kennenlernen mit Projektpräsentation (persönliche Voranmeldung per E-Mail erbeten).',
  },
  postalAddress: {
    line1: 'Kinomuseum Berlin e. V.',
    street: 'Bundesallee 72',
    zipCity: '12161 Berlin',
    country: 'Deutschland',
    formAddressNote:
      'In der verlinkten Beitrittserklärung ist als Vereinsanschrift zudem Ruschestraße 103, Haus 18, 10365 Berlin angegeben.',
  },
  contact: {
    email: 'info@kinomuseumberlin.de',
    secondaryEmail: '',
    phone: '0177 853 1571',
    phoneHref: 'tel:+491778531571',
    facebook: 'https://www.facebook.com/KinomuseumBerlin/',
    instagram: 'https://www.instagram.com/kinomuseumberlin/',
    letterboxd: 'https://letterboxd.com/kinomuseumbrln/',
  },
  legal: {
    chairperson: 'Jean-Pierre Gutzeit (Vereinsvorsitzender)',
    boardNote:
      'Vorstand laut Beitrittserklärung: Jean-Pierre Gutzeit und Andreas Braml. Verantwortlich i. S. d. P. laut Website-Impressum: Jean-Pierre Gutzeit (Vereinsvorsitzender).',
    registerCourt: 'Amtsgericht Berlin-Charlottenburg',
    registerNumber: 'VR 28419 B',
    taxNumber: '27/670/59749',
    nonProfitStatus: 'Gemeinnützig anerkannter Kulturverein',
  },
  bank: {
    holder: 'Kinomuseum Berlin e. V.',
    bankName: 'GLS Gemeinschaftsbank e.G.',
    iban: 'DE11 4306 0967 1141 2289 00',
    bic: 'GENODEM1GLS',
    creditorId: 'DE24ZZZ00001444934',
    annualFee: '12 € Jahresmitgliedsbeitrag',
  },
  documents: {
    membershipFormUrl:
      'https://08e2e1da-e957-4eea-9c42-e7de94b42957.filesusr.com/ugd/5abe68_26444b0ec7a44ab0981b4ffc94c7a66f.pdf',
    statutesUrl:
      'https://08e2e1da-e957-4eea-9c42-e7de94b42957.filesusr.com/ugd/5abe68_be39c2feb402410faf076de605fe54e9.pdf',
  },
};

export interface CollectionItem {
  id: string;
  archiveNumber: string;
  category: 'Projektionstechnik' | 'Filmformate' | 'Filmtheater-Archiv' | 'Plakatkunst & Literatur';
  title: string;
  era: string;
  formatSpec: string;
  image: string;
  imageAlt: string;
  shortDescription: string;
  details: string[];
  aspect: 'wide' | 'tall' | 'square';
}

export const COLLECTION_ITEMS: CollectionItem[] = [
  {
    id: 'projektionstechnik-analog-digital',
    archiveNumber: 'KMB-ARC-01',
    category: 'Projektionstechnik',
    title: 'Mechanische & digitale Kinoprojektoren',
    era: 'Historische Technikepochen bis DCI',
    formatSpec: '16 mm · 35 mm · 70 mm · DCI Digital',
    image: '/images/ueber-uns-technik.jpg',
    imageAlt: 'Historischer Kinoprojektor im Ausstellungsraum des Kinomuseum Berlin im ALEXA',
    shortDescription:
      'Partizipative Aufstellung und schrittweise Aktivierung historischer Filmprojektoren – darunter Philips DP70 und Bauer Selecton sowie DCI-Digitalprojektoren Sony R515 und NEC NC 1200 C.',
    details: [
      'Originale mechanische Filmprojektoren verschiedener Technikepochen, die in der Ausstellung aus nächster Nähe betrachtet und im Rahmen von Kursen erlebt werden können.',
      'Im Bestand und Ausbau: Philips DP70 (35 mm / 70 mm), Bauer Selecton (16 mm), Kofferprojektoren sowie die digitalen Kinoprojektoren Sony R515 und NEC NC 1200 C.',
      'Analoge Schnittplätze, Umroller, Lampenhäuser und historische Leinwandbauarten („Sehmaschine“).',
    ],
    aspect: 'wide',
  },
  {
    id: 'filmarchiv-70mm-formate',
    archiveNumber: 'KMB-ARC-02',
    category: 'Filmformate',
    title: '70mm-Filmarchiv & Wall Charts seit 1892',
    era: '1892 – heute',
    formatSpec: '8 mm · 16 mm · 35 mm · 65/70 mm · IMAX',
    image: '/images/film-formats-2015.jpg',
    imageAlt: 'Sammlung verschiedener historischer Filmformate und Filmstreifen',
    shortDescription:
      'Das Highlight der Sammlung ist das 70mm-Filmarchiv. Durchleuchtete Wall Charts dokumentieren Filmformate und Filmstreifen seit 1892 – unter dem Motto „von Skladanowsky bis IMAX“.',
    details: [
      'Original-Filmrollen in den Formaten 8 mm, 16 mm, 35 mm und 70 mm (u. a. Todd-AO, VistaVision, Cinema 180 / 65 mm Special Venue).',
      'Leuchtkasten-Präsentation von Bild- und Tonformaten in manueller Sonderanfertigung.',
      'Aktuelles Erhaltungsprojekt: Aufbau bzw. Anmietung einer Kühlkammer für bedrohte und sich rasch zersetzende Filmmaterialien.',
    ],
    aspect: 'tall',
  },
  {
    id: 'berliner-filmtheater-archiv',
    archiveNumber: 'KMB-ARC-03',
    category: 'Filmtheater-Archiv',
    title: 'Berliner Filmtheater-Architektur seit 1895',
    era: '1895 – heute',
    formatSpec: 'Historische Fotografien · Baupläne · Dokumente',
    image: '/images/kristall-palast.jpg',
    imageAlt: 'Historische Aufnahme des Berliner Kinos Kristall-Palast',
    shortDescription:
      'Nach eigenen Angaben verfügt das Kinomuseum Berlin über die umfangreichste Sammlung an Fotografien zu Berliner Kinos – von verschwundenen Lichtspielpalästen bis zu Kopierwerken.',
    details: [
      'Dokumentation Berliner Kinogebäude und Filmtheater-Architekturen seit den Anfängen 1895, darunter Kristall-Palast, Royal Palast und City im Europacenter sowie Zoo Palast.',
      'Sammlung von Fotografien, Grundrissen, Programmen und oralen Überlieferungen zu filmtechnischen Betrieben.',
      'Bürgeraufruf: Der Verein sammelt und sichert historische Kinofotografien aus Familien- und Nachlassbeständen.',
    ],
    aspect: 'wide',
  },
  {
    id: 'filmplakatkunst-literatur',
    archiveNumber: 'KMB-ARC-04',
    category: 'Plakatkunst & Literatur',
    title: 'Filmplakatkunst, Szenenfotos & Filmliteratur',
    era: 'Stummfilmzeit bis Gegenwart',
    formatSpec: 'A1/A0-Plakate · Aushangfotos · Star-Postkarten',
    image: '/images/metropolis-plakat.jpg',
    imageAlt: 'Historisches Filmplakat Metropolis aus dem Themenbereich Filmplakatkunst',
    shortDescription:
      'Historische Filmplakate, Szenenfotos, Programmhefte, Star-Postkarten und Filmliteratur bewahren die grafische Kunst der Filmwerbung.',
    details: [
      'Monatlich wechselnde Filmplakat-Präsentationen im Ausstellungsraum – zum Beispiel zu Berlin-Filmen aus allen Epochen.',
      'Ausgewählte Filmplakate, Aushangfotos und Duplikate können vor Ort im Ausstellungsraum angesehen oder zur Unterstützung des Vereins erworben werden.',
      'Aufbau einer eigenen Kinomuseums-Bibliothek gemäß Vereinssatzung (§ 2).',
    ],
    aspect: 'tall',
  },
  {
    id: 'szenenfotos-plakatwand',
    archiveNumber: 'KMB-ARC-05',
    category: 'Plakatkunst & Literatur',
    title: 'Ausstellungs- und Plakatdokumentation',
    era: 'Wechselnde Präsentationen',
    formatSpec: 'Originale · Reproduktionen · Kinofotos',
    image: '/images/museum-einblick.jpg',
    imageAlt: 'Filmplakate und historische Berliner Kinofotografien an der Ausstellungswand',
    shortDescription:
      'Einblick in die kuratierte Wandpräsentation historischer Kinofassaden, Filmstreifen und Originalplakate im Ausstellungsraum des Vereins.',
    details: [
      'Gegenüberstellung historischer Berliner Kinofassaden und internationaler Filmplakatgrafik.',
      'Laufende Erschließung, Sortierung und Erforschung der Bestände durch ehrenamtliche Mitglieder.',
    ],
    aspect: 'square',
  },
  {
    id: 'kinosaal-architektur-galerie',
    archiveNumber: 'KMB-ARC-06',
    category: 'Filmtheater-Archiv',
    title: 'Kinoreise durch Berlin – Lichtspielräume',
    era: 'Über 100 Jahre Kinogeschichte',
    formatSpec: 'Bildtafel · Archivfotografie',
    image: '/images/kinoreise-berlin.jpg',
    imageAlt: 'Übersicht historischer Berliner Kinosaal-Innenansichten',
    shortDescription:
      'Historische Saal- und Foyeraufnahmen zeugen von der architektonischen Vielfalt Berliner Filmtheater – von monumentalen Filmpalästen bis zu Kiezkinos.',
    details: [
      'Präsentiert u. a. in der Ausstellung „Kinoreise durch Berlin von 1895 bis heute“ in der Astor Filmlounge sowie auf den Stelen vor dem Zoo Palast.',
      'Grundlage für die in Vorbereitung befindliche internationale Ausstellung zur Filmtheaterarchitektur.',
    ],
    aspect: 'wide',
  },
];

export interface ExhibitionItem {
  id: string;
  status: 'Dauerausstellung' | 'In Planung' | 'Archiv';
  period: string;
  title: string;
  location: string;
  image: string;
  imageAlt: string;
  description: string;
  highlights: string[];
}

export const EXHIBITIONS: ExhibitionItem[] = [
  {
    id: 'alexa-dauerausstellung',
    status: 'Dauerausstellung',
    period: 'Seit Juni 2021',
    title: 'Impressions of Cinema – Kino zum Anfassen',
    location: 'ALEXA Shopping Center, 2. OG, Grunerstraße 20, 10179 Berlin',
    image: '/images/ausstellung-innen.jpg',
    imageAlt: 'Innenansicht der Dauerausstellung des Kinomuseum Berlin im ALEXA Shopping Center',
    description:
      'Unter dem Leitgedanken „Kino zum Anfassen, Mitmachen und Schauen“ präsentiert der Verein analoge und digitale Projektoren, Filmrollen von 8 bis 70 mm, durchleuchtete Wall Charts der Filmformate, historische Kinofotografien und monatlich wechselnde Filmplakat-Ausstellungen bei freiem Eintritt.',
    highlights: [
      'Anfassen: Originale Filmrollen (8–70 mm), analoge Schnittplätze und mechanische Projektoren.',
      'Mitmachen: Schnupperkurse zur analogen Filmvorführung und Restaurierung.',
      'Schauen: Fotogalerie Berliner Filmtheater seit 1895 und wechselnde Plakatschauen.',
    ],
  },
  {
    id: 'filmtheaterarchitektur-international',
    status: 'In Planung',
    period: 'Ab Herbst 2025 geplant',
    title: 'Große Ausstellung zur Filmtheater\u00ADarchitektur international',
    location: 'Standort in Vorbereitung (Berlin)',
    image: '/images/astor-gallerie-2010.jpg',
    imageAlt: 'Archivtafel zur Berliner Filmtheaterarchitektur mit Royal Palast und City im Europacenter',
    description:
      'In Fortsetzung der kleineren Ausstellung in der Astor Filmlounge (2009–2013) plant der Verein eine umfassende Schau zur internationalen und Berliner Filmtheaterarchitektur auf Basis seiner umfangreichen Fotosammlung.',
    highlights: [
      'Fortsetzung der historischen Aufarbeitung Berliner Kinobauten seit 1895.',
      'Ergänzt durch laufende Interviews und orale Überlieferungen zu Filmtheatern und Kopierwerken.',
    ],
  },
  {
    id: 'astor-filmlounge-kinoreise',
    status: 'Archiv',
    period: '2010 – 2013',
    title: 'Kinoreise durch Berlin von 1895 bis heute',
    location: 'Astor Filmlounge, Kurfürstendamm 225, 10719 Berlin',
    image: '/images/kinoreise-berlin.jpg',
    imageAlt: 'Historische Berliner Kinosaal-Fotografien aus der Ausstellung Kinoreise durch Berlin',
    description:
      'Foyer-Ausstellung mit historischen Fotografien aus über 100 Jahren Berliner Kinogeschichte sowie erste Berliner Kino-Galerie des Vereins.',
    highlights: [
      'Frei zugänglich im Foyer der Astor Filmlounge zu den regulären Kinoöffnungszeiten.',
      'Begleitet von Sondervorführungen auf 70mm-Originalkopien (u. a. „Lord Jim“, 1965).',
    ],
  },
  {
    id: 'zoo-palast-stelen',
    status: 'Archiv',
    period: '2013',
    title: 'Zoo Palast – Das Kino ist zurück!',
    location: 'Zoo Palast, Hardenbergstraße 29A, 10623 Berlin',
    image: '/images/alexa-eroeffnung.jpg',
    imageAlt: 'Ausstellungsansicht historischer Kinodokumente und Plakate',
    description:
      'Galeriebeiträge für die Stelen vor dem Zoo Palast anlässlich seiner Wiedereröffnung – mit historischen Fotografien, Filmplakaten, Dokumenten und Hintergründen zum Architekten Gerhard Fritzsche.',
    highlights: [
      'Dokumentation eines der bedeutendsten West-Berliner Premierenkinos.',
      'Zusammenstellung historischer Archivalien aus dem Vereinsbestand.',
    ],
  },
  {
    id: 'kulturbrauerei-filmplakate',
    status: 'Archiv',
    period: 'Dezember 2011 – Juni 2012',
    title: 'Filmplakat zu Weihnachten',
    location: 'CineStar Kulturbrauerei, Schönhauser Allee 36, 10435 Berlin',
    image: '/images/kulturbrauerei-plakate.jpg',
    imageAlt: 'Historische Filmplakate aus der Ausstellung im CineStar Kulturbrauerei',
    description:
      'Ausstellung ausgewählter historischer Filmplakate im Foyer des CineStar in der Kulturbrauerei mit Leihgaben des Vereinsmitglieds Ed Zacharias.',
    highlights: [
      'Sechsmonatige Foyer-Präsentation historischer Filmwerbekunst.',
    ],
  },
];

export interface ChronicleEvent {
  id: string;
  year: number;
  dateLabel: string;
  timeLabel?: string;
  title: string;
  location: string;
  city: string;
  category: '70mm-Festival' | 'Ausstellung' | 'Workshop' | 'Vorführung' | 'Kooperation';
  description?: string;
  details?: string;
  admission?: string;
  image?: string;
  imageCaption?: string;
  linkUrl?: string;
  linkLabel?: string;
}

export const CHRONICLE_EVENTS: ChronicleEvent[] = [
  {
    id: 'panorama-weekend-2025',
    year: 2025,
    dateLabel: '23.–25. Mai 2025',
    timeLabel: 'Kooperation',
    title: 'Panorama Weekend 2025 – 35mm- & 70mm-Klassiker',
    location: 'Centrum Panorama Varnsdorf, Západní 2618',
    city: 'Varnsdorf (CZ)',
    category: '70mm-Festival',
    description:
      'Neunte Kooperation mit dem Centrum Panorama Varnsdorf und dem Neisse-Filmfestival zum 70. Geburtstag des Todd-AO-Verfahrens (u. a. „In 80 Tagen um die Welt“, „In den Schuhen des Fischers“, „The March of Todd-AO“), begleitet von einer hufeisenförmigen Apparate-Ausstellung im Foyer.',
    image: '/images/panorama-2025.jpg',
  },
  {
    id: 'panorama-weekend-2022',
    year: 2022,
    dateLabel: '20.–22. Mai 2022',
    timeLabel: '13:00 – 17:50 Uhr',
    title: 'Panorama Weekend 2022 – 70mm & SENSURROUND',
    location: 'Centrum Panorama Varnsdorf, Západní 2618',
    city: 'Varnsdorf (CZ)',
    category: '70mm-Festival',
    description:
      'Sechstes 70mm- und Panorama-Festival mit SENSURROUND-Technik (Leihgaben des Berliner Archivs Filmantique: „Achterbahn“, „Schlacht um Midway“, „Erdbeben“), Cinema 180 (160-Grad-Linse) und 70mm-Programm u. a. mit „Play Time“, „The Untouchables“, „Aliens“ und „Porgy und Bess“.',
    image: '/images/panorama-2022.jpg',
  },
  {
    id: 'eroeffnung-alexa-2021',
    year: 2021,
    dateLabel: '19. Juni 2021',
    timeLabel: '13:00 – 20:00 Uhr',
    title: 'Eröffnung Dependance im ALEXA Shopping Center',
    location: 'ALEXA Shopping Center, 2. OG, Grunerstraße 20',
    city: 'Berlin',
    category: 'Ausstellung',
    description:
      'Eröffnung der Vereinsausstellung unter dem Motto „Kostenloses Kino zum Anfassen und Mitspielen für jung und alt – von der Filmrolle zum Filmplakat“ bei freiem Eintritt.',
    image: '/images/alexa-eroeffnung.jpg',
  },
  {
    id: 'hauptstandort-alexa-2021',
    year: 2021,
    dateLabel: '08. April 2021',
    timeLabel: '19:00 – 23:30 Uhr',
    title: 'Auftakt Hauptstandort ALEXA – Berlin-Filme in Filmpostern',
    location: 'ALEXA Shopping Center, Grunerstraße 20',
    city: 'Berlin',
    category: 'Ausstellung',
    description:
      'Präsentation der Fotogalerie zu Berliner Filmtheater-Gebäuden seit 1895, durchleuchteter Wall Charts mit Bild- und Tonformaten sowie Demonstration von 8mm-, 16mm-, 35mm- und 70mm-Filmrollen.',
    image: '/images/alexa-store.jpg',
  },
  {
    id: 'schul-workshops-2021',
    year: 2021,
    dateLabel: 'Januar 2021',
    title: 'Die Welt ist nicht genug: Schul-Workshops zur Film- und Kinogeschichte',
    location: 'ALEXA Shopping Center, 2. OG, Grunerstraße 20',
    city: 'Berlin',
    category: 'Workshop',
  },
  {
    id: 'sinema-transtopia-2021',
    year: 2021,
    dateLabel: 'Januar 2021',
    timeLabel: '13:00 – 17:00 Uhr',
    title: 'Filme schneiden und kleben – Workshop im Sinema Transtopia',
    location: 'Sinema Transtopia, Haus der Statistik, Otto-Braun-Straße 70–72',
    city: 'Berlin',
    category: 'Workshop',
  },
  {
    id: 'viennale-2019',
    year: 2019,
    dateLabel: 'Oktober 2019',
    timeLabel: '19:00 – 21:00 Uhr',
    title: 'Analogue Pleasures: Kinomuseum Berlin auf der Viennale 2019',
    location: 'Gartenbaukino, Parkring 12',
    city: 'Wien (AT)',
    category: 'Vorführung',
    description:
      'Vorstellung einer historischen 70mm-Kopie aus dem Vereinsbestand mit Einführungsvortrag zur Filmkopierung von Jean-Pierre Gutzeit.',
    image: '/images/viennale-2019.jpg',
  },
  {
    id: '70mm-weekend-2019',
    year: 2019,
    dateLabel: '09.–12. Mai 2019',
    title: '5. 70mm Weekend Varnsdorf',
    location: 'Kino Centrum Panorama Varnsdorf',
    city: 'Varnsdorf (CZ)',
    category: '70mm-Festival',
    description:
      'Fünftes 70mm Weekend mit Einführungsvorträgen und Analysen zur Filmrestaurierung.',
    image: '/images/70mm-2019.jpg',
  },
  {
    id: 'lange-nacht-2017',
    year: 2017,
    dateLabel: '19. August 2017',
    title: 'Lange Nacht der Museen 2017 – „Made in Berlin“',
    location: 'Deutsches Technikmuseum, Trebbiner Straße 9',
    city: 'Berlin',
    category: 'Kooperation',
    description:
      'Beiträge aus der Projektionstechnik und Filmplakatkunst im Rahmen der Schau zu Berliner Industrie-Erzeugnissen der 1920er Jahre.',
    image: '/images/lange-nacht-2017.jpg',
  },
  {
    id: '70mm-weekend-2017',
    year: 2017,
    dateLabel: 'Mai 2017',
    title: '3rd Neisse 70mm Weekend – Parade of Lost Films',
    location: 'Centrum Panorama Varnsdorf',
    city: 'Varnsdorf (CZ)',
    category: '70mm-Festival',
    description:
      'Vorführungen auf Meopta UM70 35/70mm-Projektoren, Eröffnung mit vierstündiger „Parade of Lost Films“ (Einzelrollen & Kopienraritäten) sowie Bildwerferraum-Führungen.',
  },
  {
    id: 'innsbruck-wien-2017',
    year: 2017,
    dateLabel: '04.–05. Februar 2017',
    title: 'Schinken-Matinee (Wien) & Des Broadways liebstes Kind (Innsbruck)',
    location: 'Gartenbaukino Wien & Leo Kino Innsbruck',
    city: 'Wien / Innsbruck (AT)',
    category: 'Vorführung',
  },
  {
    id: 'kubrick-retrospektive-2016',
    year: 2016,
    dateLabel: '08.–09. Oktober 2016',
    title: 'Stanley-Kubrick-Retrospektive – „Spartacus“ in 70mm',
    location: 'Berlin',
    city: 'Berlin',
    category: 'Vorführung',
    description:
      'Beiträge u. a. mit der 70mm-Kopie von „Spartacus“ in englischer Originalfassung mit deutschen Untertiteln.',
    image: '/images/filmvorfuehrung.jpg',
  },
  {
    id: '70mm-weekend-2016',
    year: 2016,
    dateLabel: '12.–15. Mai 2016',
    title: '2. 70mm Weekend Varnsdorf',
    location: 'Centrum Panorama Varnsdorf',
    city: 'Varnsdorf (CZ)',
    category: '70mm-Festival',
    description:
      'Zweites 70mm-Breitfilmfestival mit rund einer Tonne Filmmaterial aus Berlin (~12 Filmtitel, u. a. Bezüge zu „Ben Hur“, „The Big Fisherman“, „Can-Can“ und „Porgy and Bess“).',
  },
  {
    id: 'moabit-fluechtlingskinder-2016',
    year: 2016,
    dateLabel: '2016',
    title: 'Willkommen in Moabit: Kino für Flüchtlingskinder',
    location: 'Filmrauschpalast, Lehrter Straße 35',
    city: 'Berlin',
    category: 'Kooperation',
  },
  {
    id: 'panorama-bildwand-2015',
    year: 2015,
    dateLabel: 'Oktober 2015 – April 2016',
    title: 'Panorama-Bildwand bauen! „Fantastic Worlds On The Curved Screen“',
    location: 'Filmrauschpalast (Kulturfabrik Moabit), Lehrter Straße 35',
    city: 'Berlin',
    category: 'Vorführung',
    description:
      'Kooperation mit Filmrausch Moabit e. V.: Gekrümmte Panorama-Bildwand in Reminiszenz an den Royal Palast im Europacenter mit einer Filmreihe fantastischer und utopischer Filme.',
    image: '/images/filmrausch-panorama.jpg',
  },
  {
    id: 'humboldt-universitaet-2015',
    year: 2015,
    dateLabel: '18. Juli 2015',
    timeLabel: '19:00 – 22:40 Uhr',
    title: 'Humboldt-Universität zu Gast im Vereinsdepot',
    location: 'Historisches Depot Haus 18, Normannenstraße 19',
    city: 'Berlin-Lichtenberg',
    category: 'Kooperation',
    description:
      'Seminarführung von Dr. Anna B. mit Studierenden durch Läger, Depots und den Bildwerferraum des Kinomuseum Berlin e. V.',
    image: '/images/depot-fuehrung.jpg',
  },
  {
    id: 'film-formats-2015',
    year: 2015,
    dateLabel: '02. Januar 2015',
    timeLabel: '19:00 – 21:30 Uhr',
    title: 'Film-Formats – Fachabend im Vereinsdepot',
    location: 'Kinosaal in Haus 18, Normannenstraße 19',
    city: 'Berlin-Lichtenberg',
    category: 'Workshop',
    description:
      'Treffen und Vorführungen rund um das Spezialthema historischer Filmformate.',
    image: '/images/film-formats-2015.jpg',
  },
  {
    id: 'orpheum-schoenberg-2014',
    year: 2014,
    dateLabel: '05. November 2014',
    title: '70mm Wochenende des Orpheum Schönberg',
    location: 'Orpheum Lichtspiele, Lübecker Straße 28a',
    city: 'Schönberg',
    category: '70mm-Festival',
    image: '/images/orpheum-schoenberg.jpg',
  },
  {
    id: 'zoo-palast-2013',
    year: 2013,
    dateLabel: '2013',
    title: 'Zoo Palast – Das Kino ist zurück!',
    location: 'Zoo Palast, Hardenbergstraße 29A',
    city: 'Berlin',
    category: 'Ausstellung',
    description:
      'Galeriebeiträge für die Stelen vor dem Zoo Palast anlässlich seiner Wiedereröffnung (Fotos, Filmplakate, Dokumente, Geschichte zum Architekten Gerhard Fritzsche).',
  },
  {
    id: 'scala-werder-2012',
    year: 2012,
    dateLabel: '16. & 30. September 2012',
    title: '70mm-Reihe im Kino Scala: „In 80 Tagen um die Welt“, „Hello, Dolly!“ & „Krieg und Frieden“',
    location: 'Kino Scala, Eisenbahnstraße 182',
    city: 'Werder (Havel)',
    category: 'Vorführung',
    description:
      'Drei historische 70mm-Sondervorführungen in Zusammenarbeit mit dem Kino Scala in Werder/Havel.',
    image: '/images/scala-werder.jpg',
  },
  {
    id: 'vistavision-fsk-2012',
    year: 2012,
    dateLabel: 'Januar / Februar 2012',
    title: '„V“ wie Victory – im Zeichen von VistaVision',
    location: 'FSK-Kino, Segitzdamm 2',
    city: 'Berlin',
    category: 'Workshop',
    description:
      'Sonntagsveranstaltung zum Thema „Ein Filmformat für alle Fälle – Aspect Ratios der VistaVision“.',
    image: '/images/vistavision-2012.jpg',
  },
  {
    id: 'lord-jim-astor-2011',
    year: 2011,
    dateLabel: '2011',
    title: 'Reise ins Herz der Finsternis: „Lord Jim“ (70mm)',
    location: 'Astor Filmlounge, Kurfürstendamm 225',
    city: 'Berlin',
    category: 'Vorführung',
    description:
      'Präsentation von Richard Brooks’ „Lord Jim“ (USA/UK 1965) mit Peter O’Toole in einer originalen 70mm-Kopie.',
  },
  {
    id: 'astor-gallerie-2010',
    year: 2010,
    dateLabel: '2010 – 2012',
    title: 'Erste Berliner Kino-Galerie & „Kinoreise durch Berlin von 1895 bis heute“',
    location: 'Astor Filmlounge, Kurfürstendamm 225',
    city: 'Berlin',
    category: 'Ausstellung',
    description:
      'Historische Fotografien aus über 100 Jahren Berliner Kinogeschichte im Foyer der Astor Filmlounge bei freiem Eintritt.',
    image: '/images/astor-gallerie-2010.jpg',
  },
];

export interface HistoryChapter {
  year: string;
  eraLabel: string;
  title: string;
  summary: string;
  details: string;
  image: string;
  imageAlt: string;
  imageCaption: string;
  theme: 'dark' | 'ivory';
}

export const HISTORY_CHAPTERS: HistoryChapter[] = [
  {
    year: '1895',
    eraLabel: 'Anfänge des Laufbilds in Berlin',
    title: 'Von Skladanowsky bis zu den ersten Lichtspielhäusern',
    summary:
      'Am 1. November 1895 präsentierten die Brüder Max und Emil Skladanowsky im Berliner Wintergarten mit dem Bioskop erstmals vor zahlendem Publikum bewegte Bilder auf einer Leinwand.',
    details:
      'Die Wall Charts des Kinomuseum Berlin dokumentieren die technische Entwicklung der Filmstreifen und Filmformate ab 1892 – von den Pionierformaten der Brüder Skladanowsky über den frühen 35mm-Normalfilm bis zu modernen Großformaten. Parallel wuchs Berlin zu einer Metropole der Lichtspielhäuser und filmtechnischen Betriebe heran.',
    image: '/images/kinoreise-berlin.jpg',
    imageAlt: 'Historische Berliner Kinosaal-Ansichten aus dem Archiv des Kinomuseum Berlin',
    imageCaption: 'Archivtafel: Berliner Kinoräume seit 1895 · Bestand Kinomuseum Berlin e. V.',
    theme: 'dark',
  },
  {
    year: '1927',
    eraLabel: 'Berliner Filmpaläste & Filmwerbekunst',
    title: 'Großstadtmoderne, UFA und Plakatkultur',
    summary:
      'In den 1920er Jahren entstanden in Berlin repräsentative Filmpaläste, bedeutende Kopierwerke und eine eigenständige Grafik- und Plakatkunst, die den Film weit über den Kinosaal hinaus in den Stadtraum trug.',
    details:
      'Werke wie Fritz Langs „Metropolis“ (1927) und die rasante Entwicklung mechanischer 35mm-Projektionstechnik prägten das Berliner Kino als Gesamtkunstwerk aus Architektur, Apparatur und Werbung. Bei der Langen Nacht der Museen 2017 im Deutschen Technikmuseum beleuchtete der Verein diese Epoche unter dem Titel „Made in Berlin“.',
    image: '/images/metropolis-plakat.jpg',
    imageAlt: 'Historisches Filmplakat Metropolis (1927)',
    imageCaption: 'Filmwerbekunst der 1920er Jahre · Thema Filmplakat-Sammlung',
    theme: 'ivory',
  },
  {
    year: '1955',
    eraLabel: 'Breitwand, 70mm & Nachkriegskinos',
    title: 'Todd-AO, Kristall-Palast und Royal Palast',
    summary:
      'Ab Mitte der 1950er Jahre antwortete das Kino mit monumentalen Breitwand- und 70mm-Verfahren wie Todd-AO (erstmals 1955 mit „Oklahoma!“) sowie gekrümmten Großbildwänden auf die Konkurrenz des Fernsehens.',
    details:
      'Berliner Lichtspielhäuser wie der Kristall-Palast, der Zoo Palast oder der 1965 eröffnete Royal Palast im Europacenter (1965–2004) setzten Maßstäbe für Bildgröße und Mehrkanal-Magnetton. Das Kinomuseum Berlin bewahrt dieses Erbe mit seinem 70mm-Filmarchiv, historischen Projektoren wie dem Philips DP70 und internationalen 70mm-Festivals.',
    image: '/images/kristall-palast.jpg',
    imageAlt: 'Historische Aufnahme des Berliner Kinos Kristall-Palast in der Nachkriegszeit',
    imageCaption: 'Kristall-Palast, Berlin · Historische Fotografie aus dem Vereinsarchiv',
    theme: 'dark',
  },
  {
    year: '2008',
    eraLabel: 'Vom Kellerarchiv zum Kulturverein',
    title: 'Gründung des Kinomuseum Berlin e. V.',
    summary:
      'Als analoge Filmbandproduktion, historische Kopierwerke und traditionsreiche Berliner Kinogebäude im Zuge der Digitalisierung verschwanden, entstand 2008 das Kinomuseum Berlin e. V. – zunächst mit Beständen in verstreuten Kellern.',
    details:
      'Aus der Initiative wurde ein gemeinnützig anerkannter Kulturverein (VR 28419 B). Über Ausstellungen in der Astor Filmlounge (2010–2013), Kooperationen im Filmrauschpalast Moabit, Depot-Führungen in Lichtenberg und neun 70mm-Festivals in Varnsdorf wuchs das Projekt bis zur Eröffnung des Ausstellungsraums im ALEXA Shopping Center (2021).',
    image: '/images/ausstellung-innen.jpg',
    imageAlt: 'Ausstellungsraum des Kinomuseum Berlin im ALEXA Shopping Center',
    imageCaption: 'Dauerausstellung im ALEXA Shopping Center, Berlin-Mitte · Seit 2021',
    theme: 'ivory',
  },
];

export const MEMBERSHIP_BENEFITS = [
  'Freier Eintritt in alle dem Kinomuseum Berlin e. V. zuzuordnenden Ausstellungen und Archive gemäß der regulären Öffnungszeiten (sowie nach Sondervereinbarung)',
  'Kostenlose Teilnahme an Exkursionen, Führungen und Vollversammlungen',
  'Exklusivveranstaltungen für Mitglieder wie Ausstellungsvorschauen und Sonderführungen mit persönlicher Einladung',
  'Regelmäßige Mitgliederbriefe mit Informationen über die Aktivitäten und Veranstaltungen des Vereins',
  'Vergünstigter Eintritt bei öffentlichen Filmvorführungen des Kinomuseum Berlin e. V.',
  'Schnupperkurs und Filmvorführerausbildung in allen Filmstreifenformaten wie 8 mm, 16 mm, 35 mm und 70 mm',
  'Abonnement und temporäre Mitgliedschaft (Vergünstigungen beim Festival-Pass)',
  'Einblick in alle Archivalien des Kinomuseum Berlin e. V., die außerdem im Intranet vom Verein dokumentiert werden',
];

export const CURRENT_PROJECTS = [
  'Bau oder Anmietung einer Kühlkammer für bedrohte und sich rasch zersetzende Filmmaterialien',
  'Erweiterung der Wall Charts aller Filmformate und Filmstreifen seit 1892 bis heute („von Skladanowsky bis IMAX“) sowie Optimierung der Leuchtkästen',
  'Aufzeichnung oraler Überlieferungen zum Filmerbe: zu Filmtheatern, filmtechnischen Betrieben und zur Historiographie der Filmformate',
  'Vorbereitung einer großen internationalen Ausstellung zur Filmtheaterarchitektur (in Fortsetzung der Schau in der Astor Filmlounge 2009–2013)',
  'Partizipative Aufstellung der Kinoprojektoren Philips DP70 und Bauer Selecton (16/35/70 mm) sowie der Digitalbeamer Sony R515 und NEC NC 1200 C',
  'Prüfung und Aufbau eines Kuppel-Zeltkinos mit analoger und digitaler Projektionstechnik im Raum Berlin nach Standortentscheidung',
  'Fortsetzung der Ausstellungen mit Filmplakatkunst in neu erworbenen Bilderrahmen',
];
