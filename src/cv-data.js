// Bilingual CV content (Spanish / English) — synced with Felipe Sanhueza Celis's CVs.
// Organized left-to-right in the hand by theme:
// Intro -> Engineering (programming) -> Academia & Credentials (academic) -> 3D Gallery & Contact (creative)

// Obfuscated GitHub contact email assembled only on user click (keeps raw address out of static HTML/repo scrapers)
const _CONTACT_CODES = [115, 97, 110, 104, 117, 101, 122, 97, 102, 99, 101, 64, 103, 109, 97, 105, 108, 46, 99, 111, 109];
export function getContactEmail() {
  return String.fromCharCode(..._CONTACT_CODES);
}

export const UI = {
  es: {
    pageTitle: "Felipe Sanhueza Celis · CV",
    hintIdle: "Haz clic o arrastra una carta hacia arriba para jugarla",
    hintDragUp: "Arrastra hacia arriba para jugar",
    hintRelease: "Suelta para jugar",
    hintMat: "Esc o clic en el tablero para volver",
    hintTV: "Esc o clic para volver a tu mano",
    hintCycle: "Scroll, ← → o ◀ ▶ para recorrer · Esc para volver",
    standby: "EN ESPERA",
    play: "▶ REPRODUCIR",
    backLabel: "Volver",
    prevLabel: "Anterior",
    nextLabel: "Siguiente",
    themeLabels: { academic: "ACADÉMICO", creative: "CREATIVO", programming: "INGENIERÍA" },
    mathCta: "↻ Clic para cambiar",
    plaqueCta: "↻ Clic en la fórmula para cambiar ecuación",
    guideBtn: "? Guía",
    tourSkip: "Omitir",
    tourPrev: "Atrás",
    tourNext: "Siguiente",
    tourDone: "Explorar",
    tourBadge: "GUÍA RÁPIDA",
    webglTitle: "No se pudo iniciar WebGL en este navegador",
    webglBody: "Tu dispositivo o navegador no soporta WebGL. Aquí tienes un resumen del CV y enlaces directos:",
  },
  en: {
    pageTitle: "Felipe Sanhueza Celis · CV",
    hintIdle: "Click or drag a card up to play it",
    hintDragUp: "Drag up to play",
    hintRelease: "Release to play",
    hintMat: "Esc or click the mat to return",
    hintTV: "Esc or click to return to your hand",
    hintCycle: "Scroll, ← → or ◀ ▶ to browse · Esc to return",
    standby: "STANDBY",
    play: "▶ PLAY",
    backLabel: "Back",
    prevLabel: "Previous",
    nextLabel: "Next",
    themeLabels: { academic: "ACADEMIC", creative: "CREATIVE", programming: "ENGINEERING" },
    mathCta: "↻ Click to switch",
    plaqueCta: "↻ Click formula to cycle equation",
    guideBtn: "? Guide",
    tourSkip: "Skip",
    tourPrev: "Back",
    tourNext: "Next",
    tourDone: "Start Exploring",
    tourBadge: "QUICK TOUR",
    webglTitle: "WebGL could not be initialized",
    webglBody: "Your browser or device does not support WebGL. Here is a summary and direct links:",
  },
};

export const TOUR_STEPS = [
  {
    id: "welcome",
    spotlight: null,
    es: {
      title: "Bienvenido al Portafolio 3D de Felipe",
      body: "Este CV interactivo es un escritorio synthwave explorable. Puedes omitir esta guía en cualquier momento o reabrirla con «? Guía» arriba a la derecha.",
    },
    en: {
      title: "Welcome to Felipe's 3D Portfolio",
      body: "This interactive CV is an explorable synthwave desk. You can skip this tour at any time or reopen it later via \"? Guide\" in the top-right bar.",
    },
  },
  {
    id: "chips",
    spotlight: null,
    es: {
      title: "1. Juega uno de los 4 chips",
      body: "Haz clic o arrastra Programación, Educación, Certificados o Demo hacia el lector central. Dentro de cada sección, usa el scroll, las flechas ← → o ◀ ▶ para recorrer todo el contenido.",
    },
    en: {
      title: "1. Play Any of the 4 Data Chips",
      body: "Click or drag Programming, Education, Certificates, or Demo into the center bay. Inside each section, scroll with your wheel/trackpad, use ← → keys, or click ◀ ▶ to browse.",
    },
  },
  {
    id: "tv",
    spotlight: null,
    es: {
      title: "2. TV CRT Interactiva & Demos",
      body: "Abre el problema de Parsons jugable o la terminal programable >_ CLI (tecla /) directamente en la pantalla CRT, o presiona los 4 botones de colores bajo el televisor para proyectar hologramas 3D.",
    },
    en: {
      title: "2. Interactive CRT TV & Live Demos",
      body: "Launch the playable Parsons Problem or programmable >_ CLI terminal (press /) right inside the CRT glass, or click the 4 engraved colored buttons below the screen for 3D holograms.",
    },
  },
  {
    id: "formulas",
    spotlight: "#math-chip",
    es: {
      title: "3. Haz clic en las fórmulas matemáticas",
      body: "El chip superior izquierdo (y las placas matemáticas en Demo) es interactivo: haz clic sobre la ecuación para cambiar en vivo las montañas GPU, la onda de antena y la grilla perspectiva.",
    },
    en: {
      title: "3. Click the Live Math Formulas",
      body: "The top-left equation chip (and the white plaques in Demo) is clickable: click any formula to switch the live GPU mountain surface, antenna wave, or perspective grid.",
    },
  },
  {
    id: "controls",
    spotlight: "#top-controls",
    es: {
      title: "4. Control Remoto, Audio e Idioma",
      body: "Usa «📱 Remote» para emparejar tu celular como touchpad, giroscopio y sintetizador DJ en vivo, cambia el idioma ES / EN o controla la música de fondo desde la barra superior.",
    },
    en: {
      title: "4. Phone Remote, Audio & Language",
      body: "Tap \"📱 Remote\" to pair your phone as a touchpad, gyro controller, and live DJ synth, toggle background music, or switch between ES / EN anytime from the top bar.",
    },
  },
];

