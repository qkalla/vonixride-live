import { useEffect, useMemo, useRef, useState } from "react";
import { useLang } from "../i18n";
import { Reveal } from "../components/Reveal";
import type { Route } from "../router";
import khorovatsImg from "../assets/inspiration/khorovats.jpg";
import khachapuriImg from "../assets/inspiration/khachapuri.jpg";
import marketBoxImg from "../assets/inspiration/market-box.jpg";
import lahmajunImg from "../assets/inspiration/lahmajun.jpg";
import dolmaImg from "../assets/inspiration/dolma.jpg";
import lavashWrapsImg from "../assets/inspiration/lavash-wraps.jpg";
import basturmaImg from "../assets/inspiration/basturma.jpg";
import gataImg from "../assets/inspiration/gata.jpg";
import satsiviImg from "../assets/inspiration/satsivi.jpg";
import pumpkinSaladImg from "../assets/inspiration/pumpkin-salad.jpg";

const INSPIRATION_IMAGES: Record<string, string> = {
  khorovats: khorovatsImg,
  khachapuri: khachapuriImg,
  "market-box": marketBoxImg,
  lahmajun: lahmajunImg,
  dolma: dolmaImg,
  "lavash-wraps": lavashWrapsImg,
  basturma: basturmaImg,
  gata: gataImg,
  satsivi: satsiviImg,
  "pumpkin-salad": pumpkinSaladImg,
};

const PHOTO_CREDITS: { title: string; author: string; license: string; file: string }[] = [
  { title: "Khorovats on the table", author: "Narek75", license: "CC BY-SA 4.0", file: "Khorovats_on_the_table.jpg" },
  { title: "Adjaruli khachapuri", author: "rugbyxm", license: "CC BY 2.0", file: "Adjaruli_khachapuri.jpg" },
  { title: "Fresh fruits and vegetables", author: "Frankie Fouganthin", license: "CC BY-SA 4.0", file: "Fresh_fruits_and_vegetables_in_2020_06.jpg" },
  { title: "Armenian lahmacun", author: "Benoît Prieur", license: "CC0", file: "Armenian_lahmacun_(1).JPG" },
  { title: "Dollma me mish të bluar", author: "Gatimet shqiptare", license: "CC BY-SA 4.0", file: "Dollma_me_mish_të_bluar.jpg" },
  { title: "Handmade Chicken Shawarma Wrap - Lavash", author: "Andy Li", license: "CC0", file: "Handmade_Chicken_Shawarma_Wrap_-_Lavash.jpg" },
  { title: "Basturma, Gyumri", author: "Tadusj", license: "CC BY-SA 4.0", file: "Basturma_Gyumri.jpg" },
  { title: "Armenian gata with layers", author: "Armineaghayan", license: "CC BY-SA 4.0", file: "Armenian_gata_with_layers.jpg" },
  { title: "Satsivi, Restaurant Aragvi", author: "Sandra C from Canada", license: "CC BY-SA 2.0", file: "Satsivi,_Restaurant_Aragvi.jpg" },
  { title: "Roasted butternut squash plate", author: "Gatorfan252525", license: "CC BY-SA 4.0", file: "Plate_of_diced,_roasted_butternut_squash.jpg" },
];

type Dish = {
  title: string;
  text: string;
  price?: string;
  img: string;
  cta?: string;
  tags?: string[];
  recipe?: { ingredients: string[]; steps: string[] };
};

