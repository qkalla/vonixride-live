import { useLang } from "../i18n";
import { Reveal } from "../components/Reveal";
import { CheckIcon, AppleIcon, PlayIcon } from "../components/icons";
import type { Route } from "../router";


function SectionHead({ title, sub }: { title: string; sub?: string }) {
  return (
    <div className="section-head reveal">
      <h2 className="display">{title}</h2>
      {sub && <p>{sub}</p>}
    </div>
  );
}

export function HomePage({ navigate }: { navigate: (r: Route) => void }) {
  const { t } = useLang();
  const h = t.hero;

  // Alternating 50/50 editorial splits built from existing, translated copy
  // keys and locally optimized WebP photography (all under 350 KB).
  const SPLITS: { key: string; to: Route; img: string; alt: string; tag: string; title: string; text: string }[] = [
    { key: "rides", to: "/services/rides", img: "/cab.webp", alt: "A Vonix driver picking up a passenger", tag: t.svc.ride.tag, title: t.svc.ride.title, text: t.svc.ride.text },
    { key: "food", to: "/food", img: "/fooody.webp", alt: "A fresh restaurant meal ready for delivery", tag: t.svc.food.tag, title: t.svc.food.title, text: t.svc.food.text },
    { key: "markets", to: "/services/orders", img: "/grocery.webp", alt: "Fresh groceries from a local market", tag: t.svc.grocery.tag, title: t.svc.grocery.title, text: t.svc.grocery.text },
    { key: "fleets", to: "/earn", img: "/cargo.webp", alt: "A Vonix cargo van on the road", tag: t.svc.cargo.tag, title: t.svc.cargo.title, text: t.svc.cargo.text },
  ];

  const goDownload = () => {
    navigate("/");
    setTimeout(() => document.getElementById("download")?.scrollIntoView({ behavior: "smooth" }), 80);
  };

  return (
    <>
      <section className="hero hero-wide" id="top">
        <div className="container">
          <div className="hero-copy">
            <h1 className="display">
              {h.line1} <span className="accent">{h.accent}</span> {h.line2}
            </h1>
            <p className="hero-entity">{h.entityNote}</p>
            <div className="hero-actions">
              <button className="btn btn-primary" onClick={goDownload}>{t.nav.getApp}</button>
              <a className="btn btn-ghost" href="#/business" onClick={(e) => { e.preventDefault(); navigate("/business"); window.scrollTo({ top: 0 }); }}>{t.earn.finalCta}</a>
            </div>
          </div>
        </div>
        <div className="hero-band">
          <img src="/ride.webp" alt="A Vonix ride arriving on a city street" width={1600} height={720} loading="eager" fetchPriority="high" decoding="async" />
        </div>
      </section>

      <section className="section" id="services">
        <div className="container">
          <SectionHead title={t.servicesPage.title} sub={t.servicesPage.sub} />
          <div className="editorial-splits">
            {SPLITS.map((s, i) => (
              <Reveal className={`editorial-split${i % 2 === 1 ? " reverse" : ""}`} key={s.key}>
                <div className="editorial-split-media">
                  <img src={s.img} alt={s.alt} width={1200} height={900} loading="lazy" decoding="async" />
                </div>
                <div className="editorial-split-copy">
                  <span className="editorial-eyebrow">{s.tag}</span>
                  <h3>{s.title}</h3>
                  <p>{s.text}</p>
                  <a
                    className="editorial-link"
                    href={`#${s.to}`}
                    onClick={(e) => { e.preventDefault(); navigate(s.to); window.scrollTo({ top: 0 }); }}
                  >
                    {t.earn.cta} <span aria-hidden="true">→</span>
                  </a>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="section" id="business" style={{ paddingTop: 0 }}>
        <div className="container split">
          <div className="reveal">
            <h2 className="display">{t.business.title}</h2>
            <p>{t.business.sub}</p>
            <ul className="check-list">
              {t.business.checks.map((c) => (
                <li key={c.title}><CheckIcon /><span><strong>{c.title}</strong> — {c.text}</span></li>
              ))}
            </ul>
            <div className="hero-actions">
              <a className="btn btn-primary" href="#/business/get-started" onClick={(e) => { e.preventDefault(); navigate("/business/get-started"); window.scrollTo({ top: 0 }); }}>{t.businessFlow.overviewCta}</a>
              <a className="btn btn-ghost" href="#/business" onClick={(e) => { e.preventDefault(); navigate("/business"); }}>{t.nav.business}</a>
            </div>
          </div>
          <div className="biz-photo reveal">
            <img src="/bussiens.webp" alt="A Vonix business partner coordinating deliveries" width={1200} height={900} loading="lazy" decoding="async" />
          </div>
        </div>
      </section>





      <section className="section section-alt" id="cities" style={{ paddingTop: 0 }}>
        <div className="container">
          <SectionHead title={t.citiesBand.title} sub={t.citiesBand.sub} />
          <div className="city-cards">
            {t.citiesBand.items.map((c) => (
              <Reveal className={`city-card city-card--${c.slug}`} key={c.slug}>
                <div className="city-card-media" aria-hidden="true"><span>{c.city}</span></div>
                <div className="city-card-label"><strong>{c.city}</strong><small>{c.tag}</small></div>
              </Reveal>
            ))}
          </div>
          <p className="cities-closing">{t.citiesBand.closing}</p>
        </div>
      </section>

      <section className="section download" id="download">
        <Reveal className="container dl-inner">
          <h2 className="display">{t.download.title}</h2>
          <p>{t.download.sub}</p>
          <div className="store-btns">
            <a className="store-btn" href="#download">
              <AppleIcon />
              <span><small>{t.download.ios}</small><strong>{t.download.iosName}</strong></span>
            </a>
            <a className="store-btn" href="#download">
              <PlayIcon />
              <span><small>{t.download.android}</small><strong>{t.download.androidName}</strong></span>
            </a>
          </div>
        </Reveal>
      </section>
    </>
  );
}