export const PROFILE = {
  name: "Felipe Sanhueza Celis",
  tagline: {
    es: [
      "Ingeniero Civil en Computación",
      "Magíster en Ciencias de la Computación",
      "AWS Solutions Architect Associate",
      "Autor Publicado · ACM ITiCSE 2024",
    ],
    en: [
      "Computer Science Engineer",
      "Master's Degree in Computer Science",
      "AWS Solutions Architect Associate",
      "Published Author · ACM ITiCSE 2024",
    ],
  },
};

export const CERTIFICATES = [
  {
    es: {
      heading: "AWS Solutions Architect",
      title: "Associate",
      line: "27 jun 2025 – 27 jun 2028 · Verificado en Credly",
      caption: "Certificación AWS Solutions Architect Associate (vigente hasta jun 2028)",
    },
    en: {
      heading: "AWS Solutions Architect",
      title: "Associate",
      line: "Jun 27, 2025 – Jun 27, 2028 · Verified on Credly",
      caption: "AWS Solutions Architect Associate Certification (valid through Jun 2028)",
    },
    link: {
      url: "https://www.credly.com/badges/25c1858d-81ee-4d40-a3f1-2b8d7f3e47f8/linked_in?t=syosmu",
      label: { es: "Ver insignia en Credly ↗", en: "View badge on Credly ↗" },
    },
  },
  {
    es: {
      heading: "Publicación ITiCSE 2024",
      title: "Exploring the Acceptance and Effectiveness of Parsons Problems on Scaffolding CS1 Retakers",
      line: "ACM Digital Library · 3 de julio 2024",
      caption: "Artículo publicado y presentado en ACM ITiCSE 2024",
    },
    en: {
      heading: "ITiCSE 2024 Publication",
      title: "Exploring the Acceptance and Effectiveness of Parsons Problems on Scaffolding CS1 Retakers",
      line: "ACM Digital Library · July 3, 2024",
      caption: "Peer-reviewed paper published & presented at ACM ITiCSE 2024",
    },
    link: {
      url: "https://dl.acm.org/doi/10.1145/3649217.3653590",
      label: { es: "Leer artículo en ACM DL ↗", en: "Read paper on ACM DL ↗" },
    },
  },
  {
    es: {
      heading: "Magíster",
      title: "Ciencias, Mención Computación",
      line: "Universidad de Chile · Mar 2022 – Dic 2024",
      caption: "Magíster en Ciencias de la Computación — Universidad de Chile (2022–2024)",
    },
    en: {
      heading: "Master's Degree in Computer Science",
      title: "Education in Computer Science",
      line: "University of Chile · Mar 2022 – Dec 2024",
      caption: "Master's Degree in Computer Science (Education in CS) — University of Chile (2022–2024)",
    },
  },
  {
    es: {
      heading: "Título Profesional",
      title: "Ingeniería Civil en Computación",
      line: "Universidad de Chile · Mar 2015 – Dic 2021",
      caption: "Ingeniero Civil en Computación — Universidad de Chile (2015–2021)",
    },
    en: {
      heading: "Engineering Degree",
      title: "Computer Science Engineering",
      line: "University of Chile · Mar 2015 – Dec 2021",
      caption: "Computer Science Engineer — University of Chile (2015–2021)",
    },
  },
];

