/**
 * Histórias ilustradas do Bíblia Kids.
 * Ilustrações: cartões bíblicos da Providence Lithograph Company (1898–1907), em domínio público,
 * obtidos no Wikimedia Commons (links em `credit.url`). Textos recontados para crianças.
 */

export type Story = {
  id: string;
  title: string;
  image: string;
  /** Texto curto, um parágrafo por "página" da história. */
  pages: string[];
  question: string;
  passage: { book: string; bookTitle: string; chapter: number; label: string };
  credit: { title: string; year: number; url: string };
};

const credit = (title: string, year: number, file: string) => ({
  title,
  year,
  url: `https://commons.wikimedia.org/wiki/File:${file}`,
});

export const STORIES: Story[] = [
  {
    id: "chamado-de-abrao",
    title: "Deus chama Abrão",
    image: "/historias/chamado-de-abrao.jpg",
    pages: [
      "Abrão morava com a sua família em Harã. Um dia, Deus falou com ele: “Sai da tua terra e vai para a terra que eu vou te mostrar.”",
      "Abrão não sabia direito para onde ia, mas confiou em Deus. Juntou a família, os animais e as tendas, e partiu.",
      "Deus prometeu: “Farei de ti uma grande nação, e em ti serão benditas todas as famílias da terra.”",
    ],
    question: "Como você acha que Abrão se sentiu ao sair de casa sem saber o caminho?",
    passage: { book: "genesis", bookTitle: "Gênesis", chapter: 12, label: "Gênesis 12:1-5" },
    credit: credit("Abram Called To Be a Blessing", 1906, "Abram_Called_To_Be_a_Blessing.jpg"),
  },
  {
    id: "escada-de-jaco",
    title: "A escada de Jacó",
    image: "/historias/escada-de-jaco.jpg",
    pages: [
      "Jacó estava viajando sozinho. Quando a noite chegou, ele deitou no chão e usou uma pedra como travesseiro.",
      "Enquanto dormia, sonhou com uma escada que ia da terra até o céu. Anjos de Deus subiam e desciam por ela.",
      "No alto estava o Senhor, que disse: “Eu estou contigo e te guardarei por onde quer que fores.” Jacó acordou e chamou aquele lugar de Betel, que quer dizer casa de Deus.",
    ],
    question: "Onde você sente que Deus está com você?",
    passage: { book: "genesis", bookTitle: "Gênesis", chapter: 28, label: "Gênesis 28:10-19" },
    credit: credit("Jacob at Bethel", 1900, "Jacob_at_Bethel.jpg"),
  },
  {
    id: "jose-vendido",
    title: "José é vendido pelos irmãos",
    image: "/historias/jose-vendido.jpg",
    pages: [
      "José ganhou do pai uma túnica muito bonita. Seus irmãos ficaram com inveja.",
      "Um dia, longe de casa, os irmãos tiraram a túnica de José e o venderam a uns comerciantes que iam para o Egito, por vinte moedas de prata.",
      "José ficou longe da família, mas Deus não o abandonou. Esta história ainda vai ter um final surpreendente!",
    ],
    question: "O que a inveja fez os irmãos de José fazerem?",
    passage: { book: "genesis", bookTitle: "Gênesis", chapter: 37, label: "Gênesis 37:3-28" },
    credit: credit("Joseph Sold by His Brothers", 1907, "Joseph_Sold_by_His_Brothers.jpg"),
  },
  {
    id: "jose-perdoa",
    title: "José perdoa os irmãos",
    image: "/historias/jose-perdoa.jpg",
    pages: [
      "Muitos anos depois, José se tornou governador do Egito. Houve fome em toda a terra, e seus irmãos foram ao Egito comprar comida.",
      "Eles não reconheceram José. Então ele disse: “Eu sou José, o irmão de vocês!” Os irmãos ficaram com medo.",
      "Mas José os abraçou e chorou. Ele disse que Deus tinha transformado o mal em bem para salvar muitas vidas.",
    ],
    question: "Por que é tão importante perdoar?",
    passage: { book: "genesis", bookTitle: "Gênesis", chapter: 45, label: "Gênesis 45:1-15" },
    credit: credit("Joseph Forgives His Brothers", 1907, "Joseph_Forgives_His_Brothers.jpg"),
  },
  {
    id: "menino-moises",
    title: "O bebê no cesto",
    image: "/historias/menino-moises.jpg",
    pages: [
      "O rei do Egito mandou fazer mal aos meninos hebreus. Uma mãe corajosa escondeu o seu bebê por três meses.",
      "Quando não deu mais para esconder, ela fez um cesto, colocou o bebê dentro e o deixou entre os juncos do rio. A irmã dele ficou olhando de longe.",
      "A filha do faraó encontrou o cesto e teve compaixão do bebê. Ela o chamou de Moisés, porque o tirou das águas.",
    ],
    question: "Como Deus cuidou do bebê Moisés?",
    passage: { book: "exodus", bookTitle: "Êxodo", chapter: 2, label: "Êxodo 2:1-10" },
    credit: credit("The Childhood of Moses", 1900, "The_Childhood_of_Moses.jpg"),
  },
  {
    id: "sarca-ardente",
    title: "A sarça que não se queimava",
    image: "/historias/sarca-ardente.jpg",
    pages: [
      "Moisés cuidava das ovelhas no deserto. De repente, viu um arbusto pegando fogo, mas que não se queimava!",
      "Deus chamou: “Moisés, Moisés!” E ele respondeu: “Eis-me aqui.”",
      "Deus disse que tinha visto o sofrimento do seu povo no Egito e que enviaria Moisés para libertá-lo.",
    ],
    question: "O que Moisés respondeu quando Deus o chamou?",
    passage: { book: "exodus", bookTitle: "Êxodo", chapter: 3, label: "Êxodo 3:1-10" },
    credit: credit("The Call of Moses", 1900, "The_Call_of_Moses.jpg"),
  },
  {
    id: "travessia-do-mar",
    title: "O caminho no meio do mar",
    image: "/historias/travessia-do-mar.jpg",
    pages: [
      "O povo de Israel saiu do Egito, mas o exército do faraó foi atrás. Na frente deles estava o mar!",
      "Moisés estendeu a mão sobre o mar, e Deus mandou um vento forte a noite toda. As águas se abriram e apareceu um caminho seco.",
      "O povo atravessou a pé, com as águas como muros dos dois lados. Do outro lado, todos louvaram a Deus.",
    ],
    question: "O que você diria a Deus depois de ver uma coisa dessas?",
    passage: { book: "exodus", bookTitle: "Êxodo", chapter: 14, label: "Êxodo 14:21-31" },
    credit: credit("Israel's Escape from Egypt", 1907, "Israel%27s_Escape_from_Egypt.jpg"),
  },
  {
    id: "muros-de-jerico",
    title: "Os muros de Jericó",
    image: "/historias/muros-de-jerico.jpg",
    pages: [
      "Jericó era uma cidade com muros altos e fortes. Deus deu a Josué um plano diferente.",
      "Durante seis dias, o povo andou ao redor da cidade, uma vez por dia, com os sacerdotes tocando trombetas.",
      "No sétimo dia, deram sete voltas. Quando as trombetas tocaram, o povo gritou bem alto, e os muros caíram!",
    ],
    question: "Por que você acha que Deus pediu que o povo obedecesse mesmo sem entender o plano?",
    passage: { book: "joshua", bookTitle: "Josué", chapter: 6, label: "Josué 6:1-20" },
    credit: credit("The Fall of Jericho", 1901, "The_Fall_of_Jericho.jpg"),
  },
  {
    id: "gideao-e-os-300",
    title: "Gideão e os trezentos",
    image: "/historias/gideao-e-os-300.jpg",
    pages: [
      "Gideão tinha um exército grande, mas Deus disse: “É gente demais.” No fim, ficaram só trezentos homens.",
      "À noite, cada um levou uma trombeta e um cântaro com uma tocha escondida dentro.",
      "Ao sinal, quebraram os cântaros, levantaram as tochas e tocaram as trombetas. Os inimigos fugiram, e todos souberam que a vitória veio de Deus.",
    ],
    question: "Por que Deus quis vencer com poucas pessoas?",
    passage: { book: "judges", bookTitle: "Juízes", chapter: 7, label: "Juízes 7:1-22" },
    credit: credit("Gideon and His Three Hundred", 1907, "Gideon_and_His_Three_Hundred_(Bible_Card).jpg"),
  },
  {
    id: "escolha-de-rute",
    title: "A escolha de Rute",
    image: "/historias/escolha-de-rute.jpg",
    pages: [
      "Noemi tinha perdido o marido e os filhos. Ela decidiu voltar para a sua terra, Belém.",
      "Sua nora Rute podia ficar em Moabe, mas preferiu ir junto. Ela disse: “Aonde fores, irei; o teu povo é o meu povo, e o teu Deus é o meu Deus.”",
      "Em Belém, Deus abençoou Rute. Ela se casou com Boaz e foi bisavó do rei Davi.",
    ],
    question: "Quem é alguém de quem você quer cuidar, como Rute cuidou de Noemi?",
    passage: { book: "ruth", bookTitle: "Rute", chapter: 1, label: "Rute 1:1-18" },
    credit: credit("Ruth's Wise Choice", 1907, "Ruth%27s_Wise_Choice_(Bible_Card).jpg"),
  },
  {
    id: "menino-samuel",
    title: "O menino Samuel",
    image: "/historias/menino-samuel.jpg",
    pages: [
      "Samuel era um menino que ajudava o sacerdote Eli no templo.",
      "Uma noite, ouviu alguém chamar: “Samuel!” Ele correu até Eli, mas não era Eli. Isso aconteceu três vezes.",
      "Eli entendeu que era Deus chamando. Na vez seguinte, Samuel respondeu: “Fala, que o teu servo está ouvindo.”",
    ],
    question: "Como você pode ouvir a voz de Deus hoje?",
    passage: { book: "1-samuel", bookTitle: "1 Samuel", chapter: 3, label: "1 Samuel 3:1-10" },
    credit: credit("The Boy Samuel", 1907, "The_Boy_Samuel.jpg"),
  },
  {
    id: "elias-e-o-anjo",
    title: "Elias e o anjo",
    image: "/historias/elias-e-o-anjo.jpg",
    pages: [
      "O profeta Elias estava muito cansado e triste. Ele fugiu para o deserto e deitou debaixo de uma árvore.",
      "Um anjo tocou nele e disse: “Levanta e come.” Ao lado dele havia um pão quentinho e uma jarra de água.",
      "Elias comeu, bebeu e descansou. Com essa força, caminhou quarenta dias até o monte de Deus.",
    ],
    question: "O que te ajuda a ficar bem quando você está cansado ou triste?",
    passage: { book: "1-kings", bookTitle: "1 Reis", chapter: 19, label: "1 Reis 19:3-8" },
    credit: credit("Elijah and the Angel", 1898, "Elijah_and_the_Angel.jpg"),
  },
];
