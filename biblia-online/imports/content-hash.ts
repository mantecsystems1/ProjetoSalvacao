import { createHash } from 'crypto';
import * as fs from 'fs';
import * as path from 'path';
import type { VersionMetadata } from './parsers';

// Mude quando o parser ou a forma de gravar mudarem, para forçar a reimportação de tudo.
export const IMPORTER_VERSION = '2';

/** Impressão digital da versão: arquivos de texto + metadados + versão do importador. */
export function computeContentHash(metadata: VersionMetadata, rawFolder: string, files: string[]) {
    const hash = createHash('sha256');
    hash.update(IMPORTER_VERSION);
    hash.update(JSON.stringify(metadata));
    for (const file of [...files].sort()) {
        hash.update(file);
        hash.update(fs.readFileSync(path.join(rawFolder, file)));
    }
    return hash.digest('hex');
}