export const GALLERY_ITEMS = [
  { es: "Planeta Diorama 3D · Mundo low-poly del portafolio Synthwave", en: "Diorama Planetoid · Low-poly Synthwave portfolio world" },
  { es: "PlantSat 3U · Nanosatélite con cámara vegetal (Lab. SPEL · U. de Chile)", en: "PlantSat 3U · CubeSat with orbital plant chamber (SPEL Lab · U. of Chile)" },
  { es: "SUCHAI 1U · Nanosatélite de chasis modular y PCBs (Lab. SPEL)", en: "SUCHAI 1U · Modular aluminum X-frame CubeSat & PCB stack (SPEL Lab)" },
  { es: "Parsons 3D · Bloques de código indentados + distractor", en: "3D Parsons Stack · Indented code blocks + distractor" },
  { es: "Superficie FinOps · Curva de optimización de costos Cloud / AWS", en: "FinOps Surface · Cloud & AWS cost-optimization curve" },
  { es: "Sello Dimir {U/B} · Moneda flotante de maná Azul/Negro (Magic: The Gathering)", en: "Dimir Signet {U/B} · Floating Blue/Black mana coin (Magic: The Gathering)" },
  { es: "Dado d20 · Icosaedro low-poly de juegos de mesa y estrategia", en: "Tabletop d20 · Low-poly icosahedron die for tabletop strategy" },
  { es: "Guitarra Synth · Silueta eléctrica low-poly y onda sonora", en: "Synth Guitar · Low-poly electric guitar & soundwave halo" },
  { es: "Casete VHS · Cinta retro de cine de terror con carretes animados", en: "Horror VHS · Retro 80s horror cassette with spinning reels" },
];

export const DIORAMA_MATH_STOPS = [
  {
    id: "mountains",
    es: {
      caption: "Montañas Wireframe · Superficie armónica GPU (clic en la placa o perillas de la TV para cambiar)",
      label: "Terreno Procedural GPU · Clic para cambiar",
    },
    en: {
      caption: "Wireframe Mountains · Moving GPU harmonic surface (click plaque or TV knobs to switch)",
      label: "GPU Procedural Terrain · Click to switch",
    },
  },
  {
    id: "antenna",
    es: {
      caption: "Onda de Antena · Pulso electromagnético cada 3 s (clic en la placa para cambiar ecuación)",
      label: "Onda de Antena · Clic para cambiar",
    },
    en: {
      caption: "Antenna Wave · Rising electromagnetic pulse every 3 s (click plaque to switch equation)",
      label: "Antenna Wave · Click to switch",
    },
  },
  {
    id: "grid",
    es: {
      caption: "Grilla Synthwave · Retícula perspectiva GPU (clic en la placa para cambiar métrica)",
      label: "Retícula GPU · Clic para cambiar",
    },
    en: {
      caption: "Synthwave Grid · Perspective GPU lattice (click plaque to switch metric)",
      label: "GPU Lattice · Click to switch",
    },
  },
  {
    id: "overview",
    noPlaque: true,
    es: {
      caption: "Vista Aérea del Diorama · Arrastra para rotar 360° · Rueda del mouse para hacer zoom",
      label: "Vista Aérea",
    },
    en: {
      caption: "Diorama Sky Overview · Drag to orbit 360° · Scroll to zoom",
      label: "Sky Overview",
    },
  },
];

