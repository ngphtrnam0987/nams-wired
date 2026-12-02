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
  bannerMid: string;
  bannerRight: string;
  welcomeCg: string;
  welcomeCaption: string;
  welcomeSpeaker: string;
  todaySkyImg: string;
  todaySkyCaption: string;
  footerPanorama: string;
  headerChar: string;
  headerCharName: string;
  sidebarChar: string;
  sidebarCharName: string;
  sidebarQuote: string;
}

export const CHARACTER_SLOTS = [
  {
    id: 'yuki',
    name: 'Minakami Yuki',
    jpName: '水上 由岐',
    sprite: '/assets/subahibi/characters/yuki-rooftop-sky.webp',
    portrait: '/assets/subahibi/portraits/yuki-rooftop-sky-portrait.webp',
    cg: '/assets/subahibi/cgs/yuki-clover-sky.webp',
    role: 'Sky Rooftop Observer & Site Guide',
  },
  {
    id: 'ayana',
    name: 'Otonashi Ayana',
    jpName: '音無 彩名',
    sprite: '/assets/subahibi/characters/ayana-corridor.webp',
    portrait: '/assets/subahibi/portraits/ayana-corridor-portrait.webp',
    cg: '/assets/subahibi/cgs/ayana-night-rooftop.webp',
    role: 'Night Sky & Classroom Witness',
  },
  {
    id: 'zakuro',
    name: 'Takashima Zakuro',
    jpName: '高島 ざくろ',
    sprite: '/assets/subahibi/characters/zakuro-sunset-rooftop.webp',
    portrait: '/assets/subahibi/portraits/zakuro-sunset-rooftop-portrait.webp',
    cg: '/assets/subahibi/cgs/zakuro-sunset-rooftop.webp',
    role: 'Dusk Rooftop & Memory Keeper',
  },
  {
    id: 'kimika',
    name: 'Tachibana Kimika',
    jpName: '橘 希実香',
    sprite: '/assets/subahibi/characters/kimika-sky.webp',
    portrait: '/assets/subahibi/portraits/kimika-sky-portrait.webp',
    cg: '/assets/subahibi/cgs/kimika-sky.webp',
    role: 'Cyan Daylight Companion',
  },
  {
    id: 'twins',
    name: 'Kagami & Tsukasa',
    jpName: '若槻 鏡・司',
    sprite: '/assets/subahibi/characters/kagami-tsukasa-sky.webp',
    portrait: '/assets/subahibi/portraits/kagami-tsukasa-sky-portrait.webp',
    cg: '/assets/subahibi/cgs/kagami-tsukasa-sky.webp',
    role: 'Summer Horizon Custodians',
  },
  {
    id: 'yuki-piano',
    name: 'Yuki (Piano)',
    jpName: '水上 由岐・奏',
    sprite: '/assets/subahibi/characters/yuki-piano-amber.webp',
    portrait: '/assets/subahibi/portraits/yuki-piano-amber-portrait.webp',
    cg: '/assets/subahibi/cgs/yuki-piano-amber.webp',
    role: 'BGM & Evening Melodies',
  },
] as const;

