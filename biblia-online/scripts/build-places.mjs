// Gera frontend/src/data/places.json a partir dos dados abertos do OpenBible.info
// (https://github.com/openbibleinfo/Bible-Geocoding-Data, licença CC BY 4.0).
//
// Uso: node scripts/build-places.mjs caminho/para/ancient.jsonl
// Só os lugares desta lista entram no site; o arquivo original (11 MB) não é versionado.

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const PLACES = [
  // id, friendly_id no OpenBible, nome em português
  ["jerusalem", "Jerusalem", "Jerusalém"],
  ["belem", "Bethlehem 1", "Belém"],
  ["nazare", "Nazareth", "Nazaré"],
  ["cafarnaum", "Capernaum", "Cafarnaum"],
  ["jerico", "Jericho 1", "Jericó"],
  ["betania", "Bethany 1", "Betânia"],
  ["hebrom", "Hebron", "Hebrom"],
  ["berseba", "Beersheba 2", "Berseba"],
  ["siquem", "Shechem", "Siquém"],
  ["betel", "Bethel 1", "Betel"],
  ["samaria", "Samaria 1", "Samaria"],
  ["damasco", "Damascus", "Damasco"],
  ["antioquia", "Antioch 1", "Antioquia da Síria"],
  ["antioquia-pisidia", "Antioch 2", "Antioquia da Pisídia"],
  ["tarso", "Tarsus", "Tarso"],
  ["efeso", "Ephesus", "Éfeso"],
  ["corinto", "Corinth", "Corinto"],
  ["atenas", "Athens", "Atenas"],
  ["roma", "Rome", "Roma"],
  ["filipos", "Philippi", "Filipos"],
  ["tessalonica", "Thessalonica", "Tessalônica"],
  ["bereia", "Berea", "Bereia"],
  ["troade", "Troas", "Trôade"],
  ["salamina", "Salamis", "Salamina"],
  ["pafos", "Paphos", "Pafos"],
  ["perge", "Perga", "Perge"],
  ["iconio", "Iconium", "Icônio"],
  ["listra", "Lystra", "Listra"],
  ["derbe", "Derbe", "Derbe"],
  ["cesareia", "Caesarea", "Cesareia"],
  ["jope", "Joppa", "Jope"],
  ["mileto", "Miletus", "Mileto"],
  ["malta", "Malta", "Malta"],
  ["sidom", "Sidon", "Sidom"],
  ["tiro", "Tyre", "Tiro"],
  ["babilonia", "Babylon 1", "Babilônia"],
  ["ninive", "Nineveh", "Nínive"],
  ["ur", "Ur 1", "Ur dos caldeus"],
  ["hara", "Haran", "Harã"],
  ["ramesses", "Rameses", "Ramessés"],
  ["sucote", "Succoth 2", "Sucote"],
  ["mara", "Marah", "Mara"],
  ["elim", "Elim", "Elim"],
  ["sinai", "Mount Sinai", "Monte Sinai"],
  ["cades", "Kadesh-barnea", "Cades-Barneia"],
  ["nebo", "Mount Nebo", "Monte Nebo"],
  ["gilgal", "Gilgal 1", "Gilgal"],
  ["mar-galileia", "Sea of Galilee", "Mar da Galileia"],
  ["jordao", "Jordan", "Rio Jordão"],
  ["carmelo", "Mount Carmel", "Monte Carmelo"],
  ["silo", "Shiloh", "Siló"],
  ["betsaida", "Bethsaida 2", "Betsaida"],
  ["cana", "Cana", "Caná"],
  ["emaus", "Emmaus", "Emaús"],
  ["getsemani", "Gethsemane", "Getsêmani"],
  ["susa", "Susa", "Susã"],
  ["patmos", "Patmos", "Patmos"],
  ["selevcia", "Seleucia", "Selêucia"],
  ["atalia", "Attalia", "Atália"],
  ["neapolis", "Neapolis", "Neápolis"],
  ["mirra", "Myra", "Mirra"],
  ["bons-portos", "Fair Havens", "Bons Portos"],
  ["siracusa", "Syracuse", "Siracusa"],
  ["regio", "Rhegium", "Régio"],
  ["puteoli", "Puteoli", "Putéoli"],
  ["ptolemaida", "Ptolemais", "Ptolemaida"],
  ["assos", "Assos", "Assôs"],
  ["egito", "Egypt", "Egito"],
];

// Acima disto, o OpenBible considera a identificação do lugar bem estabelecida.
const CONFIDENT_SCORE = 100;

const source = process.argv[2];
if (!source) {
  console.error("Uso: node scripts/build-places.mjs caminho/para/ancient.jsonl");
  process.exit(1);
}

const byFriendlyId = new Map(
  fs.readFileSync(source, "utf8").trim().split("\n").map((line) => {
    const row = JSON.parse(line);
    return [row.friendly_id, row];
  }),
);

const out = PLACES.map(([id, friendlyId, name]) => {
  const row = byFriendlyId.get(friendlyId);
  const identification = row?.identifications?.[0];
  const lonlat = identification?.resolutions?.[0]?.lonlat;
  if (!row || !lonlat) throw new Error(`Lugar sem coordenadas no OpenBible: ${friendlyId}`);
  const [lon, lat] = lonlat.split(",").map(Number);
  return {
    id,
    name,
    lat: Number(lat.toFixed(4)),
    lon: Number(lon.toFixed(4)),
    confident: (identification.score?.vote_average ?? 0) >= CONFIDENT_SCORE,
    mentions: row.verses?.length ?? 0,
    sourceUrl: `https://www.openbible.info/geo/ancient/${row.id}/${row.url_slug}`,
  };
});

const target = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "frontend", "src", "data", "places.json");
fs.writeFileSync(target, JSON.stringify(out, null, 1) + "\n");
console.log(`${out.length} lugares gravados em ${target}`);
