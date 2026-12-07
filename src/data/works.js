// Site data loader.
// The editable data lives in JSON files managed from the dashboard (Pages CMS, see .pages.yml):
//   src/content/works/*.json  -> one file per work
//   src/data/site.json        -> contact info + socials
//   src/data/clients.json     -> client logos
// Do not add numbers, clients or stats that Abdulrahman did not provide.
import siteData from './site.json';
import clientsData from './clients.json';

const files = import.meta.glob('../content/works/*.json', { eager: true, import: 'default' });

const clean = (v) => (typeof v === 'string' ? v.trim() : v);
const list = (v) => (Array.isArray(v) ? v.filter((x) => x !== null && x !== undefined && x !== '') : []);

export const works = Object.entries(files)
  .map(([path, w]) => {
    const slug = clean(w.slug) || path.split('/').pop().replace(/\.json$/, '');
    const orientation = w.orientation === 'h' ? 'h' : 'v';
    const ratio = Number(w.ratio) || (orientation === 'h' ? 16 / 9 : 9 / 16);
    const thumb = clean(w.thumb) || '';
    return {
      ...w,
      slug,
      orientation,
      ratio,
      thumb,
      order: Number(w.order) || 999,
      published: w.published !== false,
      featured: w.featured === true,
      filters: list(w.filters),
      skills: list(w.skills),
      ticker: list(w.ticker).length ? list(w.ticker) : [w.title],
      color: clean(w.color) || '#FFC42E',
      ink: clean(w.ink) || '#151312',
      clip: clean(w.clip) ? { src: clean(w.clip), poster: clean(w.clipPoster) || thumb } : null,
      slides: list(w.slides)
        .filter((s) => s && s.video)
        .map((s) => ({ src: s.video, poster: s.poster || '', w: Number(s.w) || 0, h: Number(s.h) || 0 })),
      gallery: list(w.gallery)
        .filter((s) => s && s.video)
        .map((s) => ({ src: s.video, poster: s.poster || '' })),
      frames: list(w.frames),
    };
  })
  .filter((w) => w.published)
  .sort((a, b) => a.order - b.order);

// empty lists behave like "not set" in the templates
works.forEach((w) => {
  if (!w.slides.length) w.slides = null;
  if (!w.gallery.length) w.gallery = null;
  if (!w.frames.length) w.frames = null;
});

// Works hidden from the site (kept on disk with a reason, see "excludedReason")
export const excluded = Object.values(files)
  .filter((w) => w.published === false)
  .map((w) => ({ title: w.title, reason: w.excludedReason || '' }));

// ---------- Posts & animated carousels ----------
const postFiles = import.meta.glob('../content/posts/*.json', { eager: true, import: 'default' });
const allPosts = Object.entries(postFiles)
  .map(([path, p]) => ({
    ...p,
    id: path.split('/').pop().replace(/\.json$/, ''),
    order: Number(p.order) || 999,
    ratio: Number(p.ratio) || 0.8,
    featured: p.featured === true,
    slides: list(p.slides).filter((s) => s && s.src),
  }))
  .filter((p) => p.published !== false && p.slides.length)
  .sort((a, b) => a.order - b.order);
export const carousels = allPosts.filter((p) => p.kind === 'motion');
export const posts = allPosts.filter((p) => p.kind !== 'motion');

// ---------- Reels (my own edited reels) ----------
const reelFiles = import.meta.glob('../content/reels/*.json', { eager: true, import: 'default' });
export const reels = Object.entries(reelFiles)
  .map(([path, r]) => ({
    ...r,
    id: path.split('/').pop().replace(/\.json$/, ''),
    order: Number(r.order) || 999,
    ratio: Number(r.ratio) || 9 / 16,
    featured: r.featured === true,
  }))
  .filter((r) => r.published !== false && r.video)
  .sort((a, b) => a.order - b.order);

// Home page shows the highlights only; each section's own page shows everything.
// Sign is the hero feature on home, so it is left out of the home grid (no repeats).
const pick = (arr, n) => { const f = arr.filter((x) => x.featured); return (f.length ? f : arr).slice(0, n); };
export const clientWorks = works.filter((w) => !w.personal);
export const personalWorks = works.filter((w) => w.personal);
// home order: "homeOrder" (dashboard field) first, then the normal order
const byHome = (a, b) => (Number(a.homeOrder) || 99) - (Number(b.homeOrder) || 99) || a.order - b.order;
export const homeWorks = pick(clientWorks.filter((w) => w.slug !== 'sign'), 4).sort(byHome);
export const homeCarousels = pick(carousels, 3);
export const homePosts = pick(posts, 3);
export const homeReels = pick(reels, 3);

export const clients = list(clientsData.clients);

const allFilters = [
  { id: 'all', label: 'الكل' },
  { id: 'ads', label: 'إعلانات' },
  { id: 'stories', label: 'قصص مشاريع' },
  { id: 'ui', label: 'واجهات' },
  { id: 'logos', label: 'شعارات' },
  { id: 'reels', label: 'ريلز' },
];
// a filter only shows when at least one work sits under it (no empty filters)
export const filters = allFilters.filter((f) => f.id === 'all' || works.some((w) => w.filters.includes(f.id)));

export const site = {
  name: siteData.name,
  nameEn: siteData.nameEn,
  handle: siteData.handle,
  whatsapp: clean(siteData.whatsapp) || '',
  email: clean(siteData.email) || '',
  socials: list(siteData.socials),
};