export function FoodHubPage({ navigate }: { navigate: (r: Route) => void }) {
  const { t } = useLang();
  const f = t.foodHub;
  const [q, setQ] = useState("");
  const [openDish, setOpenDish] = useState<Dish | null>(null);
  const closeRef = useRef<HTMLButtonElement>(null);

  const dishes = useMemo(() => {
    const query = q.trim().toLowerCase();
    const list = f.dishes as Dish[];
    if (!query) return list;
    return list.filter((d) =>
      d.title.toLowerCase().includes(query) ||
      d.text.toLowerCase().includes(query) ||
      (d.tags ?? []).some((tag) => tag.toLowerCase().includes(query)) ||
      (d.recipe?.ingredients ?? []).some((ing) => ing.toLowerCase().includes(query)),
    );
  }, [q, f.dishes]);

  useEffect(() => {
    if (!openDish) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setOpenDish(null); };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [openDish]);

  const goOrders = () => { navigate("/services/orders"); window.scrollTo({ top: 0 }); };

  return (
    <>
      <section className="svc-banner">
        <img className="svc-banner-bg" src="/images/food.jpg" alt={f.title} />
        <div className="svc-banner-scrim" />
        <div className="container svc-banner-inner">
          <Reveal>
            <a className="crumb" href="#/services" onClick={(e) => { e.preventDefault(); navigate("/services"); }}>← {t.nav.services}</a>
            <h1 className="display">{f.title}</h1>
            <p className="page-sub">{f.sub}</p>
            <button className="btn btn-light" onClick={goOrders}>{f.cta}</button>
          </Reveal>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <Reveal className="food-intro">
            <div className="food-intro-art">
              <img src="/food-ramen.png" alt="" />
            </div>
            <div>
              <h2 className="display">{f.introTitle}</h2>
              <p className="prose-p">{f.introText}</p>
              <div className="food-search">
                <input
                  value={q}
                  onChange={(e) => setQ(e.target.value)}
                  placeholder={f.search}
                  aria-label={f.search}
                />
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="7"/><path d="M21 21l-4.3-4.3"/></svg>
              </div>
              {q.trim() && (
                <p className="food-results-count">{dishes.length} {f.recipe.resultsFor} “{q.trim()}”</p>
              )}
            </div>
          </Reveal>
        </div>
      </section>

      <section className="section section-alt phone-showcase-section">
        <div className="container">
          <div className="section-head reveal">
            <h2 className="display">{f.phone.title}</h2>
            <p>{f.phone.sub}</p>
          </div>
          <div className="phone-showcase reveal">
            <div className="vonix-phone phone-side phone-left">
              <div className="phone-speaker" />
              <div className="phone-status"><strong>9:41</strong><span>● ● ●</span></div>
              <div className="phone-search">{f.phone.deliverTo}</div>
              <div className="phone-copy">
                <span>{f.phone.hungry}</span>
                <strong>{f.phone.food}</strong>
              </div>
              <div className="phone-category-grid">
                <div><img src="/images/food.jpg" alt="" /><span>{f.phone.catFood}</span></div>
                <div><img src="/grocery.png" alt="" /><span>{f.phone.catMarkets}</span></div>
              </div>
            </div>
            <div className="vonix-phone phone-main">
              <div className="phone-speaker" />
              <div className="phone-status"><strong>9:41</strong><span>● ● ●</span></div>
              <div className="phone-map">
                <img src="/cab.png" alt="" />
              </div>
              <div className="phone-order-card">
                <span className="phone-live">{f.phone.live}</span>
                <strong>{f.phone.dish}</strong>
                <div className="phone-progress"><i /></div>
                <div className="phone-total"><span>{f.phone.total}</span><strong>4,800 ֏</strong></div>
              </div>
            </div>
            <div className="vonix-phone phone-side phone-right">
              <div className="phone-speaker" />
              <div className="phone-status"><strong>9:41</strong><span>● ● ●</span></div>
              <div className="phone-copy phone-copy-small">
                <span>{f.phone.popularNear}</span>
                <strong>Yerevan</strong>
              </div>
              <div className="phone-place">
                <img src="/categories/food/khachapuri.png" alt="" />
                <div><strong>Sherep</strong><span>25–35 min · 4.8</span></div>
              </div>
              <div className="phone-place">
                <img src="/categories/food/steaks.png" alt="" />
                <div><strong>Armenuhi</strong><span>30–40 min · 4.7</span></div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="section section-alt">
        <div className="container">
          <div className="section-head reveal"><h2 className="display">{f.categoriesTitle}</h2></div>
          <div className="svc-points">
            {f.cats.map((c) => (
              <Reveal className="svc-point cat-card" key={c.title}>
                <div className="cat-thumb"><img src={c.img} alt={c.title} loading="lazy" /></div>
                <h3>{c.title}</h3>
                <p>{c.text}</p>
                <button className="svc-card-cta" onClick={goOrders}>{f.cta} →</button>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="section-head reveal"><h2 className="display">{f.popularTitle}</h2></div>
          <div className="popular-chips reveal">
            {f.popular.map((p) => (
              <button key={p} className="popular-chip" onClick={() => setQ(p)}>{p}</button>
            ))}
          </div>
        </div>
      </section>

      <section className="section section-alt">
        <div className="container">
          <div className="section-head reveal"><h2 className="display">{f.dishesTitle}</h2></div>
          <div className="dish-grid">
            {dishes.map((d) => {
              const img = INSPIRATION_IMAGES[d.img] ?? d.img;
              const ctaLabel = d.cta === "order" ? f.orderBox : f.recipe.title;
              return (
              <Reveal className="dish-card" key={d.title}>
                <button className="dish-open" onClick={() => setOpenDish(d)} aria-label={`${f.recipe.title}: ${d.title}`}>
                  <div className="dish-thumb"><img src={img} alt={d.title} loading="lazy" decoding="async" /></div>
                  <div className="dish-body">
                    <h3>{d.title}</h3>
                    <p>{d.text}</p>
                    <div className="dish-foot">
                      {d.price ? <strong>{d.price}</strong> : <span />}
                      <span className="dish-recipe-link">{ctaLabel} →</span>
                    </div>
                  </div>
                </button>
              </Reveal>
              );
            })}
            {dishes.length === 0 && <p className="page-note">{f.search}: “{q}”</p>}
          </div>
          <details className="photo-credits">
            <summary>{f.photoCredits}</summary>
            <ul>
              {PHOTO_CREDITS.map((c) => (
                <li key={c.file}>
                  {c.title} — {c.author}, {c.license},{" "}
                  <a href={`https://commons.wikimedia.org/wiki/File:${encodeURIComponent(c.file)}`} target="_blank" rel="noopener noreferrer">Wikimedia Commons</a>
                </li>
              ))}
            </ul>
          </details>
        </div>
      </section>

      {openDish && (
        <div className="recipe-overlay" role="dialog" aria-modal="true" aria-label={`${f.recipe.title}: ${openDish.title}`} onClick={() => setOpenDish(null)}>
          <div className="recipe-modal" onClick={(e) => e.stopPropagation()}>
            <button ref={closeRef} className="recipe-close" onClick={() => setOpenDish(null)} aria-label={f.recipe.close}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden><path d="m6 6 12 12M18 6 6 18"/></svg>
            </button>
            <div className="recipe-hero"><img src={INSPIRATION_IMAGES[openDish.img] ?? openDish.img} alt={openDish.title} /></div>
            <div className="recipe-body">
              <h2>{openDish.title}</h2>
              <p className="recipe-desc">{openDish.text}</p>
              {openDish.recipe && (
                <>
                  <h3>{f.recipe.ingredients}</h3>
                  <ul className="recipe-list">
                    {openDish.recipe.ingredients.map((ing) => <li key={ing}>{ing}</li>)}
                  </ul>
                  <h3>{f.recipe.steps}</h3>
                  <ol className="recipe-list recipe-steps">
                    {openDish.recipe.steps.map((step) => <li key={step}>{step}</li>)}
                  </ol>
                </>
              )}
              <button className="btn btn-primary recipe-order" onClick={goOrders}>{f.cta}</button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
