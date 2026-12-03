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
  letterSource: string;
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
      { title: "Las Mañanitas", artist: "", youtubeVideoId: "" },
      { title: "No crezcas más", artist: "Tercer Cielo", youtubeVideoId: "" },
      { title: "Gracias a ti", artist: "", youtubeVideoId: "" },
    ],
  },
  assets: {
    models: {
      closed: "",
      halfOpen: "",
      open: "",
      petal: "",
    },
    photos: [],
  },
  letterSource: "carta-beli-final.txt",
};

export default giftData;
