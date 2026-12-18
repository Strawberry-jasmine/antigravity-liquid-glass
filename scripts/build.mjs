// Zero-dependency static payload builder (Node >= 22)
// Concatenates modular src/ files in explicit order, validates syntax via node:vm,
// and atomically emits a single payload.js for zero-cost daemon hot-reload.
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const ROOT_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT_PATH = path.join(ROOT_DIR, 'payload.js');

export const MANIFEST = [
  'src/core/header.js',
  'src/compat/prism.js',
  'src/core/dom.js',
  'src/optics/webgl-shell.js',
  'src/optics/svg-refract.js',
  'src/styles/inject-style.js',
  'src/optics/surface-optics.js',
  'src/optics/render-loop.js',
  'src/features/surfaces.js',
  'src/features/panel.js',
  'src/host/quota-estimator.js',
  'src/host/native-services.js',
  'src/features/hud.js',
  'src/features/ctx-menu.js',
  'src/core/api-and-boot.js',
];

export function buildPayload({ checkOnly = false } = {}) {
  const parts = [];
  for (const rel of MANIFEST) {
    const abs = path.join(ROOT_DIR, rel);
    if (!fs.existsSync(abs)) {
      throw new Error(`Missing manifest source file: ${rel}`);
    }
    const content = fs.readFileSync(abs, 'utf8').replace(/\r\n/g, '\n').trimEnd();
    parts.push(`// >>> MODULE: ${rel}\n${content}\n`);
  }

  const assembled = parts.join('\n');
  // Syntax validation before touching disk
  new vm.Script(assembled, { filename: 'payload.js' });

  const verMatch = assembled.match(/const\s+VERSION\s*=\s*['"]([^'"]+)['"]/);
  const version = verMatch ? verMatch[1] : 'unknown';
  const sha256 = crypto.createHash('sha256').update(assembled).digest('hex');
  const bytes = Buffer.byteLength(assembled, 'utf8');
  const lines = assembled.split('\n').length;

  if (!checkOnly) {
    const tmp = `${OUT_PATH}.${process.pid}.tmp`;
    fs.writeFileSync(tmp, assembled, 'utf8');
    fs.renameSync(tmp, OUT_PATH);
  }

  return {
    ok: true,
    checkOnly,
    outPath: OUT_PATH,
    modules: MANIFEST.length,
    version,
    bytes,
    lines,
    sha256: sha256.slice(0, 12),
  };
}

const isCli = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isCli) {
  const checkOnly = process.argv.includes('--check');
  const res = buildPayload({ checkOnly });
  console.log(JSON.stringify(res, null, 2));
}
