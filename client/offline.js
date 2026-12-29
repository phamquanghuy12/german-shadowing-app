import { readFileSync, writeFileSync, readdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { randomUUID } from 'node:crypto';

// Precache the complete production graph, including lazy exercise chunks.
export default function offline() {
  return {
    name: 'polyglot-offline',
    apply: 'build',
    writeBundle({ dir }) {
      const files = [
        '/index.html',
        '/manifest.webmanifest',
        '/app-192.png',
        '/app-512.png',
        ...readdirSync(resolve(dir, 'assets')).map((f) => '/assets/' + f),
      ];
      const worker = readFileSync(new URL('./worker.js', import.meta.url), 'utf8');
      writeFileSync(
        resolve(dir, 'sw.js'),
        'const version="studio-' + randomUUID() + '", files=' + JSON.stringify(files) + ';\n' + worker,
      );
    },
  };
}