export const ATMOSPHERES: Record<AtmosphereId, AtmosphereMeta> = {
  'wonderful-everyday': {
    id: 'wonderful-everyday',
    label: 'Wonderful Everyday',
    japaneseLabel: '素晴らしき日々',
    timeWindow: '05:00–09:59 (Daytime Morning)',
    description: 'Clear summer sky, white clover meadow, blue clouds & Yuki.',
    pageBg: '/assets/subahibi/backgrounds/subahibi-yuki-clover-sky.webp',
    bannerBg: '/assets/subahibi/banners/subahibi-subahibi-hero-logo-banner.webp',
    bannerMid: '/assets/subahibi/cgs/yuki-wind-clouds.webp',
    bannerRight: '/assets/subahibi/characters/yuki-rooftop-sky.webp',
    welcomeCg: '/assets/subahibi/cgs/yuki-clover-sky.webp',
    welcomeCaption: '白詰草と夏空 — White clover & summer sky',
    welcomeSpeaker: '水上 由岐 / Namu (Webmaster)',
    todaySkyImg: '/assets/subahibi/thumbnails/subahibi-yuki-clover-sky-thumb.webp',
    todaySkyCaption: 'Morning Sky & Clover Field',
    footerPanorama: '/assets/subahibi/banners/subahibi-yuki-clover-sky-banner.webp',
    headerChar: '/assets/subahibi/portraits/yuki-rooftop-sky-portrait.webp',
    headerCharName: 'Minakami Yuki',
    sidebarChar: '/assets/subahibi/characters/yuki-rooftop-sky.webp',
    sidebarCharName: 'Minakami Yuki',
    sidebarQuote: '"Look up. The summer clouds never repeat the same shape twice."',
  },
  'down-the-rabbit-hole': {
    id: 'down-the-rabbit-hole',
    label: 'Down the Rabbit-Hole',
    japaneseLabel: '月と兎の物語',
    timeWindow: '10:00–15:59 (Summer Daylight)',
    description: 'Deep cobalt sky, towering summer clouds & twin silhouettes.',
    pageBg: '/assets/subahibi/backgrounds/subahibi-kagami-tsukasa-sky.webp',
    bannerBg: '/assets/subahibi/banners/subahibi-kagami-tsukasa-sky-banner.webp',
    bannerMid: '/assets/subahibi/cgs/yuki-rooftop-sky.webp',
    bannerRight: '/assets/subahibi/characters/kimika-sky.webp',
    welcomeCg: '/assets/subahibi/cgs/yuki-wind-clouds.webp',
    welcomeCaption: '屋上と入道雲 — Rooftop wind & towering clouds',
    welcomeSpeaker: '若槻 鏡・司 / Namu (Webmaster)',
    todaySkyImg: '/assets/subahibi/thumbnails/subahibi-kagami-tsukasa-sky-thumb.webp',
    todaySkyCaption: 'Cobalt Noon & Summer Clouds',
    footerPanorama: '/assets/subahibi/banners/subahibi-yuki-wind-clouds-banner.webp',
    headerChar: '/assets/subahibi/portraits/kagami-tsukasa-sky-portrait.webp',
    headerCharName: 'Kagami & Tsukasa',
    sidebarChar: '/assets/subahibi/characters/kimika-sky.webp',
    sidebarCharName: 'Tachibana Kimika',
    sidebarQuote: '"Even an ordinary afternoon feels like a chapter waiting to turn."',
  },
  'looking-glass-insects': {
    id: 'looking-glass-insects',
    label: 'Looking-glass Insects',
    japaneseLabel: '鏡の中の虫',
    timeWindow: '16:00–19:59 (Sunset)',
    description: 'Warm amber sunset, rooftop fence & nostalgic dusk glow.',
    pageBg: '/assets/subahibi/backgrounds/subahibi-yuki-sunset-smile.webp',
    bannerBg: '/assets/subahibi/banners/subahibi-yuki-sunset-smile-banner.webp',
    bannerMid: '/assets/subahibi/cgs/zakuro-sunset-rooftop.webp',
    bannerRight: '/assets/subahibi/characters/yuki-piano-amber.webp',
    welcomeCg: '/assets/subahibi/cgs/yuki-piano-amber.webp',
    welcomeCaption: '夕暮れの屋上 — Amber dusk & quiet melody',
    welcomeSpeaker: '高島 ざくろ / Namu (Webmaster)',
    todaySkyImg: '/assets/subahibi/thumbnails/subahibi-zakuro-sunset-rooftop-thumb.webp',
    todaySkyCaption: 'Amber Sunset & Rooftop Fence',
    footerPanorama: '/assets/subahibi/banners/subahibi-zakuro-sunset-rooftop-banner.webp',
    headerChar: '/assets/subahibi/portraits/yuki-sunset-smile-portrait.webp',
    headerCharName: 'Minakami Yuki (Sunset)',
    sidebarChar: '/assets/subahibi/characters/zakuro-sunset-rooftop.webp',
    sidebarCharName: 'Takashima Zakuro',
    sidebarQuote: '"When evening stains the fence amber, old memories come back."',
  },
  'its-my-own-invention': {
    id: 'its-my-own-invention',
    label: "It's My Own Invention",
    japaneseLabel: '僕自身の発明',
    timeWindow: '20:00–04:59 (Nighttime)',
    description: 'Starry night sky, full moon over rooftop fence & quiet midnight.',
    pageBg: '/assets/subahibi/backgrounds/subahibi-ayana-night-rooftop.webp',
    bannerBg: '/assets/subahibi/banners/subahibi-ayana-night-rooftop-banner.webp',
    bannerMid: '/assets/subahibi/cgs/ayana-corridor.webp',
    bannerRight: '/assets/subahibi/characters/yuki-rooftop-sky.webp',
    welcomeCg: '/assets/subahibi/cgs/ayana-night-rooftop.webp',
    welcomeCaption: '満月と夜空 — Starlit rooftop & full moon',
    welcomeSpeaker: '音無 彩名 / Namu (Webmaster)',
    todaySkyImg: '/assets/subahibi/thumbnails/subahibi-ayana-night-rooftop-thumb.webp',
    todaySkyCaption: 'Starlit Rooftop & Full Moon',
    footerPanorama: '/assets/subahibi/banners/subahibi-ayana-corridor-banner.webp',
    headerChar: '/assets/subahibi/portraits/ayana-night-rooftop-portrait.webp',
    headerCharName: 'Otonashi Ayana',
    sidebarChar: '/assets/subahibi/characters/ayana-corridor.webp',
    sidebarCharName: 'Otonashi Ayana',
    sidebarQuote: '"Every ordinary day leaves a quiet trace beneath the moon."',
  },
};

