// CV content. Each entry becomes one card in the hand.
//   style:  academic | creative | programming  (the look of the card)
//   target: tv | left | right                   (where the camera goes; default depends on style)
//   slot:   which item the left stand or right gallery shows (0 = first)
//   body:   short text printed on the card. detail: longer text shown on the TV (\n starts a new line).

// Shown on the TV when no card is played.
export const PROFILE = {
  name: "Felipe Sanhueza Celis",
  tagline: ["Ingeniero Civil en Computación", "Magíster en Ciencias de la Computación"],
};

export const CARDS = [
  { style: "creative", target: "tv", rank: "A", suit: "♠", title: "Perfil", sub: "Quién soy",
    body: "Comunicación efectiva en trabajo colaborativo. Docencia clara y didáctica. Autogestión y autonomía.",
    detail: "Poseo habilidades de comunicación efectiva en trabajos colaborativos. Mi experiencia en docencia me ha enseñado a transmitir ideas de manera clara, precisa y didáctica, y mi trayectoria académica ha fortalecido mi capacidad de autogestión y autonomía." },

  { style: "programming", rank: "K", suit: "♥", title: "Frust", sub: "Ing. de Software · 2025–hoy",
    body: "Cloud Optimization Copilot. Software para infraestructura en la nube y optimización de gastos de clientes.",
    detail: "Cloud Optimization Copilot (feb 2025 – hoy)\n• Desarrollar software para infraestructuras en la nube\n• Investigar e implementar el estado del arte en tecnología de la nube\n• Asesorar a clientes para optimizar sus gastos en infraestructura en la nube" },

  { style: "academic", target: "tv", rank: "Q", suit: "♣", title: "Tesis Magíster", sub: "FIDOP 2023-41 · 2022–2024",
    body: "Problemas de Parsons como andamiaje en un curso introductorio de programación.",
    detail: "Desarrollo de metodologías alternativas para novatos en programación (Proyecto FIDOP 2023-41_FCFM)\n• Problemas de Parsons como andamiaje en un curso introductorio de programación\n• Estudio de caso múltiple en tres semestres: aspectos cognitivos y no cognitivos\n• Coordinación de equipos en cuatro cursos simultáneos" },

  { style: "programming", rank: "J", suit: "♦", title: "Laboratorio SPEL", sub: "Practicante · 2018–2019",
    body: "Panel de control para nanosatélites y testing del software del satélite SUCHAI.",
    detail: "Practicante, desarrollo del nanosatélite SUCHAI (dic 2018 – ene 2019)\n• Creación y documentación de un panel de control para nanosatélites\n• Estandarización de datos con expresiones regulares\n• Testing del software del satélite con pruebas físicas" },

  { style: "academic", target: "tv", rank: "10", suit: "♣", title: "Docencia", sub: "Universidad de Chile",
    body: "Educación Continua (DCC) y profesor de cátedra de Introducción a la Programación en la EDV.",
    detail: "• Docente de Educación Continua FCFM Uchile, Programa de Educación Continua (DCC): marzo 2025 – presente\n• Profesor de Cátedra, Introducción a la Programación, Escuela de Verano (EDV): verano 2023, verano 2024, invierno 2024, verano 2025, invierno 2025" },

  { style: "programming", rank: "9", suit: "♦", title: "Habilidades", sub: "Stack técnico",
    body: "Python · TypeScript · JavaScript · FastAPI · React · PostgreSQL · AWS · Docker · Git",
    detail: "Lenguajes: C, C#, Java, JavaScript, PostgreSQL, Python, R, TypeScript\nFrameworks: AWS, Bootstrap, Django, Django REST, FastAPI, Pandas, React, SciKit-Learn, TensorFlow, Vue\nHerramientas: Docker, Git, GitHub, GitLab, Canva, Figma, Miro, PowerBI, Tableau\nSistemas: Ubuntu, Windows, macOS\nIdiomas: Español (lengua materna), Inglés (avanzado)" },

  { style: "academic", target: "left", slot: 0, rank: "8", suit: "♣", title: "AWS SAA", sub: "Solutions Architect Assoc.",
    body: "Certificación AWS. Emitida el 27 de junio de 2025, expira el 27 de junio de 2028." },

  { style: "academic", target: "left", slot: 1, rank: "7", suit: "♣", title: "ITiCSE 2024", sub: "Publicación · 3 jul 2024",
    body: "Publicación en ITiCSE 2024, ACM Digital Library." },

  { style: "academic", target: "left", slot: 2, rank: "6", suit: "♣", title: "Educación", sub: "Universidad de Chile",
    body: "Magíster en Ciencias, Mención Computación (2022–2024). Ingeniería Civil en Computación (2015–2021)." },

  { style: "creative", target: "right", rank: "5", suit: "♦", title: "Galería 3D", sub: "Creaciones 3D",
    body: "Mis piezas 3D. Próximamente." },

  { style: "programming", target: "tv", rank: "4", suit: "♠", title: "Contacto", sub: "Hablemos",
    body: "fesanhue@dcc.uchile.cl · github.com/sanhuezafce · linkedin.com/in/sanhuezafce",
    detail: "Email: fesanhue@dcc.uchile.cl\nTel: +56 9 56705786\nGitHub: sanhuezafce\nLinkedIn: sanhuezafce\nReferencias: Francisco J. Gutiérrez (U. de Chile, DCC) frgutier@dcc.uchile.cl · Andrea Vasquez Guerra (UTFSM) afvasque@inf.utfsm.cl" },
];
