import { Client } from 'pg';
import * as fs from 'fs';
import * as path from 'path';
import { randomUUID } from 'crypto';
import { BibleParsers, CanonicalVerse, VersionMetadata } from './parsers';
import { computeContentHash } from './content-hash';

const config = {
    connectionString:
        process.env.DATABASE_URL ||
        'postgresql://biblia:biblia_dev@localhost:5432/biblia_online'
};

const versions: VersionMetadata[] = [
    {
        code: 'ONBV',
        name: 'Biblica Open Nova Bíblia Viva 2007',
        languageCode: 'pt-BR',
        licenseName: 'CC BY-SA 4.0',
        licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/',
        source: 'eBible.org / Biblica, Inc.',
        sourceUrl: 'https://ebible.org/details.php?id=poronbv',
        copyright: 'Biblica® Open Nova Bíblia Viva™ Copyright © 2007, 2010 by Biblica, Inc. Usado com permissão.',
        attributionRequired: true,
        shareAlikeRequired: true,
        allowCommercialUse: true,
        allowDerivatives: true
    },
    {
        code: 'BLIVRE',
        name: 'Bíblia Livre',
        languageCode: 'pt-BR',
        licenseName: 'CC BY 3.0 BR',
        licenseUrl: 'https://creativecommons.org/licenses/by/3.0/br/',
        source: 'eBible.org / Bíblia Livre',
        sourceUrl: 'https://ebible.org/find/details.php?id=porbr2018',
        copyright: 'Bíblia Livre, Copyright © 2018 Diego Santos, Mario Sérgio e Marco Teles (http://sites.google.com/site/biblialivre/). Licença Creative Commons Atribuição 3.0 Brasil. Reprodução permitida desde que devidamente mencionados fonte e autores.',
        attributionRequired: true,
        shareAlikeRequired: false,
        allowCommercialUse: true,
        allowDerivatives: true
    },
    {
        code: 'WEB',
        name: 'World English Bible',
        languageCode: 'en',
        licenseName: 'Public Domain',
        licenseUrl: 'https://ebible.org/web/',
        source: 'eBible.org / World English Bible',
        sourceUrl: 'https://ebible.org/engwebp/',
        copyright: 'The World English Bible is in the Public Domain. World English Bible is a trademark of eBible.org.',
        attributionRequired: false,
        shareAlikeRequired: false,
        allowCommercialUse: true,
        allowDerivatives: true
    },
    {
        code: 'BSB',
        name: 'Berean Standard Bible',
        languageCode: 'en',
        licenseName: 'Public Domain',
        licenseUrl: 'https://berean.bible/terms.htm',
        source: 'berean.bible',
        sourceUrl: 'https://berean.bible/',
        copyright: 'Berean Standard Bible text is dedicated to the public domain as of 2023-04-30.',
        attributionRequired: false,
        shareAlikeRequired: false,
        allowCommercialUse: true,
        allowDerivatives: true
    }
];

const BOOK_CODES_IN_ORDER = [
    'GEN', 'EXO', 'LEV', 'NUM', 'DEU',
    'JOS', 'JDG', 'RUT',
    '1SA', '2SA',
    '1KI', '2KI',
    '1CH', '2CH',
    'EZR', 'NEH', 'EST', 'JOB', 'PSA', 'PRO', 'ECC', 'SNG',
    'ISA', 'JER', 'LAM', 'EZK', 'DAN',
    'HOS', 'JOL', 'AMO', 'OBA', 'JON', 'MIC', 'NAM', 'HAB', 'ZEP', 'HAG', 'ZEC', 'MAL',
    'MAT', 'MRK', 'LUK', 'JHN', 'ACT', 'ROM',
    '1CO', '2CO', 'GAL', 'EPH', 'PHP', 'COL',
    '1TH', '2TH', '1TI', '2TI', 'TIT', 'PHM', 'HEB', 'JAS', '1PE', '2PE', '1JN', '2JN', '3JN', 'JUD', 'REV'
];