export const ATMOSPHERE_LIST: AtmosphereMeta[] = Object.values(ATMOSPHERES);

export const VN_SCENES = [
  {
    id: 'clover-morning',
    bg: '/assets/subahibi/cgs/yuki-clover-sky.webp',
    char: '/assets/subahibi/portraits/yuki-clover-sky-portrait.webp',
    speaker: 'Minakami Yuki (水上 由岐)',
    text: 'Welcome to NAM\'S WIRED. Beneath a bright summer sky like this, even an ordinary Tuesday feels worth preserving.',
  },
  {
    id: 'rooftop-breeze',
    bg: '/assets/subahibi/cgs/subahibi-hero-logo.webp',
    char: '/assets/subahibi/portraits/yuki-rooftop-sky-portrait.webp',
    speaker: 'Namu (Webmaster)',
    text: 'Every project here is a fragment of an ordinary day — small utilities, late-night bots, and experiments left behind like notes in a desk.',
  },
  {
    id: 'corridor-afternoon',
    bg: '/assets/subahibi/cgs/ayana-corridor.webp',
    char: '/assets/subahibi/portraits/ayana-corridor-portrait.webp',
    speaker: 'Otonashi Ayana (音無 彩名)',
    text: 'Some things disappear from the Internet. Others remain quietly on a static page with thin blue borders and a summer sky.',
  },
  {
    id: 'sunset-fence',
    bg: '/assets/subahibi/cgs/zakuro-sunset-rooftop.webp',
    char: '/assets/subahibi/portraits/zakuro-sunset-rooftop-portrait.webp',
    speaker: 'Takashima Zakuro (高島 ざくろ)',
    text: 'Look at how the sunset light catches the rooftop chain-link fence. Remember the old web of 2008–2012?',
  },
  {
    id: 'piano-evening',
    bg: '/assets/subahibi/cgs/yuki-piano-amber.webp',
    char: '/assets/subahibi/portraits/yuki-piano-amber-portrait.webp',
    speaker: 'Minakami Yuki (水上 由岐)',
    text: 'Even when the melody fades, the notes stay written in the archive. Let the evening light rest softly on the keys.',
  },
  {
    id: 'moonlit-rooftop',
    bg: '/assets/subahibi/cgs/ayana-night-rooftop.webp',
    char: '/assets/subahibi/portraits/ayana-night-rooftop-portrait.webp',
    speaker: 'Otonashi Ayana (音無 彩名)',
    text: 'Under the full moon and stars, Layer 07 stays awake. Thank you for visiting NAM\'S WIRED — Wonderful Everyday Edition.',
  },
];

export const SUBAHIBI_BADGES = [
  { src: '/assets/subahibi/badges/wonderful-everyday.svg', alt: '素晴らしき日々 Wonderful Everyday 88x31 badge', href: '/wonderful-everyday' },
  { src: '/assets/subahibi/badges/rabbit-hole.svg', alt: 'Down the Rabbit-Hole 88x31 badge', href: '/projects' },
  { src: '/assets/subahibi/badges/my-own-invention.svg', alt: "It's My Own Invention 88x31 badge", href: '/lab' },
  { src: '/assets/subahibi/badges/looking-glass.svg', alt: 'Looking-glass Insects 88x31 badge', href: '/archive' },
  { src: '/assets/subahibi/badges/rooftop-2010.svg', alt: 'Rooftop 2010 Personal Homepage badge', href: '/about' },
];

export const CURATED_ARTWORKS = assetData.curatedLocalPreview ?? [];
export const SCENERY_LIST = assetData.scenery;
export const UNAUTHORIZED_SLOTS = assetData.unauthorizedOfficialSlots;