// TV slides browsed sequentially when playing the PROGRAMMING chip
export const TV_SLIDES = [
  {
    style: "programming", rank: "01", suit: "ENG",
    es: {
      title: "Frust", sub: "Ingeniero de Software · Feb 2025 – hoy",
      body: "Cloud Optimization Copilot. Software, I+D y asesoría cloud.",
      detail: "Frust: Cloud Optimization Copilot (Feb 2025 – presente).\n\n• Desarrollo de software para infraestructuras en la nube.\n• Investigación e implementación del estado del arte en tecnología cloud.\n• Asesoría directa a clientes para optimizar sus gastos en infraestructura cloud.",
    },
    en: {
      title: "Frust", sub: "Software Engineer · Feb 2025 – Present",
      body: "Cloud Optimization Copilot. Cloud software, R&D & FinOps.",
      detail: "Frust: Cloud Optimization Copilot (Feb 2025 – Present).\n\n• Building software for cloud infrastructures.\n• Researching and implementing state-of-the-art cloud technologies.\n• Advising clients on optimizing cloud infrastructure spending.",
    },
    links: [
      { url: "https://www.frust.co", label: { es: "Frust ↗", en: "Frust ↗" } },
    ],
  },
  {
    style: "programming", rank: "02", suit: "ENG",
    es: {
      title: "FONIS & IMFD", sub: "Datos e Investigación · 2021 & 2024",
      body: "Asesoría FONIS (UV) y series de tiempo en Instituto Milenio.",
      detail: "Univ. de Valparaíso — Proyecto FONIS (Ago–Dic 2024): asesoría en investigación en psicología, mantención de base de datos y mejora de procesos de información.\n\nInstituto Milenio Fundamentos de Datos (Ene–Feb 2021): proyecciones económicas con series de tiempo, flujos de datos y estandarización con regex.",
    },
    en: {
      title: "FONIS & IMFD", sub: "Data & Research · 2021 & 2024",
      body: "FONIS research consulting (UV) & IMFD time-series forecasting.",
      detail: "Univ. de Valparaíso — FONIS Research Project (Aug–Dec 2024): psychology research consulting, database maintenance, and data-process improvements.\n\nMillennium Institute IMFD (Jan–Feb 2021): economic forecasting with time series, data pipelines, and regex standardization.",
    },
  },
  {
    style: "programming", rank: "03", suit: "ENG",
    es: {
      title: "Lab. SPEL", sub: "Practicante · Dic 2018 – Ene 2019",
      body: "Panel de control y pruebas físicas para nanosatélites SUCHAI y PlantSat.",
      detail: "Laboratorio SPEL — Nanosatélites SUCHAI & PlantSat (Dic 2018 – Ene 2019).\n\n• Creación y documentación del panel de control y lenguaje COSMOS.\n• Estandarización de datos satelitales mediante expresiones regulares.\n• Testing del software mediante pruebas físicas directas con el satélite.",
    },
    en: {
      title: "SPEL Lab", sub: "Intern · Dec 2018 – Jan 2019",
      body: "Control panel, COSMOS docs & physical tests for SUCHAI & PlantSat.",
      detail: "SPEL Laboratory — SUCHAI & PlantSat Nanosatellites (Dec 2018 – Jan 2019).\n\n• Built and documented the nanosatellite control panel and COSMOS language.\n• Standardized telemetry data with regular expressions.\n• Tested flight software through physical hardware tests with the satellite.",
    },
  },
  {
    style: "programming", rank: "04", suit: "ENG", metaDiorama: true,
    es: {
      title: "Portfolio Diorama 3D", sub: "Proyecto WebGL · Three.js · WebRTC · Web Audio",
      body: "Este mismo sitio: escritorio synthwave 3D, TV CRT programable, control remoto por QR y benchmark determinista.",
      detail: "Portfolio Diorama 3D — sanhuezafce.github.io.\n\n• Escena 3D interactiva sin build step (Three.js, shaders GLSL de montañas/grilla y post-procesado bloom).\n• TV CRT con terminal programable (>_ CLI), demo jugable de Parsons y hologramas 3D (PlantSat, SUCHAI, Dimir).\n• Control remoto WebRTC para celular con touchpad, giroscopio y sintetizador DJ en vivo.",
    },
    en: {
      title: "Portfolio Diorama 3D", sub: "WebGL Project · Three.js · WebRTC · Web Audio",
      body: "This site itself: 3D synthwave desk, programmable CRT TV, QR phone remote & deterministic perf benchmark.",
      detail: "Portfolio Diorama 3D — sanhuezafce.github.io.\n\n• Zero-build interactive 3D scene (Three.js, live GLSL terrain/grid shaders & custom Gaussian bloom).\n• Programmable CRT TV (>_ CLI), playable Parsons demo, and procedural 3D holograms (PlantSat, SUCHAI, Dimir).\n• Zero-backend WebRTC phone remote with touchpad, gyro tilt & live DJ synthesizer.",
    },
    links: [
      { url: "https://github.com/Sanhuezafce/sanhuezafce.github.io", label: { es: "Ver repo en GitHub ↗", en: "View Repo on GitHub ↗" } },
    ],
  },
  {
    style: "programming", rank: "05", suit: "ENG",
    es: {
      title: "Habilidades", sub: "Full-Stack · Cloud · ML · Datos",
      body: "Python, TS/JS, Java, C#, AWS, FastAPI, Django, React, Vue.",
      detail: "Lenguajes: Python, TypeScript, JavaScript, Java, C, C#, R, Ruby, PostgreSQL.\nFrameworks & Cloud: AWS, FastAPI, Django, Django REST, React, Vue, Pandas, Scikit-learn, TensorFlow, Docker, Git.\nDiseño & BI: Figma, Tableau, PowerBI, Miro, Canva · OS: Ubuntu, Windows, macOS.",
    },
    en: {
      title: "Skills", sub: "Full-Stack · Cloud · ML · Data",
      body: "Python, TS/JS, Java, C#, AWS, FastAPI, Django, React, Vue.",
      detail: "Languages: Python, TypeScript, JavaScript, Java, C, C#, R, Ruby, PostgreSQL.\nFrameworks & Cloud: AWS, FastAPI, Django, Django REST, React, Vue, Pandas, Scikit-learn, TensorFlow, Docker, Git.\nDesign & BI: Figma, Tableau, PowerBI, Miro, Canva · OS: Ubuntu, Windows, macOS.",
    },
  },
];