const BOOK_MAP: Record<string, string> = {
    GEN: 'genesis',
    EXO: 'exodus',
    LEV: 'leviticus',
    NUM: 'numbers',
    DEU: 'deuteronomy',

    JOS: 'joshua',
    JDG: 'judges',
    RUT: 'ruth',

    '1SA': '1-samuel',
    '2SA': '2-samuel',

    '1KI': '1-kings',
    '2KI': '2-kings',

    '1CH': '1-chronicles',
    '2CH': '2-chronicles',

    EZR: 'ezra',
    NEH: 'nehemiah',
    EST: 'esther',
    JOB: 'job',
    PSA: 'psalms',
    PRO: 'proverbs',
    ECC: 'ecclesiastes',
    SNG: 'song-of-solomon',

    ISA: 'isaiah',
    JER: 'jeremiah',
    LAM: 'lamentations',
    EZK: 'ezekiel',
    DAN: 'daniel',

    HOS: 'hosea',
    JOL: 'joel',
    AMO: 'amos',
    OBA: 'obadiah',
    JON: 'jonah',
    MIC: 'micah',
    NAM: 'nahum',
    HAB: 'habakkuk',
    ZEP: 'zephaniah',
    HAG: 'haggai',
    ZEC: 'zechariah',
    MAL: 'malachi',

    MAT: 'matthew',
    MRK: 'mark',
    LUK: 'luke',
    JHN: 'john',
    ACT: 'acts',
    ROM: 'romans',

    '1CO': '1-corinthians',
    '2CO': '2-corinthians',

    GAL: 'galatians',
    EPH: 'ephesians',
    PHP: 'philippians',
    COL: 'colossians',

    '1TH': '1-thessalonians',
    '2TH': '2-thessalonians',

    '1TI': '1-timothy',
    '2TI': '2-timothy',

    TIT: 'titus',
    PHM: 'philemon',
    HEB: 'hebrews',
    JAS: 'james',

    '1PE': '1-peter',
    '2PE': '2-peter',

    '1JN': '1-john',
    '2JN': '2-john',
    '3JN': '3-john',

    JUD: 'jude',
    REV: 'revelation'
};

const BOOK_TITLES: Record<string, string> = Object.fromEntries(
    Object.entries(BOOK_MAP).map(([code, slug]) => [code, toBookTitle(slug)])
);

const BOOK_TITLES_PT: Record<string, string> = {
    GEN: 'Gênesis',
    EXO: 'Êxodo',
    LEV: 'Levítico',
    NUM: 'Números',
    DEU: 'Deuteronômio',
    JOS: 'Josué',
    JDG: 'Juízes',
    RUT: 'Rute',
    '1SA': '1 Samuel',
    '2SA': '2 Samuel',
    '1KI': '1 Reis',
    '2KI': '2 Reis',
    '1CH': '1 Crônicas',
    '2CH': '2 Crônicas',
    EZR: 'Esdras',
    NEH: 'Neemias',
    EST: 'Ester',
    JOB: 'Jó',
    PSA: 'Salmos',
    PRO: 'Provérbios',
    ECC: 'Eclesiastes',
    SNG: 'Cânticos',
    ISA: 'Isaías',
    JER: 'Jeremias',
    LAM: 'Lamentações',
    EZK: 'Ezequiel',
    DAN: 'Daniel',
    HOS: 'Oseias',
    JOL: 'Joel',
    AMO: 'Amós',
    OBA: 'Obadias',
    JON: 'Jonas',
    MIC: 'Miqueias',
    NAM: 'Naum',
    HAB: 'Habacuque',
    ZEP: 'Sofonias',
    HAG: 'Ageu',
    ZEC: 'Zacarias',
    MAL: 'Malaquias',
    MAT: 'Mateus',
    MRK: 'Marcos',
    LUK: 'Lucas',
    JHN: 'João',
    ACT: 'Atos',
    ROM: 'Romanos',
    '1CO': '1 Coríntios',
    '2CO': '2 Coríntios',
    GAL: 'Gálatas',
    EPH: 'Efésios',
    PHP: 'Filipenses',
    COL: 'Colossenses',
    '1TH': '1 Tessalonicenses',
    '2TH': '2 Tessalonicenses',
    '1TI': '1 Timóteo',
    '2TI': '2 Timóteo',
    TIT: 'Tito',
    PHM: 'Filemom',
    HEB: 'Hebreus',
    JAS: 'Tiago',
    '1PE': '1 Pedro',
    '2PE': '2 Pedro',
    '1JN': '1 João',
    '2JN': '2 João',
    '3JN': '3 João',
    JUD: 'Judas',
    REV: 'Apocalipse'
};

