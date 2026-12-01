import { getCollection } from 'astro:content';
import profileJson from '../data/profile.json';

export const profile = profileJson;

export const NAV_ITEMS = [
  { label: 'Home', href: '/' },
  { label: 'Projects', href: '/projects' },
  { label: 'Laboratory', href: '/lab' },
  { label: 'Dev Diary', href: '/diary' },
  { label: '2D Corner', href: '/2d' },
  { label: 'Archive', href: '/archive' },
  { label: 'Guestbook', href: '/guestbook' },
  { label: 'About', href: '/about' },
];

export const THEMES = [
  { id: 'vns-classic', label: 'VNS Classic' },
  { id: 'wired-terminal', label: 'Wired Terminal' },
  { id: 'windows-xp', label: 'Windows XP' },
  { id: 'wonderful-everyday', label: 'Wonderful Everyday' },
  { id: 'sakura', label: 'Sakura' },
] as const;

export const BADGES_88X31 = [
  { src: '/assets/badges/nams-wired.svg', alt: "NAM'S WIRED 88x31 badge", href: '/about' },
  { src: '/assets/badges/vnsharing-spirit.svg', alt: 'Forum Spirit 2008-2014 badge', href: '/2d' },
  { src: '/assets/badges/protocol-7.svg', alt: 'Layer 07 Protocol-7 badge', href: '/wired' },
  { src: '/assets/badges/old-internet.svg', alt: 'Old Internet Not A Feed badge', href: '/archive' },
  { src: '/assets/badges/sakura-node.svg', alt: '2D Corner Anime & VN Club badge', href: '/2d' },
  { src: '/assets/badges/astro-powered.svg', alt: 'Astro Static Zero Bloat badge', href: '/about' },
  { src: '/assets/badges/best-viewed-curiosity.svg', alt: 'Best Viewed With Curiosity badge', href: '/' },
  { src: '/assets/badges/valid-html5.svg', alt: 'Clean HTML & A11y Checked badge', href: '/about' },
];

export async function getPublishedProjects() {
  const all = await getCollection('projects');
  return all
    .filter((p) => !p.data.draft)
    .sort((a, b) => (a.data.order ?? 99) - (b.data.order ?? 99) || a.data.title.localeCompare(b.data.title));
}

export async function getProjectStats() {
  const projects = await getPublishedProjects();
  const byCategory = new Map<string, number>();
  const byStatus = new Map<string, number>();

  for (const p of projects) {
    byCategory.set(p.data.category, (byCategory.get(p.data.category) ?? 0) + 1);
    byStatus.set(p.data.status, (byStatus.get(p.data.status) ?? 0) + 1);
  }

  return {
    total: projects.length,
    featured: projects.filter((p) => p.data.featured).length,
    categories: Array.from(byCategory.entries()).sort((a, b) => a[0].localeCompare(b[0])),
    statuses: Array.from(byStatus.entries()).sort((a, b) => b[1] - a[1]),
  };
}

export function statusSlug(status: string): string {
  return status.toLowerCase().replace(/[^a-z0-9]+/g, '-');
}
