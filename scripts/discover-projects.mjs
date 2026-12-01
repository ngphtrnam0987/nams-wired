#!/usr/bin/env node
/**
 * NAM'S WIRED — Authorized Project Discovery Script
 * Scans ONLY explicitly authorized local directories (--dir) or public GitHub repos (--github).
 * Generates draft project files (`draft: true`, `needsReview: true`) for manual review.
 */
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

const SECRET_PATTERNS = [
  /-----BEGIN (?:RSA |EC |OPENSSH |PGP )?PRIVATE KEY-----/i,
  /(?:api[_-]?key|secret[_-]?key|access[_-]?token|bot[_-]?token|password)\s*[:=]\s*['"][A-Za-z0-9_\-:.]{12,}['"]/i,
  /\b(?:ghp|gho|github_pat)_[A-Za-z0-9_]{20,}\b/,
  /\bsk-[A-Za-z0-9]{20,}\b/,
  /\bAIza[0-9A-Za-z\-_]{30,}\b/,
];

function hasPotentialSecret(text) {
  return SECRET_PATTERNS.some((re) => re.test(text));
}

function slugify(input) {
  return input
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function parseArgs(argv) {
  const args = {};
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--dir' && argv[i + 1]) args.dir = argv[++i];
    else if (a === '--github' && argv[i + 1]) args.github = argv[++i];
    else if (a === '--category' && argv[i + 1]) args.category = argv[++i];
    else if (a === '--help' || a === '-h') args.help = true;
  }
  return args;
}

function safeGit(dir, gitArgs) {
  try {
    return execFileSync('git', ['-C', dir, ...gitArgs], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();
  } catch {
    return '';
  }
}

function sanitizeGitUrl(raw) {
  if (!raw) return null;
  if (raw.startsWith('git@github.com:')) {
    return 'https://github.com/' + raw.slice('git@github.com:'.length).replace(/\.git$/, '');
  }
  if (/^https?:\/\//i.test(raw)) {
    // Strip any embedded userinfo credentials before saving
    try {
      const u = new URL(raw);
      u.username = '';
      u.password = '';
      return u.href.replace(/\.git$/, '');
    } catch {
      return null;
    }
  }
  return null;
}

async function discoverLocal(targetDir, category) {
  const resolved = path.resolve(targetDir);
  if (!fs.existsSync(resolved) || !fs.statSync(resolved).isDirectory()) {
    throw new Error(`Directory does not exist: ${resolved}`);
  }

  let name = path.basename(resolved);
  let description = 'Imported from local repository (pending manual review).';
  let version = 'Unknown';
  let liveUrl = null;
  const stack = new Set();

  const pkgPath = path.join(resolved, 'package.json');
  if (fs.existsSync(pkgPath)) {
    const pkg = JSON.parse(fs.readFileSync(pkgPath, 'utf8'));
    if (pkg.name) name = String(pkg.name);
    if (pkg.description) description = String(pkg.description);
    if (pkg.version) version = String(pkg.version);
    if (pkg.homepage && /^https?:\/\//i.test(pkg.homepage)) liveUrl = pkg.homepage;
    const deps = { ...pkg.dependencies, ...pkg.devDependencies };
    for (const dep of Object.keys(deps || {}).slice(0, 8)) {
      stack.add(dep);
    }
  }

  if (fs.existsSync(path.join(resolved, 'tsconfig.json'))) stack.add('TypeScript');
  if (fs.existsSync(path.join(resolved, 'pyproject.toml')) || fs.existsSync(path.join(resolved, 'requirements.txt'))) {
    stack.add('Python');
  }

  const readmeCandidates = ['README.md', 'readme.md', 'README.MD'];
  let readmeSnippet = '';
  for (const file of readmeCandidates) {
    const p = path.join(resolved, file);
    if (fs.existsSync(p)) {
      const raw = fs.readFileSync(p, 'utf8');
      if (hasPotentialSecret(raw)) {
        throw new Error(`Refused to import ${file}: potential secret/token detected!`);
      }
      readmeSnippet = raw.slice(0, 1200);
      break;
    }
  }

  const remoteRaw = safeGit(resolved, ['remote', 'get-url', 'origin']);
  const githubUrl = sanitizeGitUrl(remoteRaw);
  const lastCommitDate = safeGit(resolved, ['log', '-1', '--format=%cs']) || 'Unknown';
  const firstCommitDate = safeGit(resolved, ['log', '--reverse', '--format=%cs'])?.split('\n')[0] || 'Unknown';

  return {
    title: name,
    slug: slugify(name),
    description,
    category: category || 'Uncategorized',
    version,
    createdDate: firstCommitDate,
    updatedDate: lastCommitDate,
    githubUrl,
    liveUrl,
    stack: Array.from(stack),
    readmeSnippet,
    sourceLabel: `Local directory: ${resolved}`,
  };
}

async function discoverGitHub(repoRef, category) {
  if (!/^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+$/.test(repoRef)) {
    throw new Error('Invalid --github format. Expected owner/repo.');
  }
  const apiUrl = `https://api.github.com/repos/${repoRef}`;
  const res = await fetch(apiUrl, {
    headers: { Accept: 'application/vnd.github+json', 'User-Agent': 'nams-wired-discovery' },
  });
  if (!res.ok) {
    throw new Error(`GitHub API error (${res.status}) for ${repoRef}. Only public repos are supported.`);
  }
  const repo = await res.json();
  if (repo.private) {
    throw new Error('Refusing private repository.');
  }

  let readmeSnippet = '';
  const readmeRes = await fetch(`${apiUrl}/readme`, {
    headers: { Accept: 'application/vnd.github.raw+json', 'User-Agent': 'nams-wired-discovery' },
  });
  if (readmeRes.ok) {
    const raw = await readmeRes.text();
    if (hasPotentialSecret(raw)) {
      throw new Error('Refused README import: potential secret/token detected!');
    }
    readmeSnippet = raw.slice(0, 1200);
  }

  return {
    title: repo.name,
    slug: slugify(repo.name),
    description: repo.description || 'Imported from public GitHub repository (pending review).',
    category: category || 'Web Application',
    version: 'Unknown',
    createdDate: repo.created_at ? repo.created_at.slice(0, 10) : 'Unknown',
    updatedDate: repo.pushed_at ? repo.pushed_at.slice(0, 10) : 'Unknown',
    githubUrl: repo.html_url,
    liveUrl: repo.homepage && /^https?:\/\//i.test(repo.homepage) ? repo.homepage : null,
    stack: repo.language ? [repo.language] : [],
    readmeSnippet,
    sourceLabel: `Public GitHub repo: ${repoRef}`,
  };
}

function writeDraftMarkdown(meta) {
  const outDir = path.resolve(process.cwd(), 'src/content/projects');
  fs.mkdirSync(outDir, { recursive: true });
  const outPath = path.join(outDir, `${meta.slug}.draft.md`);

  const stackYaml = meta.stack.length
    ? `[${meta.stack.map((s) => JSON.stringify(s)).join(', ')}]`
    : '["Unknown"]';

  const content = `---
title: ${JSON.stringify(meta.title)}
slug: ${JSON.stringify(meta.slug)}
description: ${JSON.stringify(meta.description)}
category: ${JSON.stringify(meta.category)}
status: "Unknown"
stack: ${stackYaml}
screenshots:
  - src: "/assets/projects/placeholder-screen.svg"
    alt: ${JSON.stringify(meta.title + ' preview')}
    caption: "Draft preview — replace with verified screenshot before publishing."
version: ${JSON.stringify(meta.version)}
createdDate: ${JSON.stringify(meta.createdDate)}
updatedDate: ${JSON.stringify(meta.updatedDate)}
githubUrl: ${meta.githubUrl ? JSON.stringify(meta.githubUrl) : 'null'}
liveUrl: ${meta.liveUrl ? JSON.stringify(meta.liveUrl) : 'null'}
features:
  - "Draft entry — review and list verified features"
architecture: "Extracted automatically from ${meta.sourceLabel}. Review before publishing."
timeline:
  - date: ${JSON.stringify(meta.createdDate)}
    note: "Discovered via scripts/discover-projects.mjs"
changelog: []
knownIssues:
  - "Pending manual review (draft: true)"
devNotes: "Auto-generated draft. Inspect all fields, remove '.draft' or set draft: false to publish."
relatedProjects: []
featured: false
draft: true
needsReview: true
order: 50
---

## Extracted README Preview (Review Before Publishing)

${meta.readmeSnippet || '_No README content extracted._'}
`;

  fs.writeFileSync(outPath, content, 'utf8');
  return outPath;
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  if (args.help || (!args.dir && !args.github)) {
    console.log(`NAM'S WIRED — Project Discovery Script
Usage:
  node scripts/discover-projects.mjs --dir <authorized-local-path> [--category "Web Application"]
  node scripts/discover-projects.mjs --github <owner/repo> [--category "Developer Tools"]

Notes:
  - Writes a DRAFT file with draft: true & needsReview: true in src/content/projects/
  - Automatically skips secrets/.env and aborts if secret patterns are detected.`);
    process.exit(args.help ? 0 : 1);
  }

  const meta = args.dir
    ? await discoverLocal(args.dir, args.category)
    : await discoverGitHub(args.github, args.category);

  const outPath = writeDraftMarkdown(meta);
  console.log(`Draft created: ${outPath}`);
  console.log('Review the file carefully, verify no sensitive info is included, then set `draft: false` and `needsReview: false` to publish.');
}

main().catch((err) => {
  console.error('Discovery failed:', err.message);
  process.exit(1);
});
