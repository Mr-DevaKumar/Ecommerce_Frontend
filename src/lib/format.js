export const money = (n) =>
  new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(Number(n || 0));

export const dateTime = (d) =>
  new Date(d).toLocaleString('en-IN', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });

export const slugify = (s) =>
  s.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

export const STATUS_STYLES = {
  pending: 'bg-amber-100 text-amber-700',
  paid: 'bg-emerald-100 text-emerald-700',
  processing: 'bg-blue-100 text-blue-700',
  shipped: 'bg-sky-100 text-sky-700',
  delivered: 'bg-emerald-100 text-emerald-700',
  cancelled: 'bg-rose-100 text-rose-700',
  failed: 'bg-rose-100 text-rose-700',
  refunded: 'bg-slate-200 text-slate-700',
};

export const ORDER_STATUSES = ['pending', 'paid', 'processing', 'shipped', 'delivered', 'cancelled'];
// Statuses an admin may set by hand ('paid' only ever comes from a verified payment)
export const EDITABLE_STATUSES = ['processing', 'shipped', 'delivered', 'cancelled'];

/** Turn a Google Drive share link into a displayable image URL (mirrors the server's rule). Returns '' if not a Drive link. */
export function driveImageUrl(link) {
  try {
    const u = new URL(String(link || '').trim());
    if (u.protocol !== 'https:' || !['drive.google.com', 'docs.google.com'].includes(u.hostname)) return '';
    const id = u.pathname.match(/\/d\/([A-Za-z0-9_-]+)/)?.[1] || u.searchParams.get('id');
    return id && /^[A-Za-z0-9_-]{10,}$/.test(id) ? `https://drive.google.com/thumbnail?id=${id}&sz=w1000` : '';
  } catch { return ''; }
}

// On-brand placeholder (inline SVG, no network request): soft grey panel with a bauble
const PLACEHOLDER_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 500">
<rect width="400" height="500" fill="#f4f4f4"/>
<g transform="translate(200 235)">
<rect x="-14" y="-92" width="28" height="22" rx="3" fill="#d9a21b"/>
<path d="M0 -92 q0 -26 22 -26" fill="none" stroke="#9a9a9a" stroke-width="3"/>
<circle r="66" fill="#d12a35"/>
<ellipse cx="-22" cy="-24" rx="14" ry="22" fill="#fff" opacity=".28" transform="rotate(25 -22 -24)"/>
<path d="M-66 6 Q0 34 66 6" fill="none" stroke="#f0b429" stroke-width="5" stroke-dasharray="2 10" stroke-linecap="round"/>
</g>
<text x="200" y="372" text-anchor="middle" font-family="Arial, sans-serif" font-size="14" letter-spacing="4" fill="#9a9a9a">IMAGE COMING SOON</text>
</svg>`;
export const FALLBACK_IMG = `data:image/svg+xml;utf8,${encodeURIComponent(PLACEHOLDER_SVG)}`;

// Suggested categories (admins pick from these in the product form; custom ones are still allowed)
export const SUGGESTED_CATEGORIES = [
  'Christmas Tree', 'Decorations', 'Wreath & Garland', 'Nativity Set', 'Lights',
  'Lanterns', 'Candles', 'Mugs', 'Accessories', 'Kids', 'Gifts',
];
/** Smaller version of a Google Drive thumbnail URL (cards don't need the full 1000px image). */
export function thumb(url, width = 520) {
  if (!url) return url;
  return url.includes('drive.google.com/thumbnail') ? url.replace(/sz=w\d+/, `sz=w${width}`) : url;
}