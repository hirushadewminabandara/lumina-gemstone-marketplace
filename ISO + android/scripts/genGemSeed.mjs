// Generates the `gems` table seed SQL from src/data/GemData.ts (the source of
// truth for the catalog). Run: node scripts/genGemSeed.mjs > supabase/seed_gems.sql
// Keeps DB seed and app catalog in lockstep — re-run after editing GemData.ts.

import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = dirname(dirname(fileURLToPath(import.meta.url)));
const src = readFileSync(join(root, 'src', 'data', 'GemData.ts'), 'utf8');

const KEY_RE = /(\w+):\s*(?:"((?:\\.|[^"\\])*)"|'((?:\\.|[^'\\])*)'|(-?\d+(?:\.\d+)?)|(#\w+))/g;

function extractObject(body) {
  const out = {};
  for (const m of body.matchAll(KEY_RE)) {
    const key = m[1];
    const value = m[2] ?? m[3] ?? m[4] ?? m[5];
    if (value !== undefined && !(key in out)) out[key] = value;
  }
  return out;
}

function parseGems() {
  const gems = [];
  let i = src.indexOf('gem({');
  while (i !== -1) {
    const start = i + 5;
    let depth = 1; // we are inside the opening `{` of gem({ ... })
    let inString = null;
    let escaped = false;
    let j = start;
    for (; j < src.length; j++) {
      const ch = src[j];
      if (inString) {
        if (escaped) escaped = false;
        else if (ch === '\\') escaped = true;
        else if (ch === inString) inString = null;
      } else if (ch === '"' || ch === "'") {
        inString = ch;
      } else if (ch === '{') {
        depth++;
      } else if (ch === '}') {
        depth--;
        if (depth === 0) break;
      }
    }
    gems.push(extractObject(src.slice(start, j)));
    i = src.indexOf('gem({', j);
  }
  return gems;
}

function sql(v) {
  return `'${String(v).replace(/'/g, "''")}'`;
}

const rows = parseGems().map((g) => {
  const cols = [
    'slug',
    'name',
    'type',
    'price',
    'carat',
    'clarity',
    'color_grade',
    'color_swatch_hex',
    'cut_grade',
    'origin',
    'certificate_number',
    'cert_type',
    'description',
    'seller_name',
    'is_seller_listing',
    'in_stock',
  ];
  const values = [
    g.id,
    g.name,
    g.type,
    g.price,
    g.carat,
    g.clarity,
    g.colorGrade,
    g.colorSwatchHex,
    g.cutGrade ?? 'Ideal',
    g.origin ?? 'Global Reserve',
    g.certificateNumber,
    g.certType ?? 'GIA',
    g.description,
    g.sellerName ?? 'Lumina Vault Reserve',
    g.isSellerListing ?? false,
    g.inStock ?? true,
  ];
  return `(${cols.map((c, idx) => (c === 'price' || c === 'carat' || typeof values[idx] === 'boolean' ? values[idx] : sql(values[idx]))).join(', ')})`;
});

console.log(`INSERT INTO gems (slug, name, type, price, carat, clarity, color_grade, color_swatch_hex, cut_grade, origin, certificate_number, cert_type, description, seller_name, is_seller_listing, in_stock) VALUES`);
console.log(rows.join(',\n') + ';');
