#!/usr/bin/env node
/**
 * NAM'S WIRED — Lightweight Content Management CLI
 * Manage projects, diary posts, lab experiments, archive entries, 2D bookmarks, and profile.json.
 */
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const VALID_STATUSES = [
  'Released',
  'Active',
  'In Development',
  'Experimental',
  'On Hold',
  'Archived',
  'Planned',
  'Unknown',
];

function slugify(s) {
  return s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
}

function parseFlags(argv) {
  const flags = {};
  const positional = [];
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a.startsWith('--')) {
      const key = a.slice(2);
      const val = argv[i + 1] && !argv[i + 1].startsWith('--') ? argv[++i] : 'true';
      flags[key] = val;
    } else {
      positional.push(a);
    }
  }
  return { cmd: positional[0], flags };
}

function addProject(flags) {
  const title = flags.title;
  if (!title) throw new Error('--title is required');
  const slug = flags.slug || slugify(title);
  const category = flags.category || 'Uncategorized';
  const status = VALID_STATUSES.includes(flags.status) ? flags.status : 'Unknown';
  const description = flags.description || `${title} project record.`;

  const filePath = path.join(ROOT, 'src/content/projects', `${slug}.md`);
  if (fs.existsSync(filePath)) throw new Error(`Project already exists: ${filePath}`);

  const md = `---
title: ${JSON.stringify(title)}
slug: ${JSON.stringify(slug)}
description: ${JSON.stringify(description)}
category: ${JSON.stringify(category)}
status: ${JSON.stringify(status)}
stack: ["Unknown"]
screenshots:
  - src: "/assets/projects/placeholder-screen.svg"
    alt: ${JSON.stringify(title + ' preview')}
    caption: "Placeholder preview — add verified screenshots when available."
version: "Unknown"
createdDate: "Unknown"
updatedDate: "Unknown"
githubUrl: null
liveUrl: null
features: []
architecture: "Not yet documented."
timeline: []
changelog: []
knownIssues: []
devNotes: "Created via scripts/content-cli.mjs."
relatedProjects: []
featured: false
draft: false
needsReview: false
order: 50
---

## Overview

${description}
`;
  fs.writeFileSync(filePath, md, 'utf8');
  console.log(`Created project: ${filePath}`);
}

function updateStatus(flags) {
  const slug = flags.slug;
  const status = flags.status;
  if (!slug || !status) throw new Error('--slug and --status are required');
  if (!VALID_STATUSES.includes(status)) {
    throw new Error(`Invalid status. Choose one of: ${VALID_STATUSES.join(', ')}`);
  }
  const filePath = path.join(ROOT, 'src/content/projects', `${slug}.md`);
  if (!fs.existsSync(filePath)) throw new Error(`Project file not found: ${filePath}`);
  const raw = fs.readFileSync(filePath, 'utf8');
  const updated = raw.replace(/^status:\s*".*"$/m, `status: ${JSON.stringify(status)}`);
  fs.writeFileSync(filePath, updated, 'utf8');
  console.log(`Updated ${slug} status -> ${status}`);
}

function addDiary(flags) {
  const title = flags.title;
  if (!title) throw new Error('--title is required');
  const slug = flags.slug || slugify(title);
  const lang = ['en', 'vi', 'bilingual'].includes(flags.lang) ? flags.lang : 'en';
  const tags = (flags.tags || 'devlog').split(',').map((t) => t.trim()).filter(Boolean);
  const now = new Date();
  const dateStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')} ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
  const filePath = path.join(ROOT, 'src/content/diary', `${slug}.md`);
  if (fs.existsSync(filePath)) throw new Error(`Diary entry already exists: ${filePath}`);

  const md = `---
title: ${JSON.stringify(title)}
slug: ${JSON.stringify(slug)}
date: ${JSON.stringify(dateStr)}
lang: ${JSON.stringify(lang)}
tags: ${JSON.stringify(tags)}
summary: ${JSON.stringify(flags.summary || title)}
mood: ${JSON.stringify(flags.mood || 'Focused')}
isTemplate: false
---

Write your development log here.
`;
  fs.writeFileSync(filePath, md, 'utf8');
  console.log(`Created diary entry: ${filePath}`);
}

function addArchive(flags) {
  const title = flags.title;
  const year = flags.year || String(new Date().getFullYear());
  if (!title) throw new Error('--title is required');
  const slug = flags.slug || slugify(`${year}-${title}`);
  const filePath = path.join(ROOT, 'src/content/archive', `${slug}.md`);
  if (fs.existsSync(filePath)) throw new Error(`Archive entry already exists: ${filePath}`);

  const md = `---
title: ${JSON.stringify(title)}
slug: ${JSON.stringify(slug)}
year: ${JSON.stringify(year)}
kind: ${JSON.stringify(flags.kind || 'Milestone')}
summary: ${JSON.stringify(flags.summary || title)}
dateLabel: ${JSON.stringify(flags.date || year)}
---

Archived note for ${title}.
`;
  fs.writeFileSync(filePath, md, 'utf8');
  console.log(`Created archive entry: ${filePath}`);
}

function addBookmark(flags) {
  const name = flags.name;
  const url = flags.url;
  if (!name || !url) throw new Error('--name and --url are required');
  const filePath = path.join(ROOT, 'src/data/corner2d.json');
  const data = JSON.parse(fs.readFileSync(filePath, 'utf8'));
  data.bookmarks.push({
    name,
    url,
    category: flags.category || 'Indie Web',
  });
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2) + '\n', 'utf8');
  console.log(`Added bookmark: ${name} -> ${url}`);
}

function updateProfile(flags) {
  const filePath = path.join(ROOT, 'src/data/profile.json');
  const data = JSON.parse(fs.readFileSync(filePath, 'utf8'));
  if (flags.playing) data.owner.currentlyPlaying = flags.playing;
  if (flags.reading) data.owner.currentlyReading = flags.reading;
  if (flags.listening) data.owner.currentlyListening = flags.listening;
  if (flags.status) data.owner.status = flags.status;
  if (flags.bio) data.owner.bio = flags.bio;
  if (flags.github) data.owner.githubUrl = flags.github;
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2) + '\n', 'utf8');
  console.log('Updated src/data/profile.json');
}

function main() {
  const { cmd, flags } = parseFlags(process.argv.slice(2));
  if (!cmd || flags.help) {
    console.log(`NAM'S WIRED Content CLI
Commands:
  add-project     --title "Name" --category "Web Application" [--status "Unknown"]
  update-status   --slug "televault" --status "Active"
  add-diary       --title "Log Title" [--lang en|vi|bilingual] [--tags a,b]
  add-archive     --title "Snapshot" --year 2026 [--kind Milestone]
  add-bookmark    --name "Site" --url "https://..." [--category "Indie Web"]
  update-profile  [--playing "..."] [--reading "..."] [--status "..."] [--github "https://..."]`);
    process.exit(0);
  }

  switch (cmd) {
    case 'add-project':
      addProject(flags);
      break;
    case 'update-status':
      updateStatus(flags);
      break;
    case 'add-diary':
      addDiary(flags);
      break;
    case 'add-archive':
      addArchive(flags);
      break;
    case 'add-bookmark':
      addBookmark(flags);
      break;
    case 'update-profile':
      updateProfile(flags);
      break;
    default:
      throw new Error(`Unknown command: ${cmd}`);
  }
}

try {
  main();
} catch (err) {
  console.error('Content CLI error:', err.message);
  process.exit(1);
}
