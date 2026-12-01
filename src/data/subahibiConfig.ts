import assetData from './subahibi-assets.json';

export type AtmosphereId =
  | 'wonderful-everyday'
  | 'down-the-rabbit-hole'
  | 'its-my-own-invention'
  | 'looking-glass-insects';

export interface AtmosphereMeta {
  id: AtmosphereId;
  label: string;
  japaneseLabel: string;
  timeWindow: string;
  description: string;
  pageBg: string;
  bannerBg: string;
  todaySkyImg: string;
  todaySkyCaption: string;
  footerPanorama: string;
  headerChar: string;
  headerCharName: string;
  sidebarChar: string;
  sidebarCharName: string;
}

export const CHARACTER_SLOTS = [
  {
    id: 'yuki',
    name: 'Minakami Yuki',
    jpName: '水上 由岐',
    sprite: '/assets/subahibi/characters/yuki-slot.svg',
    portrait: '/assets/subahibi/portraits/yuki-portrait.svg',
    role: 'Header & VN Guide (Original Replacement Slot)',
  },
  {
    id: 'ayana',
    name: 'Otonashi Ayana',
    jpName: '音無 彩名',
    sprite: '/assets/subahibi/characters/ayana-slot.svg',
    portrait: '/assets/subahibi/portraits/ayana-portrait.svg',
    role: 'Right Sidebar & Rooftop Observer (Original Replacement Slot)',
  },
  {
    id: 'zakuro',
    name: 'Takashima Zakuro',
    jpName: '高島 ざくろ',
    sprite: '/assets/subahibi/characters/zakuro-slot.svg',
    portrait: '/assets/subahibi/portraits/zakuro-portrait.svg',
    role: 'VN Mode & Archive Reflection (Original Replacement Slot)',
  },
  {
    id: 'tsukasa',
    name: 'Wakatsuki Tsukasa',
    jpName: '若槻 司',
    sprite: '/assets/subahibi/characters/tsukasa-slot.svg',
    portrait: '/assets/subahibi/portraits/tsukasa-portrait.svg',
    role: 'Morning Sky Companion (Original Replacement Slot)',
  },
  {
    id: 'kagami',
    name: 'Wakatsuki Kagami',
    jpName: '若槻 鏡',
    sprite: '/assets/subahibi/characters/kagami-slot.svg',
    portrait: '/assets/subahibi/portraits/kagami-portrait.svg',
    role: 'Archive Custodian (Original Replacement Slot)',
  },
] as const;

export const ATMOSPHERES: Record<AtmosphereId, AtmosphereMeta> = {
  'wonderful-everyday': {
    id: 'wonderful-everyday',
    label: 'Wonderful Everyday',
    japaneseLabel: '素晴らしき日々',
    timeWindow: '05:00–09:59 (Morning)',
    description: 'Peaceful morning sky, soft ivory panels, sunflowers & gentle sunlight.',
    pageBg: '/assets/subahibi/backgrounds/sky-morning-forest.webp',
    bannerBg: '/assets/subahibi/banners/tokyo-sky-terrace-banner.webp',
    todaySkyImg: '/assets/subahibi/thumbnails/sunflowers-summer-sky-thumb.webp',
    todaySkyCaption: 'Morning Light & Sunflowers',
    footerPanorama: '/assets/subahibi/banners/sunflowers-summer-sky-banner.webp',
    headerChar: '/assets/subahibi/characters/yuki-slot.svg',
    headerCharName: 'Minakami Yuki (Replacement Slot)',
    sidebarChar: '/assets/subahibi/characters/ayana-slot.svg',
    sidebarCharName: 'Otonashi Ayana (Replacement Slot)',
  },
  'down-the-rabbit-hole': {
    id: 'down-the-rabbit-hole',
    label: 'Down the Rabbit-Hole',
    japaneseLabel: '月と兎の物語',
    timeWindow: '10:00–15:59 (Summer Daylight)',
    description: 'Bright azure summer sky, towering white clouds, rooftop breeze.',
    pageBg: '/assets/subahibi/backgrounds/sky-summer-clouds-2.webp',
    bannerBg: '/assets/subahibi/banners/tokyo-rooftop-blue-sky-banner.webp',
    todaySkyImg: '/assets/subahibi/thumbnails/sky-summer-clouds-2-thumb.webp',
    todaySkyCaption: 'Summer Cumulus Over Rooftop',
    footerPanorama: '/assets/subahibi/banners/sky-cumulus-daylight-banner.webp',
    headerChar: '/assets/subahibi/characters/yuki-slot.svg',
    headerCharName: 'Minakami Yuki (Replacement Slot)',
    sidebarChar: '/assets/subahibi/characters/tsukasa-slot.svg',
    sidebarCharName: 'Wakatsuki Tsukasa (Replacement Slot)',
  },
  'looking-glass-insects': {
    id: 'looking-glass-insects',
    label: 'Looking-glass Insects',
    japaneseLabel: '鏡の中の虫',
    timeWindow: '16:00–19:59 (Sunset)',
    description: 'Warm amber sunset, silhouetted rooftop wires, muted purple dusk.',
    pageBg: '/assets/subahibi/backgrounds/sunset-clouds-japan-2.webp',
    bannerBg: '/assets/subahibi/banners/sunset-clouds-japan-1-banner.webp',
    todaySkyImg: '/assets/subahibi/thumbnails/sunset-clouds-japan-1-thumb.webp',
    todaySkyCaption: 'Amber & Violet Dusk Sky',
    footerPanorama: '/assets/subahibi/banners/sunset-clouds-japan-1-banner.webp',
    headerChar: '/assets/subahibi/characters/zakuro-slot.svg',
    headerCharName: 'Takashima Zakuro (Replacement Slot)',
    sidebarChar: '/assets/subahibi/characters/ayana-slot.svg',
    sidebarCharName: 'Otonashi Ayana (Replacement Slot)',
  },
  'its-my-own-invention': {
    id: 'its-my-own-invention',
    label: "It's My Own Invention",
    japaneseLabel: '僕自身の発明',
    timeWindow: '20:00–04:59 (Overcast / Night)',
    description: 'Overcast clouds, Tokyo night lights, muted slate-blue distortion.',
    pageBg: '/assets/subahibi/backgrounds/tokyo-night-skyline.webp',
    bannerBg: '/assets/subahibi/banners/overcast-sky-japan-banner.webp',
    todaySkyImg: '/assets/subahibi/thumbnails/overcast-sky-japan-thumb.webp',
    todaySkyCaption: 'Overcast Horizon & Night',
    footerPanorama: '/assets/subahibi/banners/overcast-sky-japan-banner.webp',
    headerChar: '/assets/subahibi/characters/ayana-slot.svg',
    headerCharName: 'Otonashi Ayana (Replacement Slot)',
    sidebarChar: '/assets/subahibi/characters/kagami-slot.svg',
    sidebarCharName: 'Wakatsuki Kagami (Replacement Slot)',
  },
};

