import placesJson from "@/data/places.json";

/** Lugar com coordenadas do OpenBible.info (CC BY 4.0). Gerado por scripts/build-places.mjs. */
export type Place = {
  id: string;
  name: string;
  lat: number;
  lon: number;
  /** false = a localização é debatida; o mapa mostra como aproximada. */
  confident: boolean;
  mentions: number;
  sourceUrl: string;
};

export const PLACES: Place[] = placesJson;
export const PLACES_BY_ID = new Map(PLACES.map((p) => [p.id, p]));

export type Stop = {
  place: string;
  /** O que aconteceu ali, em uma frase. */
  note: string;
  book: string;
  bookTitle: string;
  chapter: number;
  verse: number;
};

export type Journey = {
  id: string;
  title: string;
  summary: string;
  era: string;
  color: string;
  stops: Stop[];
};

const s = (place: string, note: string, book: string, bookTitle: string, chapter: number, verse: number): Stop => ({
  place,
  note,
  book,
  bookTitle,
  chapter,
  verse,
});

export const JOURNEYS: Journey[] = [
  {
    id: "abraao",
    title: "A jornada de Abraão",
    summary: "De Ur dos caldeus até a terra prometida.",
    era: "patriarcas",
    color: "#b45309",
    stops: [
      s("ur", "Terá sai de Ur com Abrão, Sarai e Ló.", "genesis", "Gênesis", 11, 31),
      s("hara", "A família se estabelece em Harã.", "genesis", "Gênesis", 11, 31),
      s("siquem", "Abrão chega a Canaã, no carvalho de Moré.", "genesis", "Gênesis", 12, 6),
      s("betel", "Abrão arma a tenda entre Betel e Ai e invoca o Senhor.", "genesis", "Gênesis", 12, 8),
      s("hebrom", "Abrão habita junto aos carvalhos de Manre, em Hebrom.", "genesis", "Gênesis", 13, 18),
      s("berseba", "Abraão faz aliança com Abimeleque em Berseba.", "genesis", "Gênesis", 21, 31),
    ],
  },
  {
    id: "exodo",
    title: "O êxodo",
    summary: "Do Egito, pelo deserto, até a entrada em Canaã. Vários pontos têm localização debatida.",
    era: "exodo",
    color: "#0f766e",
    stops: [
      s("ramesses", "Os israelitas partem de Ramessés.", "exodus", "Êxodo", 12, 37),
      s("sucote", "Primeira parada, em Sucote.", "exodus", "Êxodo", 12, 37),
      s("mara", "Águas amargas que se tornam doces.", "exodus", "Êxodo", 15, 23),
      s("elim", "Doze fontes e setenta palmeiras.", "exodus", "Êxodo", 15, 27),
      s("sinai", "O povo acampa diante do monte Sinai.", "exodus", "Êxodo", 19, 2),
      s("cades", "O povo fica em Cades, no deserto de Zim.", "numbers", "Números", 20, 1),
      s("nebo", "Moisés vê a terra prometida do monte Nebo.", "deuteronomy", "Deuteronômio", 34, 1),
      s("gilgal", "Depois de atravessar o Jordão, o povo acampa em Gilgal.", "joshua", "Josué", 4, 19),
      s("jerico", "Os muros de Jericó caem.", "joshua", "Josué", 6, 20),
    ],
  },
  {
    id: "jesus",
    title: "A vida de Jesus",
    summary: "Do nascimento em Belém à ressurreição.",
    era: "jesus",
    color: "#7c3aed",
    stops: [
      s("belem", "Jesus nasce em Belém da Judeia.", "matthew", "Mateus", 2, 1),
      s("egito", "A família foge para o Egito.", "matthew", "Mateus", 2, 14),
      s("nazare", "Jesus cresce em Nazaré.", "matthew", "Mateus", 2, 23),
      s("jordao", "Jesus é batizado por João no Jordão.", "matthew", "Mateus", 3, 13),
      s("cana", "O primeiro sinal: água em vinho.", "john", "João", 2, 1),
      s("cafarnaum", "Jesus passa a morar em Cafarnaum.", "matthew", "Mateus", 4, 13),
      s("mar-galileia", "Jesus chama os primeiros discípulos junto ao mar.", "matthew", "Mateus", 4, 18),
      s("betania", "Jesus ressuscita Lázaro.", "john", "João", 11, 43),
      s("jerusalem", "Entrada triunfal em Jerusalém.", "matthew", "Mateus", 21, 10),
      s("getsemani", "Jesus ora no Getsêmani.", "matthew", "Mateus", 26, 36),
      s("emaus", "Jesus ressuscitado aparece a dois discípulos.", "luke", "Lucas", 24, 13),
    ],
  },
  {
    id: "paulo-1",
    title: "1ª viagem de Paulo",
    summary: "Com Barnabé, por Chipre e pela Galácia.",
    era: "igreja",
    color: "#dc2626",
    stops: [
      s("antioquia", "Paulo e Barnabé são separados para a obra.", "acts", "Atos", 13, 2),
      s("selevcia", "Descem a Selêucia e navegam para Chipre.", "acts", "Atos", 13, 4),
      s("salamina", "Pregam nas sinagogas de Salamina.", "acts", "Atos", 13, 5),
      s("pafos", "O procônsul Sérgio Paulo crê.", "acts", "Atos", 13, 12),
      s("perge", "João Marcos volta para Jerusalém.", "acts", "Atos", 13, 13),
      s("antioquia-pisidia", "Paulo prega na sinagoga.", "acts", "Atos", 13, 14),
      s("iconio", "Muitos judeus e gregos creem.", "acts", "Atos", 14, 1),
      s("listra", "Um homem que nunca tinha andado é curado.", "acts", "Atos", 14, 8),
      s("derbe", "Anunciam o evangelho e fazem muitos discípulos.", "acts", "Atos", 14, 21),
      s("atalia", "Descem a Atália.", "acts", "Atos", 14, 25),
      s("antioquia", "Voltam e contam o que Deus fez.", "acts", "Atos", 14, 27),
    ],
  },
  {
    id: "paulo-2",
    title: "2ª viagem de Paulo",
    summary: "Com Silas, até a Macedônia e a Acaia.",
    era: "igreja",
    color: "#2563eb",
    stops: [
      s("antioquia", "Paulo escolhe Silas e parte.", "acts", "Atos", 15, 40),
      s("derbe", "Chega a Derbe.", "acts", "Atos", 16, 1),
      s("listra", "Timóteo se junta à viagem.", "acts", "Atos", 16, 1),
      s("troade", "A visão do homem macedônio.", "acts", "Atos", 16, 9),
      s("neapolis", "Desembarcam em Neápolis.", "acts", "Atos", 16, 11),
      s("filipos", "Lídia crê; Paulo e Silas cantam na prisão.", "acts", "Atos", 16, 25),
      s("tessalonica", "Paulo discute nas Escrituras por três sábados.", "acts", "Atos", 17, 2),
      s("bereia", "Os bereanos examinam as Escrituras todos os dias.", "acts", "Atos", 17, 11),
      s("atenas", "Paulo fala no Areópago.", "acts", "Atos", 17, 22),
      s("corinto", "Paulo fica um ano e meio ensinando.", "acts", "Atos", 18, 11),
      s("efeso", "Uma breve passagem por Éfeso.", "acts", "Atos", 18, 19),
      s("cesareia", "Desembarca em Cesareia.", "acts", "Atos", 18, 22),
      s("antioquia", "Volta a Antioquia.", "acts", "Atos", 18, 22),
    ],
  },
  {
    id: "paulo-3",
    title: "3ª viagem de Paulo",
    summary: "Éfeso, Macedônia e a volta para Jerusalém.",
    era: "igreja",
    color: "#16a34a",
    stops: [
      s("antioquia", "Paulo parte de novo.", "acts", "Atos", 18, 23),
      s("efeso", "Fica dois anos em Éfeso.", "acts", "Atos", 19, 10),
      s("troade", "Êutico cai da janela e é levantado.", "acts", "Atos", 20, 9),
      s("assos", "Paulo vai a pé até Assôs.", "acts", "Atos", 20, 13),
      s("mileto", "Despedida dos presbíteros de Éfeso.", "acts", "Atos", 20, 17),
      s("tiro", "Os discípulos de Tiro pedem que ele não suba a Jerusalém.", "acts", "Atos", 21, 4),
      s("ptolemaida", "Um dia com os irmãos.", "acts", "Atos", 21, 7),
      s("cesareia", "Na casa de Filipe, o evangelista.", "acts", "Atos", 21, 8),
      s("jerusalem", "Os irmãos recebem Paulo com alegria.", "acts", "Atos", 21, 17),
    ],
  },
  {
    id: "paulo-roma",
    title: "Viagem de Paulo a Roma",
    summary: "Preso, Paulo enfrenta uma tempestade e um naufrágio.",
    era: "igreja",
    color: "#9333ea",
    stops: [
      s("cesareia", "Paulo é entregue para navegar à Itália.", "acts", "Atos", 27, 1),
      s("sidom", "Júlio deixa Paulo visitar os amigos.", "acts", "Atos", 27, 3),
      s("mirra", "Chegam a Mirra, na Lícia.", "acts", "Atos", 27, 5),
      s("bons-portos", "Paulo avisa que a viagem será perigosa.", "acts", "Atos", 27, 10),
      s("malta", "Depois do naufrágio, chegam a Malta.", "acts", "Atos", 28, 1),
      s("siracusa", "Três dias em Siracusa.", "acts", "Atos", 28, 12),
      s("regio", "Chegam a Régio.", "acts", "Atos", 28, 13),
      s("puteoli", "Encontram irmãos em Putéoli.", "acts", "Atos", 28, 14),
      s("roma", "Paulo mora dois anos em Roma, pregando.", "acts", "Atos", 28, 30),
    ],
  },
];

