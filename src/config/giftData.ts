export type PetalPhrase = {
  petal: number;
  phrase: number;
  text: string;
};

export type MusicTrack = {
  title: string;
  artist: string;
  youtubeVideoId: string;
};

export type GiftData = {
  recipient: string;
  sender: string;
  eventDate: string;
  cartaTitulo: string;
  intro: {
    prompt: string;
    opening: string;
  };
  phrases: PetalPhrase[];
  music: {
    tracks: MusicTrack[];
    playLabel: string;
    pauseLabel: string;
    muteLabel: string;
    unmuteLabel: string;
  };
  assets: {
    models: {
      closed: string;
      halfOpen: string;
      open: string;
      petal: string;
    };
    photos: string[];
  };
  letter: {
    paragraphs: string[];
    signoff: string;
    signature: string;
  };
};

export const giftData: GiftData = {
  recipient: "Beli",
  sender: "Mamá",
  eventDate: "2026-12-04",
  cartaTitulo: "Carta Beli",
  intro: {
    prompt: "Arranca los pétalos",
    opening:
      "Feliz cumpleaños hija, te quiero mucho, y sé que no es mucho, pero te regalo esta flor con las cualidades que más me gustan de ti.",
  },
  phrases: [
    {
      petal: 1,
      phrase: 1,
      text: "Hija, cada año que cumples me recuerdas lo rápido que pasa el tiempo y lo hermoso que es verte crecer.",
    },
    {
      petal: 2,
      phrase: 6,
      text: "Nunca olvides que siempre voy a estar para ti, en lo bueno y en lo difícil.",
    },
    {
      petal: 3,
      phrase: 5,
      text: "Me siento bendecida de ser tu mamá.",
    },
    {
      petal: 4,
      phrase: 2,
      text: "Desde que llegaste, mi vida tiene más luz, más color y más sentido, y verte crecer ha sido el regalo más grande que Dios me dio.",
    },
    {
      petal: 5,
      phrase: 4,
      text: "Nunca dudes de lo mucho que vales, hija, eres capaz de todo lo que te propongas.",
    },
    {
      petal: 6,
      phrase: 3,
      text: "Eres una mujer valiente, con un corazón enorme, y aunque la vida te ponga pruebas, tú siempre encuentras la manera de salir adelante con amor.",
    },
  ],
  music: {
    tracks: [
      { title: "Las Mañanitas", artist: "Canción de cumpleaños", youtubeVideoId: "" },
      { title: "No crezcas más", artist: "Tercer Cielo", youtubeVideoId: "" },
      { title: "Gracias a ti", artist: "", youtubeVideoId: "" },
    ],
    playLabel: "Reproducir música",
    pauseLabel: "Pausar música",
    muteLabel: "Silenciar música",
    unmuteLabel: "Activar sonido",
  },
  assets: {
    models: {
      closed: "/models/flower-closed.glb",
      halfOpen: "/models/flower-half.glb",
      open: "/models/flower-open.glb",
      petal: "/models/petal.glb",
    },
    photos: [
      "/photos/photo-1.jpg",
      "/photos/photo-2.jpg",
      "/photos/photo-3.jpg",
      "/photos/photo-4.jpg",
      "/photos/photo-5.jpg",
      "/photos/photo-6.jpg",
    ],
  },
  letter: {
    paragraphs: [
      "Mi querida hija,",
      "Hoy, en el día de tu cumpleaños, me detengo un momento a mirar atrás y a agradecerle a la vida por el regalo más hermoso que me ha dado: tú.",
      "Desde el momento en que llegaste, llenaste mis días de una luz y una alegría que no conocía. Verte crecer, descubrir el mundo con esa mirada única, tropezarte, levantarte y convertirte en la gran persona que eres hoy, ha sido el mayor orgullo de mi vida.",
      "Quiero que sepas que, sin importar cuántos años cumplas o los caminos que decidas tomar, siempre estaré aquí. Seré tu refugio cuando lo necesites, tu porrista más fiel en tus triunfos y la primera en abrazarte si el camino se pone difícil.",
      "Te deseo un año lleno de sueños cumplidos, de risas sinceras, de valentía para alcanzar lo que deseas y de mucha paz en tu corazón. Que nunca se apague esa chispa tan hermosa que te hace ser tú misma.",
      "¡Feliz cumpleaños, amor de mi vida! Te amo con todo mi corazón.",
    ],
    signoff: "Con todo mi amor,",
    signature: "Tu mamá",
  },
};

export default giftData;
