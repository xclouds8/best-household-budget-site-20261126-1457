// DanaRumah — main.ts (Node 22, standard library only)
// Program penyerahan entry: menyalin app/ dan screenshots/ dari repo ini
// ke /output (atau MAKEFUN_OUTPUT_DIR di luar grader) lalu menulis
// /output/dossier.json dengan buildDossier dari vendor/makefun-frontend.ts.
// vendor/makefun-frontend.ts dibiarkan apa adanya: scorer membandingkan
// dossier.json dengan yang ditulis ulang oleh salinan kit yang sama.
//
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// Pre-flight: gagal dengan pesan jelas bila sumber entry belum lengkap,
// daripada menulis /output setengah jadi yang lolos diam-diam.
if (!existsSync(join(here, 'app', 'index.html'))) {
  throw new Error('app/index.html tidak ditemukan di ' + here);
}
if (!existsSync(join(here, 'screenshots'))) {
  throw new Error('screenshots/ tidak ditemukan di ' + here);
}

mkdirSync(out, { recursive: true });
cpSync(join(here, 'app'), join(out, 'app'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

writeFileSync(
  join(out, 'dossier.json'),
  buildDossier(out, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    app_max_files: 993,
    app_max_bytes: 16777216,
  }),
);
