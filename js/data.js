// Inhalte der Website. Texte sind Entwürfe – bitte überarbeiten.
// [eckige Klammern] = fehlende Angabe.
// type: "pdf"   → Seitenvorschau, Volltext auf Anfrage
//       "app"   → Kurztext + Card, die zur Anwendung führt
//       "thesis"→ Titelseite mit versetzt darunterliegenden Seiten, nur auf Anfrage
//       "about" → Über mich (nicht im Kreis, über die Kopfzeile)
// geo: was im Hamburg-Modell aufleuchtet
//   areas  → Flächen (ort1–ort6 aus tools/geo/orte.geojson, elbinsel, reiherstieg)
//   pins   → nur ein roter Pin auf dem Ort (z. B. Badestellen, reiherstieg)
//   dashed → nur gestrichelte Umrisslinie (z. B. hamburg = Stadtgrenze)
//   far    → Orte außerhalb Hamburgs (siehe FAR unten): Pfeil vom Stadtrand

window.SITE = {
  name: "Fabian Schlag",
  role: { de: "Stadtplanung · Kultur der Metropole · GeoAI", en: "Urban planning · Metropolitan culture · GeoAI" },
  claim: {
    de: "Stadt verstehen – mit Daten, Entwurf und den Menschen, die dort leben.",
    en: "Understanding cities – through data, design and the people who live in them."
  },
  contact: {
    mail: "fabsilonius.schlagus@gmail.com",
    linkedin: "https://www.linkedin.com/in/fabian-schlag-563478452",
    city: "Hamburg"
  }
};

// Reihenfolge = Position im Kreis, im Uhrzeigersinn ab oben links.
// Die ersten beiden stehen oben und fallen zuerst ins Auge.
window.CATEGORIES = [
  { id: "entwerfen", de: "Stadt entwerfen", en: "Designing the City",
    lede: { de: "Entwürfe vom Ort bis zur Magistrale.", en: "Designs from a single site to the arterial road." } },
  { id: "karten", de: "Stadt kartieren", en: "Mapping the City",
    lede: { de: "Geodaten als Werkzeug, online nutzbar.", en: "Geodata as a tool, usable online." } },
  { id: "lesen", de: "Räume lesen", en: "Reading Space",
    lede: { de: "Analysen von Netz, Dichte und Gestalt.", en: "Analysing networks, density and form." } },
  { id: "forschen", de: "Stadt erforschen", en: "Researching the City",
    lede: { de: "Abschlussarbeiten: Ethnographie und GeoAI.", en: "Theses: ethnography and GeoAI." } },
  { id: "sehen", de: "Anders hinsehen", en: "Looking Differently",
    lede: { de: "Kulturelle und künstlerische Annäherungen an urbane Phänomene.", en: "Cultural and artistic approaches to urban phenomena." } },
  { id: "entwickeln", de: "Stadt entwickeln", en: "Developing the City",
    lede: { de: "Strategien und Maßnahmen für ganze Quartiere.", en: "Strategies and measures for entire neighbourhoods." } }
];

// Mitgewirkt: Projekte aus der Zeit bei SDG Colab (nicht im Kreis, sondern als Block auf „Über mich“)
window.COLLAB = {
  title: { de: "Mitgewirkt", en: "Contributed" },
  sub: { de: "SDG Colab & OurCluj · 2022–24", en: "SDG Colab & OurCluj · 2022–24" },
  lede: {
    de: "Projekte aus meiner Zeit bei SDG Colab, die ich als Portfolio Guide koordiniert und mit umgesetzt habe. Idee und Konzept stammen von den Teams, mit denen ich gearbeitet habe.",
    en: "Projects from my time at SDG Colab that I coordinated and helped deliver as portfolio guide. The ideas and concepts come from the teams I worked with."
  }
};

// Orte außerhalb Hamburgs (Pfeil in echter Himmelsrichtung, Luftlinie ab Rathaus)
window.FAR = {
  luebeck: { de: "Lübeck", en: "Lübeck", lat: 53.8715, lon: 10.688 },
  cluj: { de: "Cluj-Napoca", en: "Cluj-Napoca", lat: 46.7712, lon: 23.6236 },
  lima: { de: "Lima · Ciudad de Dios", en: "Lima · Ciudad de Dios", lat: -12.156, lon: -76.966 },
  rio: { de: "Rio de Janeiro · Rocinha", en: "Rio de Janeiro · Rocinha", lat: -22.988, lon: -43.248 }
};

