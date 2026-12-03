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
    mail: "[mail@deine-domain.de]",
    linkedin: "[linkedin.com/in/…]",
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
  { id: "teilen", de: "Stadt teilen", en: "Sharing the City",
    lede: { de: "Beteiligung: Werkzeuge, mit denen Menschen mitreden.", en: "Participation: tools that give people a say." } },
  { id: "entwickeln", de: "Stadt entwickeln", en: "Developing the City",
    lede: { de: "Strategien und Maßnahmen für ganze Quartiere.", en: "Strategies and measures for entire neighbourhoods." } }
];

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
      de: "Wie wird aus einer Verkehrsachse ein Ort, an dem man bleiben will? Bestandsanalyse, Leitbild und Entwurf für einen Abschnitt der Magistrale – vom Schwarzplan bis zum Straßenquerschnitt. [Deine Rolle im Team]",
      en: "How does a traffic artery become a place people want to stay? Analysis, guiding vision and design for a section of the arterial road – from figure-ground plan to street section. [Your role in the team]"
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
      de: "Hamburg hat 16 offizielle Badestellen. Was wäre, wenn es 1000 wären? Eine Utopie zwischen Politik, Wasserqualität und Gesundheit – mit Bewertungsmatrix, Fokusräumen und Visionen. [Deine Rolle]",
      en: "Hamburg has 16 official bathing spots. What if there were 1000? A utopia between policy, water quality and health – with an assessment matrix, focus areas and visions. [Your role]"
    },
    tags: ["Konzept", "Utopie", "Blaue Infrastruktur"],
    geo: { pins: ["ort2", "ort3", "ort4"] } },

  // ── Stadt entwickeln ────────────────────────────────────────────
  { id: "pro2", cat: "entwickeln", type: "pdf",
    title: "Träume – Räume – Bäume",
    sub: { de: "Stadtentwicklungskonzept für das Maria-Magdalenen-Quartier", en: "Urban development concept for the Maria Magdalenen quarter" },
    year: "2025", place: "Lübeck · Altstadt, Maria-Magdalenen-Quartier",
    format: { de: "Studienprojekt pro2 · 2 Plakate A1 + Karten", en: "Study project pro2 · 2 A1 posters + maps" },
    team: "Ulv-Søren Dellmuth, Leon Denecke, Fabian Schlag, Annemarie Skrzynski-Fox · TH Lübeck, Studienprojekt Stadt und Quartier",
    text: {
      de: "85 % versiegelt, kein einziger Park: Das Maria-Magdalenen-Quartier in der Lübecker Altstadt hat kaum Platz zum Durchatmen. Ausgehend von den Träumen junger Menschen entsteht ein Konzept in drei Handlungsfeldern – Natur erleben, Wege verbinden, Lieblingsorte schaffen – bis hinunter zur Maßnahmenkarte. [Deine Rolle im Team]",
      en: "85 % sealed, not a single park: the Maria Magdalenen quarter in Lübeck’s old town has little room to breathe. Starting from young people’s dreams, the concept unfolds in three fields of action – experiencing nature, connecting paths, creating favourite places – down to a map of concrete measures. [Your role in the team]"
    },
    tags: ["Stadtentwicklungskonzept", "Öffentlicher Raum", "Entsiegelung"],
    geo: { far: ["luebeck"] } },

  // ── Räume lesen ─────────────────────────────────────────────────
  { id: "ciudad", cat: "lesen", type: "pdf",
    title: "Hierarchie und Kollektiv",
    sub: { de: "Organisation von Dichte in informellen Siedlungen", en: "How density is organised in informal settlements" },
    year: "2025", place: "Ciudad de Dios, Lima · Rocinha, Rio de Janeiro",
    format: { de: "Space-Syntax-Analyse · Broschüre + 4 Plakate", en: "Space syntax analysis · brochure + 4 posters" },
    team: "[Leon] Denecke, Fabian Schlag · [Hochschule, Betreuung]",
    text: {
      de: "Geometrisches Raster gegen organisches Labyrinth: Zwei informelle Siedlungen im Vergleich, gelesen mit Integration, Konnektivität und Entropie (DepthmapX). [Link zur Online-Anwendung ergänzen]",
      en: "Geometric grid versus organic labyrinth: two informal settlements compared through integration, connectivity and entropy (DepthmapX). [Add link to online application]"
    },
    tags: ["Space Syntax", "DepthmapX", "Informelle Stadt"],
    links: [{ label: { de: "Online-Anwendung", en: "Online application" }, url: "", placeholder: true }],
    geo: { far: ["lima", "rio"] } },

  { id: "ba-kartierung", cat: "lesen", type: "pdf",
    title: "[BA-Kartierung]",
    sub: { de: "[Untertitel]", en: "[Subtitle]" },
    year: "2022", place: "Hamburg-Harburg",
    format: { de: "Kartierung", en: "Mapping" },
    team: "[…]",
    text: { de: "[Kurzbeschreibung der Kartierung aus der Bachelorarbeit.]", en: "[Short description of the mapping from the bachelor thesis.]" },
    tags: ["Kartierung"],
    placeholders: 4,
    geo: { areas: ["ort5"] } },

  // ── Stadt erforschen ────────────────────────────────────────────
  { id: "ba", cat: "forschen", type: "thesis",
    title: "Ankommen in Harburg",
    sub: { de: "Eine Ethnographie zu Ankunftspraktiken in der postmigrantischen Stadt", en: "An ethnography of arrival practices in the post-migrant city" },
    year: "2022", place: "Hamburg-Harburg",
    format: { de: "Bachelorarbeit · Kultur der Metropole, HCU Hamburg", en: "Bachelor thesis · Metropolitan Culture, HafenCity University" },
    team: "Betreuung: Prof. Dr. Hanna Göbel, Prof. Dr. Johanna Hoerning",
    text: {
      de: "Wie kommen Menschen in einem Stadtteil an, der selbst vom Ankommen geprägt ist? Teilnehmende Beobachtung und Gespräche in Harburg. [2–3 Sätze zu Ergebnis]",
      en: "How do people arrive in a district that is itself shaped by arrival? Participant observation and interviews in Harburg. [2–3 sentences on findings]"
    },
    tags: ["Ethnographie", "Migration", "Feldforschung"],
    geo: { areas: ["ort5"] } },

  { id: "ma", cat: "forschen", type: "thesis",
    title: "GeoAI in der Stadtplanung",
    sub: { de: "Der Wilhelmsburger Gründach-Atlas als Werkzeug der Stadtplanung", en: "The Wilhelmsburg Green Roof Atlas as a planning tool" },
    year: "2026", place: "Hamburg-Wilhelmsburg",
    format: { de: "Masterarbeit · Stadtplanung, TH Lübeck", en: "Master thesis · Urban Planning, TH Lübeck" },
    team: "Betreuung: Prof. Dr. Marcus Menzl, M.Sc. Laura Gockert",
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
    team: "Fabian Schlag",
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
    team: "[…]",
    text: { de: "[Kurztext zur 3D-Anwendung – gehört zur Space-Syntax-Analyse „Hierarchie und Kollektiv“.]", en: "[Short text about the 3D application – part of the space syntax study “Hierarchy and Collective”.]" },
    tags: ["3D", "Web"],
    links: [
      { label: { de: "Ciudad de Dios 3D", en: "Ciudad de Dios 3D" }, url: "https://fabsilonius.github.io/Ciudad_3D/" },
      { label: { de: "Rocinha 3D", en: "Rocinha 3D" }, url: "https://fabsilonius.github.io/Rocinha_3D/" }
    ],
    geo: { far: ["lima", "rio"] } },

  // ── Anders hinsehen ─────────────────────────────────────────────
  { id: "antistyle", cat: "sehen", type: "pdf",
    title: "Antistyle",
    sub: { de: "Graffiti als Subkultur – Fotostrecke, Modell, Plakat", en: "Graffiti as subculture – photo series, model, poster" },
    year: "2025/26", place: "Hamburg",
    format: { de: "Seminar Subkulturen · Plakat A1 + Broschüre", en: "Subcultures seminar · A1 poster + brochure" },
    team: "Fabian Schlag · TH Lübeck",
    text: {
      de: "Antistyle entstand im New York der 1980er als bewusst grober Gegenentwurf zur perfektionierten Graffiti-Szene. Fotografierte Wände werden auf ein LoD3-Modell gelegt und im Plakat zusammengeführt. [LoD3-Modell ergänzen]",
      en: "Antistyle emerged in 1980s New York as a deliberately crude answer to an increasingly polished graffiti scene. Photographed walls are mapped onto an LoD3 model and brought together in a poster. [Add LoD3 model]"
    },
    tags: ["Graffiti", "Collage", "LoD3"],
    placeholders: 1,
    geo: { dashed: ["ort6"] } },

  { id: "anima", cat: "sehen", type: "pdf",
    title: "InterSpecies / InterSpaces",
    sub: { de: "Von Menschen und anderen Tieren · Anima Urbis", en: "Of humans and other animals · Anima Urbis" },
    year: "[Jahr]", place: "Hamburg",
    format: { de: "Publikation (mitgewirkt)", en: "Publication (contributor)" },
    team: "Beitrag „Wer ist schuld?“ mit Leon Denecke, Tula-Marie Necker · HCU Hamburg",
    text: {
      de: "Ein Magazin über die Stadt als Arche. Mein Beitrag fragt nach der Verantwortung für Zoonosen – zwischen Gürteltier, Fledermaus und uns selbst.",
      en: "A magazine on the city as an ark. My contribution asks who is responsible for zoonoses – the armadillo, the bat, or ourselves."
    },
    tags: ["Multispecies", "Publikation"],
    links: [{ label: { de: "Bei repOS HCU lesen", en: "Read on repOS HCU" }, url: "https://repos.hcu-hamburg.de/handle/hcu/536" }],
    geo: { dashed: ["hamburg"] } },

  { id: "lukas-alesa", cat: "sehen", type: "app",
    title: "[Projekt mit Lukas und Alesa]",
    sub: { de: "[Untertitel]", en: "[Subtitle]" },
    year: "[Jahr]", place: "Wilhelmsburg · Reiherstiegviertel",
    format: { de: "Experiment · GIF / Anwendung", en: "Experiment · GIF / application" },
    team: "Lukas […], Alesa […], Fabian Schlag",
    text: { de: "[Kurztext zur Abgabe.]", en: "[Short text about the project.]" },
    tags: ["Experimentell"],
    links: [{ label: { de: "Ansehen", en: "View" }, url: "", placeholder: true }],
    placeholders: 2,
    geo: { pins: ["reiherstieg"] } },

  // ── Stadt teilen ────────────────────────────────────────────────
  { id: "wellbeing", cat: "teilen", type: "app",
    title: "Well-Being of Youth in Cluj",
    sub: { de: "System Map", en: "System map" },
    year: "[Jahr]", place: "Cluj-Napoca",
    format: { de: "Interaktive System Map (Kumu)", en: "Interactive system map (Kumu)" },
    team: "SDG CoLab · OurCluj · [Rolle]",
    text: {
      de: "Was beeinflusst das Wohlbefinden junger Menschen in Cluj? Eine gemeinsam erarbeitete Karte der Zusammenhänge. [Deine Rolle]",
      en: "What shapes the well-being of young people in Cluj? A map of connections, built together. [Your role]"
    },
    tags: ["Systems Thinking", "Jugendbeteiligung"],
    links: [
      { label: { de: "Map auf Kumu", en: "Map on Kumu" }, url: "https://kumu.io/SDGColab/well-being-of-youth-in-cluj" },
      { label: { de: "Auf OurCluj", en: "On OurCluj" }, url: "https://ourcluj.city/system-map/" }
    ],
    geo: { far: ["cluj"] } },

  { id: "youthdata", cat: "teilen", type: "app",
    title: "Youth Data Collective",
    sub: { de: "Daten von und mit Jugendlichen", en: "Data by and with young people" },
    year: "[Jahr]", place: "Cluj-Napoca",
    format: { de: "Beteiligungsformat", en: "Participatory format" },
    team: "OurCluj · [Rolle]",
    text: { de: "[Kurztext: Was ist das Youth Data Collective, was war deine Aufgabe?]", en: "[Short text: what is the Youth Data Collective, what was your role?]" },
    tags: ["Data Literacy", "Partizipation"],
    links: [{ label: { de: "Auf OurCluj", en: "On OurCluj" }, url: "https://ourcluj.city/system-map/" }],
    geo: { far: ["cluj"] } },

  { id: "ourcluj-book", cat: "teilen", type: "app",
    title: "Imagining Futures, Sharing Power",
    sub: { de: "OurCluj Workbook", en: "OurCluj Workbook" },
    year: "[Jahr]", place: "Cluj-Napoca",
    format: { de: "Publikation (Issuu)", en: "Publication (Issuu)" },
    team: "OurCluj · [Rolle]",
    text: { de: "[Kurztext zum Workbook.]", en: "[Short text about the workbook.]" },
    tags: ["Workbook", "Co-Creation"],
    links: [{ label: { de: "Auf Issuu lesen", en: "Read on Issuu" }, url: "https://issuu.com/ourcluj/docs/ourcluj" }],
    geo: { far: ["cluj"] } },

  // ── Über mich (nicht im Kreis) ──────────────────────────────────
  // text: Absätze, Links als [Text](URL)
  { id: "about", cat: "about", type: "about",
    title: "Fabian Schlag",
    sub: { de: "Stadtplaner und Kulturwissenschaftler, Hamburg", en: "Urban planner and cultural scientist, Hamburg" },
    year: "", place: "Hamburg-Wilhelmsburg",
    text: {
      de: [
        "Ich bin Fabian Schlag. Mich bewegt, wie Menschen in Städten zusammenleben und wie Räume entstehen, in denen das gut gelingt.",
        "Gewachsen bin ich mit Kopf, Herz und Hand: Dieser Leitgedanke der Waldorfpädagogik hat mich an der [Waldorfschule Krefeld](https://waldorfschule-krefeld.de/) bis zum Abitur begleitet.",
        "An der HafenCity Universität Hamburg habe ich im Bachelor [Kultur der Metropole](https://www.hcu-hamburg.de/bachelor/kultur-der-metropole/) gelernt, die vielen Schichten einer Stadt zu lesen. Bevor wir planen, müssen wir verstehen, wie das Alltagsleben in einem Viertel funktioniert, als räumliche Konstellation, als soziales Gewebe und als Arrangement aus Praktiken …",
        "Nebenbei war ich in der [Fachbibliothek der Universität](https://www.hcu-hamburg.de/bibliothek) und später bei der Stadtkommunikationsagentur [Superurban](https://superurban.de/) in der partizipativen Planung bis 2022 tätig.",
        "Danach führte mich mein Weg bis 2024 in die Selbstständigkeit. Gemeinsam mit [Barbara Bulc](http://gd-impact.org/our_team/barbara-bulc/) im [SDG Colab](https://sdg-colab.org/) und in Zusammenarbeit mit der [Fondation Botnar](https://fondationbotnar.org/) habe ich Projekte mit jungen Communities in [Cluj-Napoca](https://ourcluj.city/) und [Tanga](https://www.tangayetu.or.tz/) unterstützt.",
        "Dann zog es mich zu dem, was in meinem Werkzeugkasten noch fehlte. Im [Master Stadtplanung](https://www.th-luebeck.de/alt-hochschule/fachbereich-bauwesen/studiengaenge/stadtplanung-msc/uebersicht/) an der TH Lübeck kamen Gestalten und Entwerfen, Geoinformatik und quantitative Raumanalysen hinzu. Parallel habe ich bei der [IBA Hamburg](https://www.iba-hamburg.de/de/) an der Entwicklung von Quartieren mitgearbeitet. In meiner Masterthesis habe ich mich schließlich der Kartierung von Gründächern mit GeoAI gewidmet und dafür den Blick von oben gewagt. Damit beendete ich das Studium 2026.",
        "Heute bringe ich beides zusammen: genau hinschauen und mutig gestalten. Mit Gespür für Menschen und Blick für Daten, mit qualitativen wie quantitativen Methoden."
      ],
      en: [
        "I’m Fabian Schlag. What moves me is how people live together in cities – and how spaces come about in which that works well.",
        "I grew up with head, heart and hand: this guiding idea of Waldorf education accompanied me at the [Waldorfschule Krefeld](https://waldorfschule-krefeld.de/) through to my Abitur.",
        "At HafenCity University Hamburg, my bachelor’s in [Metropolitan Culture](https://www.hcu-hamburg.de/bachelor/kultur-der-metropole/) taught me to read the many layers of a city. Before we plan, we need to understand how everyday life in a neighbourhood works – as a spatial constellation, as a social fabric and as an arrangement of practices …",
        "Alongside my studies I worked at the [university library](https://www.hcu-hamburg.de/bibliothek) and later in participatory planning at the urban communication agency [Superurban](https://superurban.de/) until 2022.",
        "From there my path led me into freelance work until 2024. Together with [Barbara Bulc](http://gd-impact.org/our_team/barbara-bulc/) at [SDG Colab](https://sdg-colab.org/) and in cooperation with [Fondation Botnar](https://fondationbotnar.org/), I supported projects with young communities in [Cluj-Napoca](https://ourcluj.city/) and [Tanga](https://www.tangayetu.or.tz/).",
        "Then I was drawn to what was still missing from my toolbox. The [master’s in Urban Planning](https://www.th-luebeck.de/alt-hochschule/fachbereich-bauwesen/studiengaenge/stadtplanung-msc/uebersicht/) at TH Lübeck added design, geoinformatics and quantitative spatial analysis. In parallel I worked on neighbourhood development at [IBA Hamburg](https://www.iba-hamburg.de/de/). In my master’s thesis I turned to mapping green roofs with GeoAI – daring to take the view from above. I completed my studies with it in 2026.",
        "Today I bring both together: looking closely and designing boldly. With a feel for people and an eye for data, with qualitative as well as quantitative methods."
      ]
    },
    stations: [
      { when: "[Jahr]", de: "Abitur, Waldorfschule Krefeld", en: "Abitur, Waldorfschule Krefeld" },
      { when: "–2022", de: "Fachbibliothek HCU · Superurban, partizipative Planung", en: "HCU library · Superurban, participatory planning" },
      { when: "2022", de: "B.A. Kultur der Metropole, HafenCity Universität Hamburg", en: "B.A. Metropolitan Culture, HafenCity University Hamburg" },
      { when: "2022–24", de: "Selbstständig · SDG Colab, Fondation Botnar · Cluj-Napoca, Tanga", en: "Freelance · SDG Colab, Fondation Botnar · Cluj-Napoca, Tanga" },
      { when: "[Jahr]", de: "100 Tage im Kloster Plum Village, Frankreich", en: "100 days at Plum Village monastery, France" },
      { when: "2024–26", de: "M.Sc. Stadtplanung, TH Lübeck · parallel IBA Hamburg", en: "M.Sc. Urban Planning, TH Lübeck · alongside IBA Hamburg" }
    ],
    languages: {
      de: "Deutsch · Chinesisch (Muttersprache) · Englisch (sehr gut) · Rumänisch (A1)",
      en: "German · Chinese (native) · English (fluent) · Romanian (A1)"
    },
    geo: {} }
];
