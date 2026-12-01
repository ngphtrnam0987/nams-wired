#!/usr/bin/env node
/**
 * NAM'S WIRED — Secret & Credential Scanner
 * Checks tracked/source directories for accidentally exposed tokens, .env files, or private keys.
 */
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const SCAN_DIRS = ['src', 'functions', 'scripts', 'public', 'db'];
const FORBIDDEN_FILENAMES = [/^\.env($|\.(?!example$))/i, /\.pem$/i, /\.key$/i, /id_rsa/i];

const SECRET_REGEXES = [
  { name: 'Private Key Block', re: /-----BEGIN (?:RSA |EC |OPENSSH |PGP )?PRIVATE KEY-----/ },
  { name: 'GitHub PAT', re: /\b(?:ghp|gho|github_pat)_[A-Za-z0-9_]{20,}\b/ },
  { name: 'OpenAI/Anthropic Key', re: /\bsk-(?:proj-|ant-)?[A-Za-z0-9_-]{24,}\b/ },
  { name: 'Google API Key', re: /\bAIza[0-9A-Za-z\-_]{30,}\b/ },
  { name: 'AWS Access Key', re: /\bAKIA[0-9A-Z]{16}\b/ },
];

const findings = [];

function walk(dir) {
  if (!fs.existsSync(dir)) return;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (entry.name === 'node_modules' || entry.name === 'dist' || entry.name === '.git') continue;
      walk(full);
    } else {
      if (FORBIDDEN_FILENAMES.some((re) => re.test(entry.name))) {
        findings.push(`Forbidden secret filename: ${path.relative(ROOT, full)}`);
        continue;
      }
      if (/\.(png|jpg|jpeg|gif|webp|ico|woff2?)$/i.test(entry.name)) continue;
      const content = fs.readFileSync(full, 'utf8');
      for (const { name, re } of SECRET_REGEXES) {
        if (re.test(content)) {
          findings.push(`${name} detected in ${path.relative(ROOT, full)}`);
        }
      }
    }
  }
}

for (const d of SCAN_DIRS) {
  walk(path.join(ROOT, d));
}

// Also check root for stray .env files (other than .env.example)
for (const entry of fs.readdirSync(ROOT, { withFileTypes: true })) {
  if (entry.isFile() && FORBIDDEN_FILENAMES.some((re) => re.test(entry.name))) {
    findings.push(`Forbidden secret file in root: ${entry.name}`);
  }
}

if (findings.length > 0) {
  console.error('SECRET SCAN FAILED:');
  for (const f of findings) console.error(' -', f);
  process.exit(1);
} else {
  console.log('Secret scan passed: 0 exposed secrets or forbidden files detected.');
}
