import fs from 'node:fs';
import path from 'node:path';

const rawUrl = process.env.SUPABASE_URL || process.env.NG_APP_SUPABASE_URL || '';
const rawKey =
  process.env.SUPABASE_ANON_KEY || process.env.NG_APP_SUPABASE_ANON_KEY || '';

const url = rawUrl.trim().replace(/\/+$/, '');
const anonKey = rawKey.trim();

if (url && anonKey) {
  const outPath = path.resolve('public', 'env.js');
  const content = `// Auto-generated at build time from environment variables\nwindow.__ENV__ = {\n  SUPABASE_URL: ${JSON.stringify(url)},\n  SUPABASE_ANON_KEY: ${JSON.stringify(anonKey)}\n};\n`;
  fs.writeFileSync(outPath, content, 'utf8');
  console.log('Generated public/env.js from environment variables.');
} else {
  console.log('SUPABASE_URL / SUPABASE_ANON_KEY not set in build env; keeping existing public/env.js.');
}