function getRowId(row: any): string {
    return row.Id ?? row.id;
}

function toBookTitle(slug: string): string {
    return slug
        .split('-')
        .map(part =>
            /^\d+$/.test(part)
                ? part
                : part.charAt(0).toUpperCase() + part.slice(1)
        )
        .join(' ');
}

function getBookTitle(code: string, languageCode: string) {
    if (languageCode.toLowerCase().startsWith('pt')) {
        return BOOK_TITLES_PT[code] ?? BOOK_TITLES[code];
    }

    return BOOK_TITLES[code];
}

function validateMetadata(metadata: VersionMetadata) {
    const missing = [
        ['code', metadata.code],
        ['name', metadata.name],
        ['languageCode', metadata.languageCode],
        ['licenseName', metadata.licenseName],
        ['source', metadata.source],
        ['copyright', metadata.copyright]
    ].filter(([, value]) => !String(value ?? '').trim());

    if (missing.length > 0) {
        throw new Error(`Metadados obrigatórios ausentes para versão ${metadata.code || '(sem código)'}: ${missing.map(([name]) => name).join(', ')}`);
    }
}

function resolveRawFolder(metadata: VersionMetadata) {
    let rawFolder = path.join(
        process.env.IMPORTS_DIR || __dirname,
        'raw',
        metadata.code.toLowerCase()
    );

    if (metadata.code === 'BSB') {
        const subFolder = path.join(rawFolder, 'bsb_usfm');
        if (fs.existsSync(subFolder)) {
            rawFolder = subFolder;
        }
    }

    return rawFolder;
}

function readVersionFiles(rawFolder: string) {
    return fs
        .readdirSync(rawFolder)
        .filter(f => f.toLowerCase().endsWith('.usfm'));
}

function parseVersionFiles(metadata: VersionMetadata, rawFolder: string, files: string[]) {
    let verses: CanonicalVerse[] = [];

    for (const file of files) {
        const fullPath = path.join(rawFolder, file);
        const content = fs.readFileSync(fullPath, 'utf-8');
        const parsed = BibleParsers.parseUSFM(content, metadata);
        verses.push(...parsed);
    }

    return verses;
}

const VERSE_BATCH_SIZE = 2000;

async function insertVersesInBatches(
    client: Client,
    versionId: string,
    bookIds: Record<string, string>,
    verses: CanonicalVerse[],
    log: (msg: string) => void
) {
    const rows = verses.filter(v => {
        if (bookIds[v.bookSlug]) return true;
        log(`Livro não encontrado: ${v.bookSlug}`);
        return false;
    });

    // Um INSERT por lote com arrays (unnest) em vez de um por versículo: ~15 consultas por versão em vez de ~31 mil.
    for (let start = 0; start < rows.length; start += VERSE_BATCH_SIZE) {
        const batch = rows.slice(start, start + VERSE_BATCH_SIZE);
        await client.query(
            `
            INSERT INTO verses ("Id", "BibleVersionId", "BookId", "ChapterNumber", "VerseNumber", "Text")
            SELECT id, $1::uuid, book, chapter, verse, text
            FROM unnest($2::uuid[], $3::uuid[], $4::int[], $5::int[], $6::text[])
                 AS t(id, book, chapter, verse, text)
            ON CONFLICT ("BibleVersionId", "BookId", "ChapterNumber", "VerseNumber")
            DO UPDATE SET "Text" = EXCLUDED."Text"
            `,
            [
                versionId,
                batch.map(() => randomUUID()),
                batch.map(v => bookIds[v.bookSlug]),
                batch.map(v => v.chapter),
                batch.map(v => v.number),
                batch.map(v => v.text)
            ]
        );
    }

    return rows.length;
}