export type Era = {
  id: string;
  title: string;
  /** Datas aproximadas; há mais de uma cronologia aceita para vários períodos. */
  period: string;
  description: string;
  places: string[];
};

export const ERAS: Era[] = [
  {
    id: "patriarcas",
    title: "Patriarcas",
    period: "c. 2000–1800 a.C.",
    description: "Abraão, Isaque, Jacó e José.",
    places: ["ur", "hara", "siquem", "betel", "hebrom", "berseba", "egito"],
  },
  {
    id: "exodo",
    title: "Êxodo e deserto",
    period: "c. 1450 ou c. 1250 a.C.",
    description: "Moisés tira o povo do Egito; 40 anos no deserto.",
    places: ["ramesses", "sucote", "mara", "elim", "sinai", "cades", "nebo"],
  },
  {
    id: "conquista",
    title: "Conquista e juízes",
    period: "c. 1400–1050 a.C.",
    description: "Josué entra em Canaã; os juízes governam Israel.",
    places: ["gilgal", "jerico", "silo", "siquem"],
  },
  {
    id: "reino",
    title: "Reino unido e dividido",
    period: "c. 1050–586 a.C.",
    description: "Saul, Davi e Salomão; depois, Israel e Judá.",
    places: ["jerusalem", "belem", "samaria", "carmelo", "tiro", "damasco", "ninive"],
  },
  {
    id: "exilio",
    title: "Exílio e retorno",
    period: "586–c. 430 a.C.",
    description: "Babilônia, Pérsia e a reconstrução de Jerusalém.",
    places: ["babilonia", "susa", "jerusalem"],
  },
  {
    id: "jesus",
    title: "Vida de Jesus",
    period: "c. 4 a.C.–c. 30 d.C.",
    description: "Nascimento, ministério na Galileia, morte e ressurreição.",
    places: ["belem", "nazare", "cana", "cafarnaum", "mar-galileia", "betsaida", "jerusalem"],
  },
  {
    id: "igreja",
    title: "Igreja primitiva",
    period: "c. 30–95 d.C.",
    description: "Pentecostes, as viagens de Paulo e o Apocalipse em Patmos.",
    places: ["jerusalem", "jope", "antioquia", "tarso", "efeso", "corinto", "roma", "patmos"],
  },
];
