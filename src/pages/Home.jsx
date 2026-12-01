import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Truck, ShieldCheck, Gem, PackageCheck, ArrowRight } from 'lucide-react';
import { api } from '../lib/api';
import { img } from '../lib/images';
import { money } from '../lib/format';
import { STORE_NAME } from '../lib/env';
import { FREE_SHIPPING_ABOVE } from '../lib/pricing';
import Reveal from '../components/Reveal';
import HeroSlider from '../components/HeroSlider';
import ProductCarousel from '../components/ProductCarousel';
import Mascot from '../components/Mascot';
import {
  Marquee, Departments, SaleBanner, ShopTheRoom, InspirationCarousel, FloatingInspiration, QuoteSlider,
} from '../components/HomeSections';

const SAMPLE = 50;

const SLIDES = [
  { image: img('hero-1'), eyebrow: 'The Christmas Edit', title: 'Deck the Halls', lead: 'Deck the', accent: 'Halls', text: 'Trees, lights and ornaments chosen to make your home glow, from dealers we trust.', cta: 'Shop the collection', to: '/shop?sort=newest', position: 'center 55%' },
  { image: img('atelier'), eyebrow: 'Gifts & Glow', title: 'Gifts Worth Unwrapping', lead: 'Gifts worth', accent: 'unwrapping', text: 'Thoughtful presents for everyone on your list, beautifully chosen and ready to give.', cta: 'Shop gifts', to: '/shop?search=gift', position: 'center 50%' },
  { image: img('gal-6'), eyebrow: 'Cosy Season', title: 'Warm Winter Evenings', lead: 'Warm winter', accent: 'evenings', text: 'Candles, cosy décor and quiet moments by the fire, the season slowed right down.', cta: 'Shop the season', to: '/shop', position: 'center 45%' },
  { image: img('color-1'), eyebrow: 'Little Details', title: 'Sparkle in Every Detail', lead: 'Sparkle in every', accent: 'detail', text: 'Baubles, lights and keepsakes that turn into family traditions.', cta: 'Shop the details', to: '/shop', position: 'center 40%' },
];

const ICONS = [
  ['icon-1', 'Rovaniemi', 'Snow-globe magic', '/shop?sort=newest'],
  ['icon-2', 'Vienna', 'Markets & mulled wine', '/shop?search=candle'],
  ['icon-3', 'New York', 'Lights in the city', '/shop?search=light'],
  ['icon-4', 'Bethlehem', 'Where it all began', '/shop?search=star'],
];

const PILLS = [
  ['New Arrivals', '/shop?sort=newest'], ['Best Prices', '/shop?sort=price_asc'], ['Sale', '/shop?sale=1'],
  ['Under ₹999', '/shop?max_price=999'], ['Premium Picks', '/shop?sort=price_desc'], ['Gift Ideas', '/shop?search=gift'],
];

const COLOR_CARDS = [
  ['color-1', 'Pure Joy', 'Sparkle in every detail.', 'bg-[#8c3a3a]', '/shop?sort=newest'],
  ['color-2', 'Warm Glow', 'Candlelight and cosy evenings.', 'bg-[#33503f]', '/shop?search=candle'],
  ['color-3', 'Soft Snow', 'Quiet, bright and beautiful.', 'bg-sand', '/shop?sort=price_desc'],
];

const VALUES = [
  [Truck, 'Free shipping', `On orders over ${money(FREE_SHIPPING_ABOVE)}.`],
  [ShieldCheck, 'Secure checkout', 'Encrypted payments via Razorpay.'],
  [Gem, 'Trusted dealers', 'Every product names its seller.'],
  [PackageCheck, 'Track every order', 'Follow your parcel from your account.'],
];

const STRIP = ['MERRY CHRISTMAS', 'HAPPY HOLIDAYS', "SEASON'S GREETINGS", 'JOY TO THE WORLD', 'PEACE & LOVE', 'WINTER WONDERLAND'];