async function runValidate() {
    for (const metadata of versions) {
        validateMetadata(metadata);
        const rawFolder = resolveRawFolder(metadata);

        if (!fs.existsSync(rawFolder)) {
            throw new Error(`Pasta não encontrada para ${metadata.code}: ${rawFolder}`);
        }

        const files = readVersionFiles(rawFolder);
        const verses = parseVersionFiles(metadata, rawFolder, files);
        const books = new Set(verses.map(v => v.bookSlug));
        const chapters = new Set(verses.map(v => `${v.bookSlug}:${v.chapter}`));

        console.log(`${metadata.code}: ${files.length} arquivo(s), ${books.size} livro(s), ${chapters.size} capítulo(s), ${verses.length} versículo(s).`);

        if (books.size < 66 || verses.length < 23000) {
            throw new Error(`Importação inválida para ${metadata.code}: contagem abaixo do esperado.`);
        }
    }
}

async function runImport() {
    const client = new Client(config);

    await client.connect();

    const outputDir = path.join(process.env.IMPORTS_DIR || __dirname, 'output');
    fs.mkdirSync(outputDir, { recursive: true });

    const logStream = fs.createWriteStream(
        path.join(outputDir, 'import.log'),
        { flags: 'a' }
    );

    const log = (msg: string) => {
        const t = new Date().toISOString();

        console.log(`[${t}] ${msg}`);

        logStream.write(`[${t}] ${msg}\n`);
    };

    try {
        const importedCodes: string[] = [];
        const failedCodes: string[] = [];

        for (const metadata of versions) {
            validateMetadata(metadata);
            log(`Importando versão ${metadata.code}`);

            const rawFolder = resolveRawFolder(metadata);

            if (!fs.existsSync(rawFolder)) {
                log(`Pasta não encontrada: ${rawFolder}`);
                failedCodes.push(metadata.code);
                continue;
            }

            const contentHash = computeContentHash(metadata, rawFolder, readVersionFiles(rawFolder));
            const current = await client.query(
                'SELECT "ContentHash", "IsActive" FROM bible_versions WHERE "Code" = $1',
                [metadata.code]
            );
            if (current.rows.length === 1 && current.rows[0].IsActive && current.rows[0].ContentHash === contentHash) {
                // Nada mudou: não regrava os versículos nem mexe em ImportedAtUtc,
                // então a API também não precisa reindexar a busca.
                log(`Versão ${metadata.code} sem mudanças (${contentHash.slice(0, 12)}); pulando.`);
                importedCodes.push(metadata.code);
                continue;
            }

            await client.query('BEGIN');

            try {
                // Language
                const langId = randomUUID();
                const langRes = await client.query(
                    `
                    INSERT INTO languages ("Id", "Code", "NativeName", "EnglishName", "IsRtl")
                    VALUES ($1, $2, $3, $4, $5)
                    ON CONFLICT ("Code")
                    DO UPDATE SET
                        "NativeName" = EXCLUDED."NativeName",
                        "EnglishName" = EXCLUDED."EnglishName",
                        "IsRtl" = EXCLUDED."IsRtl"
                    RETURNING "Id"
                    `,
                    [
                        langId,
                        metadata.languageCode,
                        metadata.languageCode === 'en'
                            ? 'English'
                            : 'Português',
                        metadata.languageCode === 'en'
                            ? 'English'
                            : 'Portuguese',
                        false
                    ]
                );

                const languageId = getRowId(langRes.rows[0]);

                // Version
                const versionSeedId = randomUUID();
                const versionRes = await client.query(
                    `
                    INSERT INTO bible_versions
                    ("Id", "LanguageId", "Code", "Name", "Description", "IsActive",
                     "LicenseName", "LicenseUrl", "SourceName", "SourceUrl", "CopyrightNotice",
                     "AttributionRequired", "ShareAlikeRequired", "AllowCommercialUse", "AllowDerivatives", "ImportedAtUtc", "ContentHash")
                    VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17)
                    ON CONFLICT ("LanguageId", "Code")
                    DO UPDATE SET
                        "Name" = EXCLUDED."Name",
                        "Description" = EXCLUDED."Description",
                        "IsActive" = EXCLUDED."IsActive",
                        "LicenseName" = EXCLUDED."LicenseName",
                        "LicenseUrl" = EXCLUDED."LicenseUrl",
                        "SourceName" = EXCLUDED."SourceName",
                        "SourceUrl" = EXCLUDED."SourceUrl",
                        "CopyrightNotice" = EXCLUDED."CopyrightNotice",
                        "AttributionRequired" = EXCLUDED."AttributionRequired",
                        "ShareAlikeRequired" = EXCLUDED."ShareAlikeRequired",
                        "AllowCommercialUse" = EXCLUDED."AllowCommercialUse",
                        "AllowDerivatives" = EXCLUDED."AllowDerivatives",
                        "ImportedAtUtc" = EXCLUDED."ImportedAtUtc",
                        "ContentHash" = EXCLUDED."ContentHash"
                    RETURNING "Id"
                    `,
                    [
                        versionSeedId,
                        languageId,
                        metadata.code,
                        metadata.name,
                        `Source: ${metadata.source}`,
                        true,
                        metadata.licenseName,
                        metadata.licenseUrl ?? null,
                        metadata.source,
                        metadata.sourceUrl ?? null,
                        metadata.copyright,
                        metadata.attributionRequired,
                        metadata.shareAlikeRequired,
                        metadata.allowCommercialUse,
                        metadata.allowDerivatives,
                        new Date(),
                        contentHash
                    ]
                );

                const versionId = getRowId(versionRes.rows[0]);

                const files = readVersionFiles(rawFolder);

                const bookIds: Record<string, string> = {};

                for (let index = 0; index < BOOK_CODES_IN_ORDER.length; index++) {
                    const code = BOOK_CODES_IN_ORDER[index];
                    const slug = BOOK_MAP[code];
                    const title = getBookTitle(code, metadata.languageCode);
                    const canonicalNumber = index + 1;

                    const bookInsertId = randomUUID();
                    const bookRes = await client.query(
                        `
                        INSERT INTO books ("Id", "CanonicalNumber", "Slug")
                        VALUES ($1, $2, $3)
                        ON CONFLICT ("Slug")
                        DO UPDATE SET "CanonicalNumber" = EXCLUDED."CanonicalNumber"
                        RETURNING "Id"
                        `,
                        [bookInsertId, canonicalNumber, slug]
                    );

                    const bookId = getRowId(bookRes.rows[0]);
                    bookIds[slug] = bookId;

                    await client.query(
                        `
                        INSERT INTO book_titles ("Id", "BibleVersionId", "BookId", "Title")
                        VALUES ($1, $2, $3, $4)
                        ON CONFLICT ("BibleVersionId", "BookId")
                        DO UPDATE SET "Title" = EXCLUDED."Title"
                        `,
                        [randomUUID(), versionId, bookId, title]
                    );
                }

                const verses = parseVersionFiles(metadata, rawFolder, files);

                log(`Total de versículos: ${verses.length}`);

                await client.query(
                    'DELETE FROM verses WHERE "BibleVersionId" = $1',
                    [versionId]
                );

                const inserted = await insertVersesInBatches(client, versionId, bookIds, verses, log);

                await client.query('COMMIT');
                importedCodes.push(metadata.code);

                log(`Versão ${metadata.code} importada (${inserted} versículos).`);
            } catch (err) {
                await client.query('ROLLBACK');
                failedCodes.push(metadata.code);

                log(`Erro na versão ${metadata.code}: ${err}`);
            }
        }

        if (failedCodes.length > 0) {
            // Código de saída diferente de zero: o deploy enxerga a falha em vez de seguir como se tudo tivesse dado certo.
            process.exitCode = 1;
            log(`Falha ao importar: ${failedCodes.join(', ')}.`);
        }

        if (importedCodes.length === versions.length) {
            await client.query(
                'UPDATE bible_versions SET "IsActive" = false WHERE NOT ("Code" = ANY($1::text[]))',
                [importedCodes]
            );
            log(`Versões fora do catálogo atual desativadas: ${importedCodes.join(', ')} permanecem ativas.`);
        } else {
            log('Nem todas as versões foram importadas; versões antigas não foram desativadas.');
        }

        log('Importação finalizada.');
    } finally {
        await client.end();
    }
}

if (process.argv.includes('--validate')) {
    runValidate().catch((err) => {
        console.error(err);
        process.exitCode = 1;
    });
} else {
    runImport().catch((err) => {
        console.error(err);
        process.exitCode = 1;
    });
}