window.PROJECTS = [
  // ── Stadt entwerfen ─────────────────────────────────────────────
  { id: "pro1", cat: "entwerfen", type: "pdf",
    title: "Potentiale Magistrale",
    sub: { de: "Die Magistrale als nutzungsdiverser und attraktiver Aufenthaltsort", en: "The arterial road as a diverse and attractive place to stay" },
    year: "2024/25", place: "Hamburg-Wandsbek · Ahrensburger Straße",
    format: { de: "Studienprojekt pro1 · Bericht + Plan A0", en: "Study project pro1 · report + A0 plan" },
    team: "Marvin Höschen, Marlen Otto, Fabian Schlag · TH Lübeck, Prof.in Dr. Kendra Busche, Prof.in Lydia Rintz",
    text: {
      de: "Wie wird aus einer Verkehrsachse ein Ort, an dem man bleiben will? Bestandsanalyse, Leitbild und Entwurf für einen Abschnitt der Magistrale – vom Schwarzplan bis zum Straßenquerschnitt.",
      en: "How does a traffic artery become a place people want to stay? Analysis, guiding vision and design for a section of the arterial road – from figure-ground plan to street section."
    },
    tags: ["Städtebaulicher Entwurf", "Bestandsanalyse", "Leitbild"],
    geo: { areas: ["ort1"] } },

  { id: "pro3", cat: "entwerfen", type: "pdf",
    title: "Ins Blaue hinein planen",
    sub: { de: "Hamburg – eine Stadt mit 1000 Badestellen", en: "Hamburg – a city with 1000 bathing spots" },
    year: "2025/26", place: "Hamburg · Elbe, Alster, Kanäle",
    format: { de: "Modul Forschung und Synthese · Broschüre", en: "Research & synthesis module · brochure" },
    team: "Fabian Schlag, Ann-Christin Röpkes, Marius Henning · TH Lübeck, Prof. Dr. Marcus Menzl",
    text: {
      de: "Hamburg hat 16 offizielle Badestellen. Was wäre, wenn es 1000 wären? Eine Utopie zwischen Politik, Wasserqualität und Gesundheit – mit Freiraumplanung, Fokusräumen und Visionen.",
      en: "Hamburg has 16 official bathing spots. What if there were 1000? A utopia between policy, water quality and health – with open space planning, focus areas and visions."
    },
    tags: ["Konzept", "Utopie", "Blaue Infrastruktur"],
    geo: { pins: ["ort2", "ort3", "ort4"] } },

  // ── Stadt entwickeln ────────────────────────────────────────────
  { id: "pro2", cat: "entwickeln", type: "pdf",
    title: "Träume – Räume – Bäume",
    sub: { de: "Integriertes Städtebauliches Entwicklungsprojekt", en: "Integrated urban development project" },
    year: "2025", place: "Lübeck · Altstadt, Maria-Magdalenen-Quartier",
    format: { de: "Plakate & Karten", en: "Posters & maps" },
    team: "Ulv-Søren Dellmuth, Leon Denecke, Fabian Schlag, Annemarie Skrzynski-Fox · TH Lübeck, Prof. Dipl.-Ing. Frank Schwartze, Dr. Anika Slawski",
    text: {
      de: "85 % versiegelt, kein einziger Park: Das Maria-Magdalenen-Quartier in der Lübecker Altstadt hat kaum Platz zum Durchatmen. Ausgehend von den Träumen junger Menschen entsteht ein Konzept in drei Handlungsfeldern – Natur erleben, Wege verbinden, Lieblingsorte schaffen.",
      en: "85 % sealed, not a single park: the Maria Magdalenen quarter in Lübeck’s old town has little room to breathe. Starting from young people’s dreams, the concept unfolds in three fields of action – experiencing nature, connecting paths, creating favourite places."
    },
    tags: ["Stadtentwicklungskonzept", "Öffentlicher Raum", "Entsiegelung"],
    geo: { far: ["luebeck"] } },

  // ── Räume lesen ─────────────────────────────────────────────────
  { id: "ciudad", cat: "lesen", type: "images",
    title: "Hierarchie und Kollektiv",
    sub: { de: "Organisation von Dichte in informellen Siedlungen", en: "How density is organised in informal settlements" },
    year: "2025", place: "Ciudad de Dios, Lima · Rocinha, Rio de Janeiro",
    format: { de: "Space-Syntax-Analyse · Broschüre + 4 Plakate", en: "Space syntax analysis · brochure + 4 posters" },
    team: "Leon Denecke, Fabian Schlag · TH Lübeck, Prof.in Lydia Rintz",
    text: {
      de: "Geometrisches Raster gegen organisches Labyrinth: Zwei informelle Siedlungen im Vergleich, gelesen mit Integration, Konnektivität und Entropie (DepthmapX).",
      en: "Geometric grid versus organic labyrinth: two informal settlements compared through integration, connectivity and entropy (DepthmapX)."
    },
    tags: ["Space Syntax", "DepthmapX", "Informelle Stadt"],
    // Bildunterschriften in der Reihenfolge der Bilder (tools/build_assets.py, SYNTAX)
    captions: [["Integration R3", "Integration R3"], ["Konnektivität", "Connectivity"], ["Relativierte Entropie R3", "Relativised entropy R3"],
      ["Harmonic Mean Depth", "Harmonic mean depth"], ["Node Count R3", "Node count R3"]]
      .flatMap(([de, en]) => [{ de: `Ciudad de Dios · ${de}`, en: `Ciudad de Dios · ${en}` }, { de: `Rocinha · ${de}`, en: `Rocinha · ${en}` }]),
    geo: { far: ["lima", "rio"], locator: true } },

  { id: "ba-kartierung", cat: "lesen", type: "images",
    title: "Wer führt die Läden?",
    sub: { de: "Kartierung der Geschäfte in der Harburger Innenstadt", en: "Mapping the shops of Harburg’s town centre" },
    year: "2022", place: "Hamburg-Harburg · Innenstadt",
    format: { de: "Kartierung · Teil der Bachelorarbeit", en: "Mapping · part of the bachelor thesis" },
    team: "Fabian Schlag · HCU Hamburg, Betreuung: Prof. Dr. Hanna Göbel, Prof. Dr. Johanna Hoerning",
    text: {
      de: "103 Geschäfte, zwei Fragen: Wird der Laden selbstständig oder als Kette geführt, und haben die Inhaber*innen einen Migrationshintergrund? 61 % der Geschäfte sind selbstständig geführt, davon 70 % von Menschen mit Migrationshintergrund. Die Karten zeigen die Innenstadt als selbstgebauten Ankunftsraum.",
      en: "103 shops, two questions: is the shop run independently or as part of a chain, and do the owners have a migration background? 61 % of the shops are independent, 70 % of those run by people with a migration background. The maps show the town centre as a self-built arrival space."
    },
    captions: [
      { de: "Selbstständig oder Kette, mit oder ohne Migrationshintergrund", en: "Independent or chain, with or without migration background" },
      { de: "Geschäft: selbstständig oder Ladenkette", en: "Shop: independent or chain" },
      { de: "Inhaber*innen: mit oder ohne Migrationshintergrund", en: "Owners: with or without migration background" }
    ],
    geo: { areas: ["ort5"] } },

  // ── Stadt erforschen ────────────────────────────────────────────
  { id: "ba", cat: "forschen", type: "thesis",
    title: "Ankommen in Harburg",
    sub: { de: "Eine Ethnographie zu Ankunftspraktiken in der postmigrantischen Stadt", en: "An ethnography of arrival practices in the post-migrant city" },
    year: "2022", place: "Hamburg-Harburg",
    format: { de: "Bachelorarbeit · Kultur der Metropole, HCU Hamburg", en: "Bachelor thesis · Metropolitan Culture, HafenCity University" },
    team: "Betreuung: Prof. Dr. Hanna Göbel, Prof. Dr. Johanna Hoerning",
    text: {
      de: "Wie kommen Menschen in einem postmigrantischen Stadtteil an? Was sind ihre wichtigsten Praktiken? Die Bachelorarbeit, die im Rahmen dieser Fragestellung entstanden ist, erforscht die Innenstadt Harburgs aus ethnologischer Perspektive.",
      en: "How do people arrive in a post-migrant district? What are their most important practices? The bachelor thesis that grew out of these questions explores Harburg’s town centre from an ethnological perspective."
    },
    tags: ["Ethnographie", "Migration", "Feldforschung"],
    geo: { areas: ["ort5"] } },

  { id: "ma", cat: "forschen", type: "thesis",
    title: "GeoAI in der Stadtplanung",
    sub: { de: "Der Wilhelmsburger Gründach-Atlas als Werkzeug der Stadtplanung", en: "The Wilhelmsburg Green Roof Atlas as a planning tool" },
    year: "2026", place: "Hamburg-Wilhelmsburg",
    format: { de: "Masterarbeit · Stadtplanung, TH Lübeck", en: "Master thesis · Urban Planning, TH Lübeck" },
    team: "Betreuung: Prof. Dr. Marcus Menzl, Laura Gockert, M.Sc.",
    text: {
      de: "Ab 2027 gilt in Hamburg die Solargründach-Pflicht – einen gebäudegenauen Ausgangswert gibt es nicht. Die Arbeit zeigt, wie er sich mit GeoAI aus Luftbildern erheben lässt, und was das für die Planung bedeutet.",
      en: "From 2027 Hamburg requires solar green roofs – yet no building-level baseline exists. The thesis shows how GeoAI can derive one from aerial imagery, and what that means for planning."
    },
    tags: ["GeoAI", "U-Net", "Gründach", "Monitoring"],
    geo: { areas: ["elbinsel"] } },

  // ── Stadt kartieren ────────────────────────────────────────────────
  { id: "wga", cat: "karten", type: "app",
    title: "Wilhelmsburger Gründach-Atlas",
    sub: { de: "Interaktiver Atlas aus der Masterthesis", en: "Interactive atlas from the master thesis" },
    year: "2026", place: "Hamburg-Wilhelmsburg",
    format: { de: "Web-Anwendung", en: "Web application" },
    team: "Fabian Schlag · Prof. Dr. Marcus Menzl, Laura Gockert, M.Sc.",
    text: {
      de: "Alle geprüften Gründächer Wilhelmsburgs für 2022 und 2024, gebäudegenau – mit Potenzialen und Rechner. Entstanden aus der Masterthesis.",
      en: "Every verified green roof in Wilhelmsburg for 2022 and 2024, building by building – with potentials and a calculator. Built from the master thesis."
    },
    tags: ["Web-GIS", "MapLibre", "Open Data"],
    links: [{ label: { de: "Atlas öffnen", en: "Open atlas" }, url: "https://fabsilonius.github.io/gruendach-atlas-v6/" }],
    geo: { areas: ["elbinsel"] } },

  { id: "ciudad3d", cat: "karten", type: "app",
    title: "Ciudad de Dios & Rocinha in 3D",
    sub: { de: "Zwei informelle Siedlungen als 3D-Modell im Browser", en: "Two informal settlements as 3D models in the browser" },
    year: "2025", place: "Lima · Rio de Janeiro",
    format: { de: "3D-Web-Anwendung", en: "3D web application" },
    team: "Leon Denecke, Fabian Schlag · TH Lübeck, Prof.in Lydia Rintz",
    text: {
      de: "Die 3D-Anwendung gehört zur Space-Syntax-Analyse „Hierarchie und Kollektiv“ und verdeutlicht, wie räumliche Gegebenheiten die urbane Dichte prägen. Dafür eignet sich die 3D-Visualisierung zweier Orte mit unterschiedlichen Höhenprofilen.",
      en: "The 3D application belongs to the space syntax study “Hierarchy and Collective” and shows how spatial conditions shape urban density. A 3D view of two places with very different terrain makes this tangible."
    },
    tags: ["3D", "Web"],
    links: [
      { label: { de: "Ciudad de Dios 3D", en: "Ciudad de Dios 3D" }, url: "https://fabsilonius.github.io/Ciudad_3D/" },
      { label: { de: "Rocinha 3D", en: "Rocinha 3D" }, url: "https://fabsilonius.github.io/Rocinha_3D/" }
    ],
    geo: { far: ["lima", "rio"], locator: true } },

  // ── Anders hinsehen ─────────────────────────────────────────────
  { id: "antistyle", cat: "sehen", type: "pdf",
    title: "Antistyle",
    sub: { de: "Graffiti als Subkultur – Fotostrecke, Modell, Plakat", en: "Graffiti as subculture – photo series, model, poster" },
    year: "2025/26", place: "Hamburg",
    format: { de: "Seminar Subkulturen · Plakat A1 + Broschüre + Animation", en: "Subcultures seminar · A1 poster + brochure + animation" },
    team: "Fabian Schlag · TH Lübeck, Dipl.-Ing. (FH) Janine Tüchsen",
    text: {
      de: "Graffiti ist eine der direktesten Formen, an der Gestaltung der Stadt teilzuhaben – und doch schenken wir dem, was direkt vor uns an den Wänden steht, kaum Aufmerksamkeit. Dabei erzählt Graffiti viel über eine Nachbarschaft: Es ist ein Gradmesser für Aktivismus und Auflehnung. Die Arbeit folgt dem Antistyle, einer bewusst groben Gegenbewegung zur perfektionierten Szene, durch Wilhelmsburg. Eine Kartierung wäre reizvoll und zugleich schwierig, denn Graffiti ist temporär und vergänglich. Die Animation setzt die Funde auf ein LoD2-Modell des Viertels und lässt sie im Plakat zusammenfließen.",
      en: "Graffiti is one of the most direct ways of taking part in shaping the city – and yet we pay little attention to what is right in front of us on the walls. Graffiti says a lot about a neighbourhood: it is a gauge of activism and defiance. The project follows antistyle, a deliberately crude counter-movement to the polished scene, through Wilhelmsburg. Mapping it would be appealing and difficult at once, because graffiti is temporary and fleeting. The animation places the finds on an LoD2 model of the area and lets them flow together into the poster."
    },
    tags: ["Graffiti", "Collage", "LoD2"],
    // Animation: tools/antistyle_anim.py (Graffitis auf echten Wänden, nicht an ihren Fundorten)
    anim: "assets/v/antistyle.webp",
    animCredit: "LoD2 © FHH, LGV · dl-de/by-2.0",
    geo: { dashed: ["ort6"] } },

  { id: "anima", cat: "sehen", type: "pdf",
    title: "InterSpecies / InterSpaces",
    sub: { de: "Von Menschen und anderen Tieren · Anima Urbis", en: "Of humans and other animals · Anima Urbis" },
    year: "2020", place: "Hamburg",
    format: { de: "Publikation (mitgewirkt)", en: "Publication (contributor)" },
    team: "Beitrag „Wer ist schuld?“ mit Leon Denecke, Tula-Marie Necker · HCU Hamburg",
    text: {
      de: "Ein Magazin über die Stadt als Arche. Mein Beitrag fragt nach der Verantwortung für Zoonosen – zwischen Gürteltier, Fledermaus und uns selbst.",
      en: "A magazine on the city as an ark. My contribution asks who is responsible for zoonoses – the armadillo, the bat, or ourselves."
    },
    tags: ["Multispecies", "Publikation"],
    links: [{ label: { de: "Bei repOS HCU lesen", en: "Read on repOS HCU" }, url: "https://repos.hcu-hamburg.de/handle/hcu/536" }],
    geo: { dashed: ["hamburg"] } },

  { id: "new-urban-order", cat: "sehen", type: "images",
    title: "New Urban Order – Artistic Research",
    sub: { de: "Soziale Mischung und Displaceability in Wilhelmsburg", en: "Social mix and displaceability in Wilhelmsburg" },
    year: "2026", place: "Wilhelmsburg · Reiherstiegviertel",
    format: { de: "Plakat & experimentelle Übersetzung urbaner Phänomene in dynamische Farben", en: "Poster & experimental translation of urban phenomena into dynamic colour" },
    team: "Lukas Barnes, Fabian Schlag · TH Lübeck, Alesa Mustar (Dipl.-Ing. (arch.), M.A.)",
    text: {
      de: "Wer gilt im neuen Wilhelmsburg als ersetzbar? Das Plakat liest soziale Mischung und Verdrängbarkeit über Sichtbarkeit, Legitimität, Zugehörigkeit und Widerstand – an Wohnungsvergabe, Geschäften und Festivals im Reiherstiegviertel. Josef Albers’ Farbenlehre dient als Sprache dafür: Eine Farbe wirkt nie für sich, sondern immer im Verhältnis zu ihrer Umgebung. Die Animation übersetzt das in Farbfelder, die sich gegenseitig verschieben.",
      en: "Who counts as replaceable in the new Wilhelmsburg? The poster reads social mix and displaceability through visibility, legitimacy, belonging and resistance – in housing allocation, shops and festivals in the Reiherstieg quarter. Josef Albers’ colour theory serves as its language: a colour never acts on its own, only in relation to its surroundings. The animation translates this into fields of colour that shift one another."
    },
    // Animation (Video statt GIF: kleiner und schärfer), liegt in assets/v/
    anim: "assets/v/new-urban-order.mp4",
    geo: { pins: ["reiherstieg"] } },

  // ── Mitgewirkt (SDG Colab, auf „Über mich“) ──────────────────────
  { id: "wellbeing", cat: "mitgewirkt", type: "app",
    title: "Well-Being of Youth in Cluj",
    sub: { de: "System Map", en: "System map" },
    year: "2024", place: "Cluj-Napoca",
    format: { de: "Interaktive System Map (Kumu)", en: "Interactive system map (Kumu)" },
    team: "SDG Colab, System Mapping Academy, OurCluj, 40 lokale Akteur*innen",
    role: { de: "Portfolio Guide – Projektkoordination und Umsetzung", en: "Portfolio guide – project coordination and delivery" },
    text: {
      de: "Was prägt das Wohlbefinden junger Menschen in Cluj-Napoca? Die erste interaktive System Map dazu entstand über rund acht Monate gemeinsam mit der Stadtgesellschaft – unter anderem in einem Workshop mit über 40 Teilnehmenden aus Verwaltung, Wirtschaft, Zivilgesellschaft und Wissenschaft. Ihre Kernaussage: Wohlbefinden ist relational. Es kommt weniger auf einzelne Stellschrauben an als auf die Verbindungen zwischen ihnen.",
      en: "What shapes the well-being of young people in Cluj-Napoca? The first interactive system map on the question was built over about eight months together with the city – including a workshop with more than 40 participants from public administration, business, civil society and academia. Its core message: well-being is relational. What matters is less the individual levers than the connections between them."
    },
    tags: ["Systems Thinking", "Jugendbeteiligung"],
    links: [
      { label: { de: "Map auf Kumu", en: "Map on Kumu" }, url: "https://kumu.io/SDGColab/well-being-of-youth-in-cluj" },
      { label: { de: "Auf OurCluj", en: "On OurCluj" }, url: "https://ourcluj.city/system-map/" }
    ],
    geo: { far: ["cluj"], locator: true } },

  { id: "youthdata", cat: "mitgewirkt", type: "app",
    title: "School of Possibilities",
    sub: { de: "Youth Data Collective", en: "Youth Data Collective" },
    year: "2023–24", place: "Cluj-Napoca",
    format: { de: "Initiative", en: "Initiative" },
    team: "Barbara Bulc, Eric Gordon, Anca D. Goron, Radhakrishnan T R, Fabian Schlag, Tibor Remškar · mit Daria Ciufudean, Andrei Cimpan, Codrin Lenghel, Cristian Albu (Schüler*innenrat Cluj)",
    role: { de: "Portfolio Guide – Projektkoordination und Umsetzung", en: "Portfolio guide – project coordination and delivery" },
    text: {
      de: "Eine spielerische Schnittstelle, über die Schüler*innen Entscheidungsträger*innen konkretes Feedback zur Bildungsreform in Rumänien geben – statt nur symbolisch beteiligt zu werden. Entwickelt vom Youth Data Collective, einer internationalen Gruppe aus Forschung, Technik, Gestaltung und Jugendaktivismus, die Daten für das Wohlbefinden junger Menschen nutzt. Hervorgegangen aus OurCluj, getragen von SDG Colab, gefördert von der Fondation Botnar.",
      en: "A playful interface through which students give decision-makers concrete feedback on education reform in Romania – instead of being involved only symbolically. Developed by the Youth Data Collective, an international group of researchers, technologists, designers and youth activists using data for young people’s well-being. Grown out of OurCluj, stewarded by SDG Colab, funded by Fondation Botnar."
    },
    tags: ["Data Literacy", "Partizipation"],
    links: [{ label: { de: "School of Possibilities", en: "School of Possibilities" }, url: "https://www.schoolofpossibilities.org/about" }],
    geo: { far: ["cluj"], locator: true } },

  { id: "ourcluj-book", cat: "mitgewirkt", type: "app",
    title: "Imagining Futures, Sharing Power",
    sub: { de: "OurCluj Workbook", en: "OurCluj Workbook" },
    year: "2024", place: "Cluj-Napoca",
    format: { de: "Publikation (Issuu)", en: "Publication (Issuu)" },
    team: "OurCluj, OurCluj Initiatives · SDG Colab",
    role: { de: "Portfolio Guide – Projektkoordination und Umsetzung", en: "Portfolio guide – project coordination and delivery" },
    text: {
      de: "OurCluj ist ein auf zehn Jahre angelegtes Reallabor in Cluj-Napoca, das das Wohlbefinden junger Menschen ins Zentrum der Stadtentwicklung stellt – mit Vertrauen und Fürsorge vor reinem Wachstum. Das Workbook entstand zur Halbzeit, im fünften Jahr: Es zieht Bilanz und lädt Verwaltung, Aktivist*innen, Kunstschaffende, Bildung, Unternehmen und Stiftungen ein, die Zukunft von OurCluj gemeinsam zu gestalten, mit geteilter Macht. Zugleich gibt es Erfahrungen an andere Städte der OurCity-Initiative weiter.",
      en: "OurCluj is a ten-year living lab in Cluj-Napoca that puts young people’s well-being at the centre of urban development – trust and care before growth alone. The workbook was made at the halfway point, in year five: it takes stock and invites public sector leaders, activists, artists, educators, entrepreneurs and philanthropists to shape the future of OurCluj together, with power shared. It also passes the lessons on to other cities in the OurCity initiative."
    },
    tags: ["Workbook", "Co-Creation"],
    links: [{ label: { de: "Auf Issuu lesen", en: "Read on Issuu" }, url: "https://issuu.com/ourcluj/docs/ourcluj" }],
    geo: { far: ["cluj"], locator: true } },

  // ── Über mich (nicht im Kreis) ──────────────────────────────────
  // text: Absätze, Links als [Text](URL)
  { id: "about", cat: "about", type: "about",
    title: "Fabian Schlag",
    year: "", place: "Hamburg-Wilhelmsburg",
    text: {
      de: [
        "Ich bin Fabian Schlag. Mich bewegt, wie Menschen in Städten zusammenleben und wie Räume entstehen, in denen das gut gelingt.",
        "Gewachsen bin ich mit Kopf, Herz und Hand: Dieser Leitgedanke der Waldorfpädagogik hat mich an der [Waldorfschule Krefeld](https://waldorfschule-krefeld.de/) bis zum Abitur begleitet.",
        "An der HafenCity Universität Hamburg habe ich im Bachelor [Kultur der Metropole](https://www.hcu-hamburg.de/bachelor/kultur-der-metropole/) gelernt, die vielen Schichten einer Stadt zu lesen. Bevor wir planen, müssen wir verstehen, wie das Alltagsleben in einem Viertel funktioniert, als räumliche Konstellation, als soziales Gewebe und als Arrangement aus Praktiken …",
        "Nebenbei war ich in der [Fachbibliothek der Universität](https://www.hcu-hamburg.de/bibliothek) und später bei der Stadtkommunikationsagentur [Superurban](https://superurban.de/) in der partizipativen Planung bis 2022 tätig.",
        "Danach führte mich mein Weg bis 2024 in die Selbstständigkeit. Gemeinsam mit [Barbara Bulc](http://gd-impact.org/our_team/barbara-bulc/) im [SDG Colab](https://sdg-colab.org/) und in Zusammenarbeit mit der [Fondation Botnar](https://fondationbotnar.org/) habe ich Projekte mit jungen Communities in [Cluj-Napoca](https://ourcluj.city/) und [Tanga](https://www.tangayetu.or.tz/) unterstützt.",
        "Dann zog es mich zu dem, was in meinem Werkzeugkasten noch fehlte. Im [Master Stadtplanung](https://www.th-luebeck.de/alt-hochschule/fachbereich-bauwesen/studiengaenge/stadtplanung-msc/uebersicht/) an der TH Lübeck kamen Gestalten und Entwerfen, Geoinformatik und quantitative Raumanalysen hinzu. Parallel habe ich bei der [IBA Hamburg](https://www.iba-hamburg.de/de/) an der Entwicklung von Quartieren mitgearbeitet. In meiner Masterthesis habe ich mich schließlich der Kartierung von Gründächern mit GeoAI gewidmet und dafür den Blick von oben gewagt. Damit beendete ich das Studium 2026.",
        "Heute bringe ich beides zusammen: genau hinschauen und mutig gestalten."
      ],
      en: [
        "I’m Fabian Schlag. What moves me is how people live together in cities – and how spaces come about in which that works well.",
        "I grew up with head, heart and hand: this guiding idea of Waldorf education accompanied me at the [Waldorfschule Krefeld](https://waldorfschule-krefeld.de/) through to my Abitur.",
        "At HafenCity University Hamburg, my bachelor’s in [Metropolitan Culture](https://www.hcu-hamburg.de/bachelor/kultur-der-metropole/) taught me to read the many layers of a city. Before we plan, we need to understand how everyday life in a neighbourhood works – as a spatial constellation, as a social fabric and as an arrangement of practices …",
        "Alongside my studies I worked at the [university library](https://www.hcu-hamburg.de/bibliothek) and later in participatory planning at the urban communication agency [Superurban](https://superurban.de/) until 2022.",
        "From there my path led me into freelance work until 2024. Together with [Barbara Bulc](http://gd-impact.org/our_team/barbara-bulc/) at [SDG Colab](https://sdg-colab.org/) and in cooperation with [Fondation Botnar](https://fondationbotnar.org/), I supported projects with young communities in [Cluj-Napoca](https://ourcluj.city/) and [Tanga](https://www.tangayetu.or.tz/).",
        "Then I was drawn to what was still missing from my toolbox. The [master’s in Urban Planning](https://www.th-luebeck.de/alt-hochschule/fachbereich-bauwesen/studiengaenge/stadtplanung-msc/uebersicht/) at TH Lübeck added design, geoinformatics and quantitative spatial analysis. In parallel I worked on neighbourhood development at [IBA Hamburg](https://www.iba-hamburg.de/de/). In my master’s thesis I turned to mapping green roofs with GeoAI – daring to take the view from above. I completed my studies with it in 2026.",
        "Today I bring both together: looking closely and designing boldly."
      ]
    },
    // Fotos aus Portfolio/Photos/Auswahl, in derselben Reihenfolge (1–4)
    photos: [
      { de: "Werkstudent bei der IBA Hamburg – Quartiersentwicklung Wilhelmsburg",
        en: "Working student at IBA Hamburg – neighbourhood development in Wilhelmsburg",
        url: "https://www.iba-hamburg.de/de/projekte/projektgebiete" },
      { de: "Cluj Youth Event 2024", en: "Cluj Youth Event 2024",
        url: "https://imipasadecluj.ro/cluj-youth-event-2024-rezultate-si-rezolutii-pentru-o-comunitate-mai-puternica/" },
      { de: "Fondation Botnar – OurCities-Treffen in Tansania 2024", en: "Fondation Botnar – OurCities meeting in Tanzania 2024",
        url: "https://fondationbotnar.org/programmes/ourcity/" },
      { de: "Futures of Communities 2023", en: "Futures of Communities 2023",
        url: "https://www.clubofrome.at/what-future-do-we-see-for-our-communities/" }
    ],
    geo: {} }
];