// Book chapters browsed sequentially when playing the EDUCATION chip
export const BOOK_CHAPTERS = [
  {
    style: "creative", rank: "01", suit: "ID",
    es: {
      title: "Perfil", sub: "Ing. Civil · Mg. Cs. Computación",
      body: "Comunicación efectiva, docencia clara y autonomía académica.",
      detail: "Poseo habilidades de comunicación efectiva en trabajos colaborativos. Mi experiencia en docencia me ha enseñado a transmitir ideas de manera clara y didáctica, mientras que mi trayectoria académica fortaleció mi autogestión y autonomía.\n\nActualmente: exploro flujos de ingeniería agéntica y usos avanzados de IA para orquestar arquitectura, diseño interactivo y entrega continua de software.\n\nIdiomas: Español (nativo) · Inglés (avanzado).",
    },
    en: {
      title: "Profile", sub: "CS Engineer · Master's in Computer Science",
      body: "Clear communicator, educator, and autonomous researcher.",
      detail: "Strong collaborator with effective communication skills. Teaching has trained me to convey technical ideas clearly and didactically, while my academic background strengthened self-management and autonomy.\n\nNowadays: focused on agentic engineering and groundbreaking uses of AI workflows to orchestrate architecture, interactive UX, and end-to-end software delivery.\n\nLanguages: Spanish (native) · English (advanced).",
    },
  },
  {
    style: "academic", rank: "02", suit: "EDU",
    es: {
      title: "Educación", sub: "Universidad de Chile · 2015 – 2024",
      body: "Magíster (2022–2024) e Ingeniería Civil en Computación.",
      detail: "• Magíster en Ciencias, Mención Computación (Mar 2022 – Dic 2024), U. de Chile.\n• Ingeniería Civil en Computación (Mar 2015 – Dic 2021), U. de Chile.\n\nReferencias:\n• Prof. Francisco J. Gutiérrez (frgutier@dcc.uchile.cl, U. de Chile)\n• Prof. Andrea Vásquez Guerra (afvasque@inf.utfsm.cl, UTFSM)",
    },
    en: {
      title: "Education", sub: "University of Chile · 2015 – 2024",
      body: "Master's Degree (2022–2024) & Computer Science Engineering.",
      detail: "• Master's Degree in Computer Science — Education in CS (Mar 2022 – Dec 2024), University of Chile.\n• Computer Science Engineering (Mar 2015 – Dec 2021), University of Chile.\n\nReferences:\n• Prof. Francisco J. Gutiérrez (frgutier@dcc.uchile.cl, U. of Chile)\n• Prof. Andrea Vásquez Guerra (afvasque@inf.utfsm.cl, UTFSM)",
    },
  },
  {
    style: "academic", rank: "03", suit: "EDU", parsonsChapter: true,
    es: {
      title: "Tesis Magíster", sub: "FIDOP 2023-41 · 2022 – 2024",
      body: "Problemas de Parsons en CS1; equipo de 16 personas.",
      detail: "Metodologías alternativas para novatos en programación (Proyecto FIDOP 2023-41_FCFM).\n\n• Integración de Problemas de Parsons como andamiaje en CS1.\n• Estudio de caso múltiple (3 semestres) en aspectos cognitivos y no cognitivos.\n• Coordinación de 16 personas en 4 cursos simultáneos y publicación en ITiCSE 2024.",
    },
    en: {
      title: "Master's Thesis", sub: "FIDOP 2023-41 · 2022 – 2024",
      body: "Parsons Problems in CS1; led 16-person team across 4 courses.",
      detail: "Alternative methodologies for novice programmers (FIDOP 2023-41_FCFM).\n\n• Integrated Parsons Problems as scaffolding in introductory CS.\n• 3-semester multiple-case study on cognitive and non-cognitive learning.\n• Coordinated a 16-person team across 4 simultaneous courses; published at ITiCSE 2024.",
    },
  },
  {
    style: "academic", rank: "04", suit: "EDU", parsonsChapter: true,
    es: {
      title: "Docencia", sub: "Universidad de Chile · 2022 – hoy",
      body: "• Docente Ed. Continua FCFM (DCC), Mar 2025 – hoy.\n• Prof. Cátedra Intro. a la Programación (EDV): Verano 2023/24/25 e Invierno 2024/25.\n• Prof. Auxiliar CS1 (5 semestres, 2022–2024) y TypeScript/JS en Ed. Continua DCC.",
      detail: "• Desafío pedagógico: traducir conceptos abstractos (recursión, estructuras de datos, tipado) en modelos mentales claros para cohortes diversas.\n• Liderazgo en aula: diseñar clases, evaluaciones y depuración en vivo manteniendo el ritmo con distintos niveles.\n• Gestión y mentoría: coordinar ayudantes, entregar feedback accionable y fomentar autonomía técnica.",
    },
    en: {
      title: "Teaching", sub: "University of Chile · 2022 – Present",
      body: "• Lecturer, Continuing Education FCFM (DCC), Mar 2025 – Present.\n• Course Lecturer, Intro to Programming (EDV): Summer 2023/24/25 & Winter 2024/25.\n• Teaching Assistant, CS1 (5 semesters, 2022–2024) & TypeScript/JS Continuing Ed.",
      detail: "• Pedagogical challenge: distilling abstract CS concepts (recursion, data structures, typing) into clear mental models for diverse cohorts.\n• Classroom leadership: designing curricula, labs, and live debugging sessions for mixed-experience groups.\n• Mentorship & clarity: coordinating teaching teams, giving actionable code feedback, and building student autonomy.",
    },
  },
  {
    style: "creative", rank: "05", suit: "MSG",
    es: {
      title: "Contacto", sub: "Santiago, Chile · Disponible",
      body: "• Qué busco: Ingeniería de Software Full-Stack/Senior, Arquitectura Cloud & FinOps, o equipos que lideren flujos agénticos de IA.\n• Cómo aporto: autonomía técnica, rigor académico, diseño interactivo y comunicación clara.\n• Modalidad: Remoto o híbrido desde Santiago, Chile.",
      detail: "Usa el botón inferior para copiar el correo.\ngithub.com/sanhuezafce\nlinkedin.com/in/sanhuezafce",
    },
    en: {
      title: "Contact", sub: "Santiago, Chile · Available",
      body: "• Looking for: Full-Stack / Software Engineering, Cloud & FinOps Architecture, or teams pioneering agentic AI workflows.\n• What I bring: technical autonomy, research rigor, interactive product craft, and clear communication.\n• Location: Remote or hybrid from Santiago, Chile.",
      detail: "Use the button below to copy the email address.\ngithub.com/sanhuezafce\nlinkedin.com/in/sanhuezafce",
    },
    links: [
      { action: "copy-email", label: { es: "Copiar correo", en: "Copy Email" } },
      { url: "https://github.com/sanhuezafce", label: { es: "GitHub ↗", en: "GitHub ↗" } },
      { url: "https://www.linkedin.com/in/sanhuezafce", label: { es: "LinkedIn ↗", en: "LinkedIn ↗" } },
    ],
  },
];

