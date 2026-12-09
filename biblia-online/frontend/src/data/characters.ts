/**
 * Personagens do jogo "Personagem misterioso".
 * As dicas vão da mais difícil para a mais fácil, e cada uma cita o versículo de onde vem.
 * A numeração segue a tradição Almeida; em algumas versões o versículo pode estar deslocado
 * (ex.: Jonas 1:17 é Jonas 2:1 em traduções que seguem o texto hebraico).
 * Conteúdo para revisão: veja o PR "Personagem misterioso".
 */

export type Clue = {
  text: string;
  /** Slug do livro na API (mesmos slugs do importador). */
  book: string;
  bookTitle: string;
  chapter: number;
  verse: number;
};

export type BibleCharacter = {
  id: string;
  name: string;
  /** Outras formas aceitas no palpite (sem acento e em minúsculas também são aceitas automaticamente). */
  aliases: string[];
  testament: "AT" | "NT";
  clues: [Clue, Clue, Clue, Clue];
};

const c = (text: string, book: string, bookTitle: string, chapter: number, verse: number): Clue => ({ text, book, bookTitle, chapter, verse });

export const CHARACTERS: BibleCharacter[] = [
  {
    id: "adao",
    name: "Adão",
    aliases: [],
    testament: "AT",
    clues: [
      c("Dei nome a todos os animais.", "genesis", "Gênesis", 2, 20),
      c("Fui formado do pó da terra.", "genesis", "Gênesis", 2, 7),
      c("Comi do fruto proibido que me foi oferecido.", "genesis", "Gênesis", 3, 6),
      c("Fui o primeiro homem, e minha esposa se chamava Eva.", "genesis", "Gênesis", 3, 20),
    ],
  },
  {
    id: "noe",
    name: "Noé",
    aliases: [],
    testament: "AT",
    clues: [
      c("Fui chamado de homem justo em minha geração.", "genesis", "Gênesis", 6, 9),
      c("Construí algo enorme seguindo as medidas que Deus me deu.", "genesis", "Gênesis", 6, 14),
      c("Soltei uma pomba para ver se as águas tinham baixado.", "genesis", "Gênesis", 8, 8),
      c("Depois do dilúvio, vi o arco-íris como sinal da aliança.", "genesis", "Gênesis", 9, 13),
    ],
  },
  {
    id: "abraao",
    name: "Abraão",
    aliases: ["Abrão"],
    testament: "AT",
    clues: [
      c("Deus me mandou sair da minha terra e da casa do meu pai.", "genesis", "Gênesis", 12, 1),
      c("Minha esposa riu quando ouviu que teria um filho na velhice.", "genesis", "Gênesis", 18, 12),
      c("Fui chamado a oferecer meu filho num monte da terra de Moriá.", "genesis", "Gênesis", 22, 2),
      c("Meu nome antes era Abrão.", "genesis", "Gênesis", 17, 5),
    ],
  },
  {
    id: "jaco",
    name: "Jacó",
    aliases: ["Israel"],
    testament: "AT",
    clues: [
      c("Sonhei com uma escada que chegava ao céu.", "genesis", "Gênesis", 28, 12),
      c("Comprei o direito de primogenitura do meu irmão com um ensopado.", "genesis", "Gênesis", 25, 33),
      c("Nasci segurando o calcanhar do meu irmão gêmeo.", "genesis", "Gênesis", 25, 26),
      c("Lutei com Deus, e meu nome passou a ser Israel.", "genesis", "Gênesis", 32, 28),
    ],
  },
  {
    id: "jose-do-egito",
    name: "José do Egito",
    aliases: ["José", "José filho de Jacó"],
    testament: "AT",
    clues: [
      c("Sonhei que os feixes dos meus irmãos se curvavam diante do meu.", "genesis", "Gênesis", 37, 7),
      c("Meu pai me deu uma túnica especial, e meus irmãos tiveram inveja.", "genesis", "Gênesis", 37, 3),
      c("Meus irmãos me venderam por vinte moedas de prata.", "genesis", "Gênesis", 37, 28),
      c("Interpretei os sonhos do faraó e fui posto como governador do Egito.", "genesis", "Gênesis", 41, 41),
    ],
  },
  {
    id: "moises",
    name: "Moisés",
    aliases: [],
    testament: "AT",
    clues: [
      c("Quando bebê, fui colocado num cesto no meio dos juncos do rio.", "exodus", "Êxodo", 2, 3),
      c("Vi uma sarça que pegava fogo e não se consumia.", "exodus", "Êxodo", 3, 2),
      c("Estendi a mão sobre o mar, e as águas se dividiram.", "exodus", "Êxodo", 14, 21),
      c("Recebi as tábuas da lei, escritas pelo dedo de Deus, no monte Sinai.", "exodus", "Êxodo", 31, 18),
    ],
  },
  {
    id: "josue",
    name: "Josué",
    aliases: [],
    testament: "AT",
    clues: [
      c("Fui um dos espias que voltaram dizendo que a terra era muito boa.", "numbers", "Números", 14, 7),
      c("Depois da morte de Moisés, Deus me mandou liderar o povo.", "joshua", "Josué", 1, 2),
      c("O povo atravessou o Jordão em terra seca sob a minha liderança.", "joshua", "Josué", 3, 17),
      c("Marchamos ao redor de Jericó, e os muros caíram.", "joshua", "Josué", 6, 20),
    ],
  },
  {
    id: "debora",
    name: "Débora",
    aliases: [],
    testament: "AT",
    clues: [
      c("Eu atendia o povo debaixo de uma palmeira, entre Ramá e Betel.", "judges", "Juízes", 4, 5),
      c("Fui profetisa e juíza de Israel.", "judges", "Juízes", 4, 4),
      c("Chamei Baraque para lutar contra o exército de Sísera.", "judges", "Juízes", 4, 6),
      c("Depois da vitória, cantei um cântico com Baraque.", "judges", "Juízes", 5, 1),
    ],
  },
  {
    id: "gideao",
    name: "Gideão",
    aliases: [],
    testament: "AT",
    clues: [
      c("Um anjo me chamou de homem valente enquanto eu trabalhava escondido.", "judges", "Juízes", 6, 12),
      c("Pedi um sinal usando uma porção de lã.", "judges", "Juízes", 6, 37),
      c("Deus reduziu meu exército a trezentos homens.", "judges", "Juízes", 7, 7),
      c("Vencemos os midianitas com trombetas, cântaros e tochas.", "judges", "Juízes", 7, 20),
    ],
  },
  {
    id: "sansao",
    name: "Sansão",
    aliases: [],
    testament: "AT",
    clues: [
      c("Fui consagrado a Deus como nazireu desde o ventre da minha mãe.", "judges", "Juízes", 13, 5),
      c("Despedacei um leão com as próprias mãos.", "judges", "Juízes", 14, 6),
      c("Contei que nunca tinha passado navalha na minha cabeça.", "judges", "Juízes", 16, 17),
      c("Dalila mandou cortar meu cabelo enquanto eu dormia.", "judges", "Juízes", 16, 19),
    ],
  },
  {
    id: "rute",
    name: "Rute",
    aliases: [],
    testament: "AT",
    clues: [
      c("Eu era estrangeira, da terra de Moabe.", "ruth", "Rute", 1, 4),
      c("Recolhi espigas atrás dos ceifeiros num campo.", "ruth", "Rute", 2, 3),
      c("Disse à minha sogra: o teu povo é o meu povo, e o teu Deus é o meu Deus.", "ruth", "Rute", 1, 16),
      c("Casei com Boaz e fui antepassada do rei Davi.", "ruth", "Rute", 4, 13),
    ],
  },
  {
    id: "samuel",
    name: "Samuel",
    aliases: [],
    testament: "AT",
    clues: [
      c("Julguei Israel todos os dias da minha vida.", "1-samuel", "1 Samuel", 7, 15),
      c("Ungi o primeiro rei de Israel.", "1-samuel", "1 Samuel", 10, 1),
      c("Ainda menino, respondi: Fala, porque o teu servo ouve.", "1-samuel", "1 Samuel", 3, 10),
      c("Minha mãe, Ana, orou muito pedindo um filho.", "1-samuel", "1 Samuel", 1, 20),
    ],
  },
  {
    id: "davi",
    name: "Davi",
    aliases: ["Rei Davi"],
    testament: "AT",
    clues: [
      c("Eu era o filho mais novo e cuidava das ovelhas.", "1-samuel", "1 Samuel", 16, 11),
      c("Fui ungido por Samuel em Belém, diante dos meus irmãos.", "1-samuel", "1 Samuel", 16, 13),
      c("Escrevi: O Senhor é o meu pastor, nada me faltará.", "psalms", "Salmos", 23, 1),
      c("Venci um gigante filisteu com uma funda e uma pedra.", "1-samuel", "1 Samuel", 17, 49),
    ],
  },
  {
    id: "salomao",
    name: "Salomão",
    aliases: ["Rei Salomão"],
    testament: "AT",
    clues: [
      c("Construí o templo do Senhor em Jerusalém.", "1-kings", "1 Reis", 6, 14),
      c("Resolvi o caso de duas mulheres que disputavam o mesmo bebê.", "1-kings", "1 Reis", 3, 16),
      c("Pedi a Deus um coração entendido em vez de riquezas.", "1-kings", "1 Reis", 3, 9),
      c("Fui filho de Davi e Bate-Seba.", "2-samuel", "2 Samuel", 12, 24),
    ],
  },
  {
    id: "elias",
    name: "Elias",
    aliases: [],
    testament: "AT",
    clues: [
      c("Fui alimentado por corvos junto a um riacho.", "1-kings", "1 Reis", 17, 6),
      c("Desafiei os profetas de Baal no monte Carmelo.", "1-kings", "1 Reis", 18, 19),
      c("Fogo do Senhor caiu e consumiu o sacrifício no meu altar.", "1-kings", "1 Reis", 18, 38),
      c("Subi ao céu num redemoinho, e apareceu um carro de fogo.", "2-kings", "2 Reis", 2, 11),
    ],
  },
  {
    id: "neemias",
    name: "Neemias",
    aliases: [],
    testament: "AT",
    clues: [
      c("Eu era copeiro do rei.", "nehemiah", "Neemias", 1, 11),
      c("Chorei ao saber que os muros de Jerusalém estavam derrubados.", "nehemiah", "Neemias", 1, 4),
      c("Disse ao povo: Vinde, e edifiquemos o muro de Jerusalém.", "nehemiah", "Neemias", 2, 17),
      c("O muro foi terminado em cinquenta e dois dias.", "nehemiah", "Neemias", 6, 15),
    ],
  },
  {
    id: "ester",
    name: "Ester",
    aliases: ["Rainha Ester", "Hadassa"],
    testament: "AT",
    clues: [
      c("Decidi falar com o rei mesmo contra a lei: se eu perecer, pereci.", "esther", "Ester", 4, 16),
      c("Fui criada pelo meu primo Mardoqueu.", "esther", "Ester", 2, 7),
      c("O rei Assuero me fez rainha.", "esther", "Ester", 2, 17),
      c("Revelei ao rei que Hamã queria destruir o meu povo.", "esther", "Ester", 7, 6),
    ],
  },
  {
    id: "jo",
    name: "Jó",
    aliases: [],
    testament: "AT",
    clues: [
      c("Deus me respondeu do meio de um redemoinho.", "job", "Jó", 38, 1),
      c("Perdi meus filhos num só dia, quando a casa caiu.", "job", "Jó", 1, 19),
      c("Eu era íntegro e reto e morava na terra de Uz.", "job", "Jó", 1, 1),
      c("Disse: o Senhor o deu, e o Senhor o tomou; bendito seja o nome do Senhor.", "job", "Jó", 1, 21),
    ],
  },
  {
    id: "daniel",
    name: "Daniel",
    aliases: [],
    testament: "AT",
    clues: [
      c("Decidi não me contaminar com a comida do rei.", "daniel", "Daniel", 1, 8),
      c("Interpretei o sonho de uma grande estátua.", "daniel", "Daniel", 2, 31),
      c("Continuei orando três vezes por dia, mesmo depois da proibição.", "daniel", "Daniel", 6, 10),
      c("Fui lançado na cova dos leões.", "daniel", "Daniel", 6, 16),
    ],
  },
  {
    id: "jonas",
    name: "Jonas",
    aliases: [],
    testament: "AT",
    clues: [
      c("Fiquei irritado porque uma planta que me fazia sombra secou.", "jonah", "Jonas", 4, 9),
      c("Durante uma tempestade, pedi para ser lançado ao mar.", "jonah", "Jonas", 1, 12),
      c("Deus me mandou pregar contra a grande cidade de Nínive.", "jonah", "Jonas", 1, 2),
      c("Fiquei três dias e três noites no ventre de um grande peixe.", "jonah", "Jonas", 1, 17),
    ],
  },
  {
    id: "maria",
    name: "Maria, mãe de Jesus",
    aliases: ["Maria"],
    testament: "NT",
    clues: [
      c("Eu era noiva de um homem chamado José.", "luke", "Lucas", 1, 27),
      c("Respondi: Eis aqui a serva do Senhor.", "luke", "Lucas", 1, 38),
      c("O anjo Gabriel me visitou em Nazaré.", "luke", "Lucas", 1, 26),
      c("Dei à luz meu primogênito e o deitei numa manjedoura.", "luke", "Lucas", 2, 7),
    ],
  },
  {
    id: "joao-batista",
    name: "João Batista",
    aliases: ["João, o Batista"],
    testament: "NT",
    clues: [
      c("Preguei no deserto da Judeia.", "matthew", "Mateus", 3, 1),
      c("Vestia roupa de pelos de camelo e comia gafanhotos e mel silvestre.", "matthew", "Mateus", 3, 4),
      c("Apontei e disse: Eis o Cordeiro de Deus.", "john", "João", 1, 29),
      c("Batizei Jesus no rio Jordão.", "matthew", "Mateus", 3, 13),
    ],
  },
  {
    id: "pedro",
    name: "Pedro",
    aliases: ["Simão Pedro", "Simão", "Cefas"],
    testament: "NT",
    clues: [
      c("Eu era pescador, junto com meu irmão André.", "matthew", "Mateus", 4, 18),
      c("Andei sobre as águas, mas comecei a afundar.", "matthew", "Mateus", 14, 29),
      c("Neguei Jesus três vezes antes de o galo cantar.", "matthew", "Mateus", 26, 75),
      c("Jesus me disse: sobre esta pedra edificarei a minha igreja.", "matthew", "Mateus", 16, 18),
    ],
  },
  {
    id: "judas-iscariotes",
    name: "Judas Iscariotes",
    aliases: ["Judas"],
    testament: "NT",
    clues: [
      c("Fui um dos doze discípulos.", "matthew", "Mateus", 10, 4),
      c("Eu cuidava da bolsa do dinheiro.", "john", "João", 12, 6),
      c("Recebi trinta moedas de prata.", "matthew", "Mateus", 26, 15),
      c("Entreguei Jesus com um beijo.", "matthew", "Mateus", 26, 49),
    ],
  },
  {
    id: "tome",
    name: "Tomé",
    aliases: ["Dídimo"],
    testament: "NT",
    clues: [
      c("Também me chamavam de Dídimo.", "john", "João", 11, 16),
      c("Perguntei a Jesus: como podemos saber o caminho?", "john", "João", 14, 5),
      c("Disse que só creria se tocasse as marcas dos cravos.", "john", "João", 20, 25),
      c("Exclamei: Senhor meu e Deus meu!", "john", "João", 20, 28),
    ],
  },
  {
    id: "marta",
    name: "Marta",
    aliases: [],
    testament: "NT",
    clues: [
      c("Recebi Jesus em minha casa.", "luke", "Lucas", 10, 38),
      c("Fiquei ocupada com muito serviço e reclamei com Jesus.", "luke", "Lucas", 10, 40),
      c("Jesus me disse que minha irmã tinha escolhido a boa parte.", "luke", "Lucas", 10, 42),
      c("Jesus amava a mim, à minha irmã Maria e ao meu irmão Lázaro.", "john", "João", 11, 5),
    ],
  },
  {
    id: "lazaro",
    name: "Lázaro",
    aliases: ["Lázaro de Betânia"],
    testament: "NT",
    clues: [
      c("Eu morava em Betânia com minhas irmãs.", "john", "João", 11, 1),
      c("Jesus chorou por minha causa.", "john", "João", 11, 35),
      c("Fiquei quatro dias no túmulo.", "john", "João", 11, 17),
      c("Jesus clamou em alta voz: vem para fora!", "john", "João", 11, 43),
    ],
  },
  {
    id: "nicodemos",
    name: "Nicodemos",
    aliases: [],
    testament: "NT",
    clues: [
      c("Eu era fariseu e um dos principais dos judeus.", "john", "João", 3, 1),
      c("Levei mirra e aloés para o sepultamento de Jesus.", "john", "João", 19, 39),
      c("Fui falar com Jesus de noite.", "john", "João", 3, 2),
      c("Jesus me disse que era preciso nascer de novo.", "john", "João", 3, 3),
    ],
  },
  {
    id: "zaqueu",
    name: "Zaqueu",
    aliases: [],
    testament: "NT",
    clues: [
      c("Eu era chefe dos cobradores de impostos, e era rico.", "luke", "Lucas", 19, 2),
      c("Eu era de pequena estatura.", "luke", "Lucas", 19, 3),
      c("Subi numa árvore para ver Jesus passar.", "luke", "Lucas", 19, 4),
      c("Jesus disse que precisava ficar na minha casa, em Jericó.", "luke", "Lucas", 19, 5),
    ],
  },
  {
    id: "estevao",
    name: "Estêvão",
    aliases: [],
    testament: "NT",
    clues: [
      c("Fui escolhido com outros seis homens para servir na igreja.", "acts", "Atos", 6, 5),
      c("Era cheio de graça e de poder, e fazia sinais entre o povo.", "acts", "Atos", 6, 8),
      c("Vi os céus abertos e Jesus em pé à direita de Deus.", "acts", "Atos", 7, 56),
      c("Fui apedrejado e, de joelhos, pedi a Deus que não culpasse quem me matava.", "acts", "Atos", 7, 60),
    ],
  },
  {
    id: "paulo",
    name: "Paulo",
    aliases: ["Saulo", "Saulo de Tarso", "Apóstolo Paulo"],
    testament: "NT",
    clues: [
      c("Fui instruído aos pés de Gamaliel.", "acts", "Atos", 22, 3),
      c("Fazia tendas para me sustentar.", "acts", "Atos", 18, 3),
      c("Fiquei cego no caminho de Damasco.", "acts", "Atos", 9, 8),
      c("Também me chamavam de Saulo.", "acts", "Atos", 13, 9),
    ],
  },
];

/** Minúsculas, sem acento, sem pontuação e sem espaços extras. */
export function normalizeName(value: string) {
  return value
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9 ]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function isCorrectGuess(guess: string, character: BibleCharacter) {
  const normalized = normalizeName(guess);
  if (!normalized) return false;
  return [character.name, ...character.aliases].some((name) => normalizeName(name) === normalized);
}

/** Pontos pela dica em que acertou: 1ª dica = 4 pontos ... 4ª dica = 1 ponto. */
export function pointsForClue(clueIndex: number) {
  return Math.max(4 - clueIndex, 0);
}

/** Sorteia um personagem que não esteja entre os jogados por último. */
export function pickCharacter(recentIds: string[], random: () => number = Math.random): BibleCharacter {
  const fresh = CHARACTERS.filter((ch) => !recentIds.includes(ch.id));
  const pool = fresh.length > 0 ? fresh : CHARACTERS;
  return pool[Math.floor(random() * pool.length)];
}