export const ATMOSPHERE_LIST: AtmosphereMeta[] = Object.values(ATMOSPHERES);

export const VN_SCENES = [
  {
    id: 'rooftop-morning',
    bg: '/assets/subahibi/backgrounds/tokyo-sky-terrace.webp',
    char: '/assets/subahibi/characters/yuki-slot.svg',
    speaker: 'Minakami Yuki (Slot)',
    text: 'Welcome to my little corner of the Wired. Up here on the rooftop, even an ordinary Tuesday feels worth remembering.',
  },
  {
    id: 'summer-clouds',
    bg: '/assets/subahibi/backgrounds/sky-summer-clouds-2.webp',
    char: '/assets/subahibi/characters/yuki-slot.svg',
    speaker: 'Namu (Webmaster)',
    text: 'Every project is a fragment of an ordinary day — small utilities, late-night bots, and experiments left behind like notes in a desk.',
  },
  {
    id: 'classroom-afternoon',
    bg: '/assets/subahibi/backgrounds/japanese-classroom-1.webp',
    char: '/assets/subahibi/characters/zakuro-slot.svg',
    speaker: 'Takashima Zakuro (Slot)',
    text: 'Some things disappear from the Internet. Others remain — quietly waiting on a static page with a blue sky header.',
  },
  {
    id: 'sunset-wires',
    bg: '/assets/subahibi/backgrounds/sunset-clouds-japan-1.webp',
    char: '/assets/subahibi/characters/ayana-slot.svg',
    speaker: 'Otonashi Ayana (Slot)',
    text: 'Look at how the evening light catches the rooftop wires. Between 2008 and today, the world changed faster than we noticed.',
  },
  {
    id: 'sunflower-sanctuary',
    bg: '/assets/subahibi/backgrounds/sunflowers-summer-sky.webp',
    char: '/assets/subahibi/characters/tsukasa-slot.svg',
    speaker: 'Namu (Webmaster)',
    text: 'Perhaps this little website is enough. Thank you for visiting NAM\'S WIRED — Wonderful Everyday Edition.',
  },
];

export const SUBAHIBI_BADGES = [
  { src: '/assets/subahibi/badges/wonderful-everyday.svg', alt: '素晴らしき日々 Wonderful Everyday 88x31 badge', href: '/wonderful-everyday' },
  { src: '/assets/subahibi/badges/rabbit-hole.svg', alt: 'Down the Rabbit-Hole 88x31 badge', href: '/projects' },
  { src: '/assets/subahibi/badges/my-own-invention.svg', alt: "It's My Own Invention 88x31 badge", href: '/lab' },
  { src: '/assets/subahibi/badges/looking-glass.svg', alt: 'Looking-glass Insects 88x31 badge', href: '/archive' },
  { src: '/assets/subahibi/badges/rooftop-2010.svg', alt: 'Rooftop 2010 Personal Homepage badge', href: '/about' },
];

export const SCENERY_LIST = assetData.scenery;
export const UNAUTHORIZED_SLOTS = assetData.unauthorizedOfficialSlots;
