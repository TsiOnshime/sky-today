// Vite plugin: after `vite build`, writes dist/sw.js with every built file in its precache list
// and fails the build if the app shell is over 1 MB (gzipped). No npm packages needed.
import { createHash } from 'node:crypto';
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, resolve, sep } from 'node:path';
import { gzipSync } from 'node:zlib';

export const SHELL_LIMIT = 1024 * 1024; // issue #5: app shell under 1 MB
const SKIP = new Set(['sw.js', '_headers', '_redirects']);
const SHELL_EXT = /\.(html|js|css|json|woff2?|webmanifest)$/i; // audio and images are precached but not "shell"

function walk(dir, base = dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const full = join(dir, e.name);
    return e.isDirectory() ? walk(full, base) : [full.slice(base.length + 1)];
  });
}

export function generate(outDir, { limit = SHELL_LIMIT } = {}) {
  const files = walk(outDir)
    .filter((rel) => !SKIP.has(rel) && !rel.endsWith('.map'))
    .sort();
  const urls = files.map((rel) => '/' + rel.split(sep).join('/'));

  const hash = createHash('sha256');
  let shellGzip = 0;
  let shellRaw = 0;
  for (const rel of files) {
    const data = readFileSync(join(outDir, rel));
    hash.update(rel).update(data);
    if (SHELL_EXT.test(rel)) {
      shellRaw += data.length;
      shellGzip += gzipSync(data).length;
    }
  }
  if (shellGzip > limit) {
    throw new Error(`App shell is ${(shellGzip / 1024).toFixed(0)} KB gzipped, over the 1 MB limit.`);
  }

  const template = readFileSync(new URL('./sw.template.js', import.meta.url), 'utf8');
  const version = hash.digest('hex').slice(0, 12);
  const sw = template.replace('__VERSION__', version).replace('__PRECACHE__', JSON.stringify(urls, null, 2));
  writeFileSync(join(outDir, 'sw.js'), sw);
  return { version, count: urls.length, shellGzip, shellRaw };
}

export default function offline(options = {}) {
  let outDir;
  return {
    name: 'offline-sw',
    apply: 'build',
    configResolved(config) {
      outDir = resolve(config.root, config.build.outDir);
    },
    closeBundle() {
      if (!existsSync(join(outDir, 'index.html'))) return; // the build failed earlier
      const r = generate(outDir, options);
      console.log(
        `\n[offline] sw.js written: ${r.count} files precached, version ${r.version}\n` +
          `[offline] app shell: ${(r.shellRaw / 1024).toFixed(0)} KB raw, ${(r.shellGzip / 1024).toFixed(0)} KB gzipped (limit 1024 KB)\n`,
      );
    },
  };
}