// Behind the Curtain — 4th-wall backstage gallery items (personal hobbies outside work)
export const BACKSTAGE_ITEMS = [
  {
    id: "tabletop",
    photo: null, // Drop a photo at assets/hobbies/tabletop.jpg and set photo: "assets/hobbies/tabletop.jpg"
    accent: "#f5b962",
    icon: "🎲",
    es: {
      kicker: "DETRÁS DEL TELÓN · 01 / 04",
      title: "Juegos de Mesa",
      sub: "Estrategia, sistemas y tardes de tablero",
      caption: "Fig. 01 — Estrategia y mecánicas en la mesa",
      tag: "SISTEMAS Y JUEGO",
      bullets: [
        "Juegos de tablero y estrategia — donde las reglas limpias, la tensión y la toma de decisiones brillan.",
        "Inspiración directa para convertir este CV en un tapete interactivo con cartas físicas en vez de un PDF.",
        "Lo mejor: aprender sistemas nuevos rápido y compartir una buena partida con amigos.",
      ],
    },
    en: {
      kicker: "BEHIND THE CURTAIN · 01 / 04",
      title: "Tabletop Games",
      sub: "Strategy, systems & tabletop nights",
      caption: "Fig. 01 — Strategy & tabletop nights",
      tag: "SYSTEMS & PLAY",
      bullets: [
        "Board games & tabletop strategy — where clean rules, tension, and clever mechanics meet.",
        "Direct inspiration for turning this CV into a physical playmat with tactile chips instead of a PDF.",
        "Favorite part: learning new systems quickly and sharing a great table with friends.",
      ],
    },
  },
  {
    id: "music",
    photo: null, // Drop a photo at assets/hobbies/music.jpg and set photo: "assets/hobbies/music.jpg"
    accent: "#ff55dc",
    icon: "🎸",
    es: {
      kicker: "DETRÁS DEL TELÓN · 02 / 04",
      title: "Tocar Música",
      sub: "Instrumentos, riffs y diseño sonoro",
      caption: "Fig. 02 — Ritmo, riffs e improvisación",
      tag: "SONIDO Y RITMO",
      bullets: [
        "Tocar música como espacio creativo fuera del código — ritmo, tono e improvisación.",
        "Desde riffs pesados hasta texturas de sintetizador, el sonido es la mitad de la atmósfera de cualquier proyecto.",
        "Razón por la cual este portafolio esconde un sintetizador DJ en vivo dentro del control remoto.",
      ],
    },
    en: {
      kicker: "BEHIND THE CURTAIN · 02 / 04",
      title: "Playing Music",
      sub: "Instruments, riffs & sound design",
      caption: "Fig. 02 — Rhythm, riffs & late-night jamming",
      tag: "SOUND & RHYTHM",
      bullets: [
        "Playing music as a creative outlet outside code — rhythm, tone, and improvisation.",
        "From heavy riffs to synth textures, sound design is half the atmosphere of anything I build.",
        "Why this portfolio hides a playable Web Audio DJ synthesizer inside the phone remote.",
      ],
    },
  },
  {
    id: "mtg",
    photo: null, // Drop a photo at assets/hobbies/mtg-dimir.jpg and set photo: "assets/hobbies/mtg-dimir.jpg"
    accent: "#5be4fa",
    icon: "💧💀",
    es: {
      kicker: "DETRÁS DEL TELÓN · 03 / 04",
      title: "Magic: The Gathering",
      sub: "Casa Dimir {U/B} · Control e intriga",
      caption: "Fig. 03 — Casa Dimir {U/B} · Estrategia y sinergia",
      tag: "CASA DIMIR {U/B}",
      bullets: [
        "Casa Dimir ({U/B}) de corazón — ventaja de cartas, timing e información oculta.",
        "Armar mazos activa exactamente el mismo músculo que la arquitectura de software: sinergias, trade-offs y casos borde.",
        "Acompañado por la moneda 3D flotante del Sello Dimir en la Galería 3D.",
      ],
    },
    en: {
      kicker: "BEHIND THE CURTAIN · 03 / 04",
      title: "Magic: The Gathering",
      sub: "House Dimir {U/B} · Control & intrigue",
      caption: "Fig. 03 — House Dimir {U/B} · Strategy & synergy",
      tag: "HOUSE DIMIR {U/B}",
      bullets: [
        "House Dimir ({U/B}) at heart — card advantage, timing, and hidden information.",
        "Deckbuilding scratches the exact same itch as software architecture: synergies, trade-offs, and edge cases.",
        "Paired with the floating 3D Dimir mana signet in the 3D Gallery.",
      ],
    },
  },
  {
    id: "horror",
    photo: null, // Drop a photo at assets/hobbies/horror.jpg and set photo: "assets/hobbies/horror.jpg"
    accent: "#e06278",
    icon: "📼",
    es: {
      kicker: "DETRÁS DEL TELÓN · 04 / 04",
      title: "Cine de Terror",
      sub: "Atmósfera, iluminación y suspenso",
      caption: "Fig. 04 — Atmósfera, sombras y cine de terror",
      tag: "ATMÓSFERA Y CINE",
      bullets: [
        "Fanático del cine de terror — especialmente la atmósfera, el ritmo, los efectos prácticos y el diseño sonoro.",
        "El buen terror demuestra cuánta narrativa vive en la iluminación, las sombras y lo que se deja fuera de cuadro.",
        "De ahí el gusto por los monitores CRT oscuros, el grano analógico y las luces de estudio.",
      ],
    },
    en: {
      kicker: "BEHIND THE CURTAIN · 04 / 04",
      title: "Horror Movies",
      sub: "Atmosphere, cinematography & suspense",
      caption: "Fig. 04 — Mood, lighting & horror cinema",
      tag: "ATMOSPHERE & CRAFT",
      bullets: [
        "Big fan of horror cinema — especially atmosphere, pacing, practical effects, and sound design.",
        "Great horror proves how much storytelling lives in lighting, shadows, and what you leave unseen.",
        "Notice the moody CRT scanlines, analog grain, and dark studio framing across this diorama.",
      ],
    },
  },
];