function ImageCard({ image, eyebrow, title, cta, to, className = '', big = false }) {
  return (
    <Link to={to} className={`group relative block overflow-hidden ${className}`}>
      <img src={image} alt="" loading="lazy" decoding="async" className="absolute inset-0 h-full w-full object-cover transition-transform duration-[900ms] ease-out transform-gpu group-hover:scale-[1.06]" />
      <div className="absolute inset-0 bg-black/30 transition group-hover:bg-black/45" />
      <div className={`absolute text-white [text-shadow:0_1px_18px_rgba(0,0,0,.55)] ${big ? 'left-6 top-6 sm:left-8 sm:top-8' : 'inset-0 flex flex-col items-center justify-center text-center'}`}>
        {eyebrow && <p className="mb-2 text-[10px] uppercase tracking-[0.2em] text-white/85">{eyebrow}</p>}
        <p className={`font-normal leading-[1.05] ${big ? 'max-w-[11ch] text-4xl sm:text-5xl' : 'text-3xl sm:text-4xl'}`}>{title}</p>
        <span className="link-under mt-3 text-[13px]">{cta}</span>
      </div>
    </Link>
  );
}

export default function Home() {
  const [data, setData] = useState({ items: [], total: 0 });
  const [dealers, setDealers] = useState([]);

  useEffect(() => {
    api.get(`/products?limit=${SAMPLE}&sort=newest`).then(setData).catch(() => {});
    api.get('/products/dealers').then(setDealers).catch(() => {});
  }, []);

  const items = data.items;

  const cats = useMemo(() => {
    const map = new Map();
    items.forEach((p) => {
      const e = map.get(p.category) || { name: p.category, count: 0, image: null };
      e.count += 1;
      if (!e.image && p.image_url) e.image = p.image_url;
      map.set(p.category, e);
    });
    return [...map.values()].slice(0, 8);
  }, [items]);

  const spotlightTabs = useMemo(() => [
    { label: 'New in' },
    ...cats.slice(0, 3).map((c) => ({ label: c.name, filter: (p) => p.category === c.name })),
  ], [cats]);

  const essentials = useMemo(
    () => [...items].sort((a, b) => (b.mrp - b.price) / b.mrp - (a.mrp - a.price) / a.mrp),
    [items],
  );
  const essentialTabs = [
    { label: 'Featured' },
    { label: 'On sale', filter: (p) => p.mrp > p.price },
    { label: 'Under ₹999', filter: (p) => Number(p.price) <= 999 },
  ];

  return (
    <div className="page-enter">
      <HeroSlider slides={SLIDES} product={items[0]} />
      <Departments cats={cats} />

      {/* editorial mosaic */}
      <section className="container-luxe pt-20">
        <Reveal zoom className="grid gap-1 md:grid-cols-[1.9fr_1fr] md:grid-rows-2">
          <ImageCard big image={img('mosaic-big')} title="Festive Living, Beautifully Decked" cta="Shop the edit" to="/shop?sort=newest" className="aspect-[4/3] md:row-span-2 md:aspect-auto md:min-h-[520px]" />
          <ImageCard image={img('tile-1')} title="Evergreen Textures" cta="Shop greenery" to="/shop?search=pine" className="aspect-[16/9] md:aspect-auto" />
          <ImageCard image={img('tile-2')} title="Ambient Glow" cta="Shop light" to="/shop?search=light" className="aspect-[16/9] md:aspect-auto" />
        </Reveal>
      </section>

      <ProductCarousel eyebrow="Seasonal Spotlight" title="The Christmas Edit" tabs={spotlightTabs} products={items} />
      <SaleBanner />
      <ProductCarousel eyebrow="Trusted Classics" title="Christmas Essentials" tabs={essentialTabs} products={essentials} />

      {/* brand tradition: Cana the elf wanders, chats and hands out gifts */}
      <section className="cv mt-24 overflow-hidden bg-sand pb-14">
        <div className="container-luxe relative pt-14 text-center">
          <Reveal>
            <p className="eyebrow">The {STORE_NAME} Tradition</p>
            <h2 className="mt-3 text-5xl font-normal sm:text-7xl">Meet Cana</h2>
            <p className="mx-auto mt-4 max-w-md text-[13px] leading-relaxed text-slate-600">Our little holiday helper. Tap the scene and Cana walks over; tap Cana and a gift comes your way — open it to find an idea for someone you love.</p>
          </Reveal>
          <Mascot products={items} />
        </div>
      </section>
      <section className="cv container-luxe pt-14">
        <div className="mx-auto grid max-w-5xl gap-8 sm:grid-cols-3">
          {[
            ['tile-1', 'Full & Lush', 'Thick, natural-looking branches that hold every ornament beautifully.'],
            ['feat-2', 'Warm Glow', 'Built to sparkle — pair with lights for a cosy, golden room.'],
            ['feat-3', 'Tradition', 'Little figures and keepsakes that become family stories.'],
          ].map(([im, t, d], k) => (
            <Reveal key={t} delay={k * 110}>
              <div className="group overflow-hidden"><img src={img(im)} alt="" loading="lazy" decoding="async" className="aspect-square w-full object-cover transition-transform duration-[900ms] ease-out transform-gpu group-hover:scale-105" /></div>
              <h3 className="mt-5 text-lg font-normal">{t}</h3>
              <p className="mt-2 text-[13px] leading-relaxed text-slate-500">{d}</p>
            </Reveal>
          ))}
        </div>
        <div className="mt-12 text-center"><Link to="/shop" className="btn-primary">Discover collection</Link></div>
      </section>

      <InspirationCarousel products={items} />

      {/* dealer marquee */}
      {dealers.length > 0 && (
        <Marquee items={dealers.length < 6 ? [...dealers, ...dealers, ...dealers] : dealers} speed={36} className="mt-16 py-6"
          itemClass="mx-10 text-2xl font-semibold uppercase tracking-tight text-slate-400 transition hover:text-slate-800" />
      )}

      <ShopTheRoom products={items} />
      <FloatingInspiration />

      {/* text strip */}
      <Marquee items={STRIP.flatMap((s) => [s, '•'])} speed={30} className="bg-sand py-3"
        itemClass="mx-5 text-[11px] font-medium uppercase tracking-[0.12em] text-slate-700" />

      {/* two-up banners */}
      <section className="cv grid md:grid-cols-2">
        <ImageCard image={img('banner-a')} eyebrow="The Table Edit" title="Shared Spaces" cta="View collection" to="/shop?sort=newest" className="aspect-[16/6] min-h-[170px] max-md:aspect-[16/7]" />
        <ImageCard image={img('banner-b')} eyebrow="The Green Edit" title="Nature's Touch" cta="Discover materials" to="/shop?search=pine" className="aspect-[16/6] min-h-[170px] max-md:aspect-[16/7]" />
      </section>

      {/* christmas icons */}
      <section className="cv container-luxe pt-16">
        <Reveal><p className="eyebrow">World of {STORE_NAME}</p><h2 className="mt-2 text-3xl font-normal">Christmas Icons</h2></Reveal>
        <div className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
          {ICONS.map(([im, name, tag, to], k) => (
            <Reveal key={name} delay={k * 90}>
              <Link to={to} className="group relative block aspect-[3/4] overflow-hidden sm:aspect-[2/3] lg:aspect-[3/4.2]">
                <img src={img(im)} alt="" loading="lazy" decoding="async" className="absolute inset-0 h-full w-full object-cover transition-transform duration-[900ms] ease-out transform-gpu group-hover:scale-110" />
                <div className="absolute inset-0 bg-black/30 transition group-hover:bg-black/45" />
                <div className="absolute inset-0 flex flex-col items-center justify-center px-3 text-center text-white [text-shadow:0_1px_18px_rgba(0,0,0,.55)]">
                  <p className="text-2xl sm:text-3xl">{name}</p>
                  <p className="mt-1 text-xs text-white/85">{tag}</p>
                  <span className="mt-4 rounded-full bg-white px-5 py-1.5 text-xs text-slate-900 transition group-hover:bg-slate-900 group-hover:text-white">Explore</span>
                </div>
              </Link>
            </Reveal>
          ))}
        </div>
      </section>

      {/* quick links */}
      <section className="cv mt-16 bg-sand py-16">
        <Reveal className="container-luxe text-center">
          <p className="eyebrow">Find your fit</p>
          <h2 className="mt-2 text-xl font-normal">Quick links to help you choose the right piece faster</h2>
          <div className="mx-auto mt-8 flex max-w-3xl flex-wrap justify-center gap-3">
            {PILLS.map(([l, to]) => <Link key={l} to={to} className="pill">{l}</Link>)}
          </div>
        </Reveal>
      </section>

      <QuoteSlider />

      {/* the promise */}
      <section className="cv container-luxe pt-16">
        <Reveal zoom className="grid overflow-hidden md:grid-cols-[1.5fr_1fr]">
          <div className="group relative min-h-[260px] overflow-hidden"><img src={img('atelier')} alt="" loading="lazy" decoding="async" className="absolute inset-0 h-full w-full object-cover transition-transform duration-[900ms] ease-out transform-gpu group-hover:scale-105" /></div>
          <div className="bg-pine p-8 text-white sm:p-10">
            <h2 className="text-4xl font-normal !text-white">The {STORE_NAME} Promise</h2>
            <p className="mt-4 text-[13px] leading-relaxed text-white/80">Shop with confidence — we make the details of gifting simple and safe.</p>
            <ul className="mt-6 space-y-4 text-[13px]">
              {[[Gem, 'The dealer is named on every product'], [ShieldCheck, 'Secure, encrypted Razorpay checkout'], [Truck, `Free shipping above ${money(FREE_SHIPPING_ABOVE)}`]].map(([I, t]) => (
                <li key={t} className="flex items-center gap-3"><I size={17} strokeWidth={1.4} className="text-gold-soft" />{t}</li>
              ))}
            </ul>
            <Link to="/shop" className="link-under mt-8 !text-white">Start shopping</Link>
          </div>
        </Reveal>
      </section>

      {/* colour cards */}
      <section className="cv container-luxe pt-14">
        <div className="grid gap-1 md:grid-cols-3">
          {COLOR_CARDS.map(([im, t, d, bg, to], k) => (
            <Reveal key={t} delay={k * 100}>
              <div className="group overflow-hidden"><img src={img(im)} alt="" loading="lazy" decoding="async" className="aspect-[4/5] w-full object-cover transition-transform duration-[900ms] ease-out transform-gpu group-hover:scale-105" /></div>
              <div className={`${bg} p-6 ${bg === 'bg-sand' ? 'text-slate-900' : 'text-white'}`}>
                <p className="text-xl">{t}</p><p className="mt-1 text-[13px] opacity-80">{d}</p>
                <Link to={to} className="mt-5 inline-flex items-center gap-2 rounded-full bg-white px-5 py-2 text-[13px] text-slate-900 transition hover:gap-3 hover:bg-slate-900 hover:text-white">Explore <ArrowRight size={13} /></Link>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* values */}
      <section className="cv container-luxe pt-16">
        <div className="grid gap-8 text-center sm:grid-cols-2 lg:grid-cols-4">
          {VALUES.map(([I, t, d], k) => (
            <Reveal key={t} delay={k * 90} className="flex flex-col items-center">
              <I size={30} strokeWidth={1.1} className="text-slate-700" />
              <p className="mt-3 text-[15px] text-slate-900">{t}</p>
              <p className="mt-1 max-w-[16rem] text-xs text-slate-500">{d}</p>
            </Reveal>
          ))}
        </div>
      </section>
    </div>
  );
}