// 5 section chips in the hand — 4 work/demo chips + 1 4th-wall backstage chip
export const CARDS = [
  {
    style: "programming", rank: "01", suit: "ENG", target: "tv",
    es: {
      title: "Programación", sub: "BROADCAST TV // CH 01–05",
      body: "CH 01 · Frust — Cloud & FinOps\nCH 02 · U. de Chile — Datos & BI\nCH 03 · Lab. SPEL — CubeSats\nCH 04 · Portfolio Diorama 3D\nCH 05 · Stack & Arquitectura",
      detail: "Explora en la TV mi experiencia en ingeniería de software, cloud FinOps, ciencia de datos, nanosatélites SUCHAI/PlantSat, este Portfolio Diorama 3D y stack técnico.",
    },
    en: {
      title: "Programming", sub: "BROADCAST TV // CH 01–05",
      body: "CH 01 · Frust — Cloud & FinOps\nCH 02 · U. of Chile — Data & BI\nCH 03 · SPEL Lab — CubeSats\nCH 04 · Portfolio Diorama 3D\nCH 05 · Stack & Architecture",
      detail: "Browse my software engineering, cloud FinOps, data research, SUCHAI/PlantSat nanosatellites, this Portfolio Diorama 3D, and technical skills on the TV.",
    },
  },
  {
    style: "academic", rank: "02", suit: "EDU", target: "book", slot: 0,
    es: {
      title: "Educación", sub: "VOLUMEN // CAP. 01–05",
      body: "Cap. 01 · Perfil y Biografía\nCap. 02 · Grados U. de Chile\nCap. 03 · Tesis ACM ITiCSE 2024\nCap. 04 · Docencia y Cátedra\nCap. 05 · Contacto y Enlaces",
      detail: "Abre el libro para recorrer perfil, formación en la Universidad de Chile, tesis de Magíster, docencia y contacto.",
    },
    en: {
      title: "Education", sub: "VOLUME // CH. 01–05",
      body: "Ch. 01 · Profile & Bio\nCh. 02 · U. of Chile Degrees\nCh. 03 · Thesis ACM ITiCSE 2024\nCh. 04 · Teaching & Mentoring\nCh. 05 · Contact & Links",
      detail: "Open the book to browse my profile, University of Chile degrees, Master's thesis, teaching, and contact details.",
    },
  },
  {
    style: "academic", rank: "03", suit: "CERT", target: "left", slot: 0,
    es: {
      title: "Certificados", sub: "CREDENCIALES VERIFICADAS",
      body: "★ Magíster Cs. Computación\n★ Ing. Civil en Computación\n────────────────────\n★ AWS Solutions Architect\n★ Paper ACM ITiCSE 2024",
      detail: "Recorre los grados de la Universidad de Chile, la certificación AWS Solutions Architect Associate y el paper publicado en ACM ITiCSE 2024.",
    },
    en: {
      title: "Certificates", sub: "VERIFIED CREDENTIALS",
      body: "★ Master's in Computer Science\n★ Computer Science Engineer\n────────────────────\n★ AWS Solutions Architect\n★ ACM ITiCSE 2024 Paper",
      detail: "Browse my University of Chile degrees, AWS Solutions Architect Associate certification, and ACM ITiCSE 2024 publication.",
    },
  },
  {
    style: "creative", rank: "04", suit: "DEMO", target: "right",
    es: {
      title: "Demos", sub: "GALERÍA 3D · SHADERS · CRT",
      body: "▸ Modelos 3D · CubeSats, Dimir\n▸ Shaders · Montañas y Ondas\n▸ Apps CRT · Parsons y >_ CLI",
      detail: "Explora los 6 modelos 3D, las fórmulas del diorama y lanza directamente la demo interactiva de Parsons o la terminal programable CRT.",
    },
    en: {
      title: "Demo", sub: "3D GALLERY · SHADERS · CRT",
      body: "▸ 3D Models · CubeSats, Dimir\n▸ Shaders · Mountains & Waves\n▸ CRT Apps · Parsons & >_ CLI",
      detail: "Explore all 6 procedural 3D models, live diorama math stops, and launch the interactive Parsons Problem or programmable CRT CLI.",
    },
  },
  {
    style: "backstage", rank: "05", suit: "META", target: "backstage",
    es: {
      title: "Detrás del Telón", sub: "4ª PARED // HOBBIES",
      body: "• Juegos de Mesa\n• Tocar Música\n• Magic: The Gathering\n• Cine de Terror",
      detail: "Gira la cámara 180° detrás del escenario para ver el lado personal: juegos de mesa, música, Magic (Casa Dimir) y cine de terror.",
    },
    en: {
      title: "Behind the Curtain", sub: "4TH WALL // HOBBIES",
      body: "• Tabletop Games\n• Playing Music\n• Magic: The Gathering\n• Horror Movies",
      detail: "Flip the camera 180° behind the stage for the person behind the work: tabletop games, playing music, Magic (Dimir), and horror movies.",
    },
  },
];
