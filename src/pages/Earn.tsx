import { useLang } from "../i18n";
import { Reveal } from "../components/Reveal";
import { ActionIcon } from "../components/Header";
import type { Route } from "../router";

type EarnKey = "drivers" | "couriers" | "restaurants" | "fleet";
const SUB: Record<EarnKey, Route> = { drivers: "/earn/drivers", couriers: "/earn/couriers", restaurants: "/earn/restaurants", fleet: "/earn/fleet" };
const ROLE_ICON: Record<EarnKey, "driver" | "courier" | "merchant" | "fleet"> = { drivers: "driver", couriers: "courier", restaurants: "merchant", fleet: "fleet" };

const EARN_BANNERS: Record<EarnKey, { img: string; light?: boolean }> = {
  drivers: { img: "/ride.webp" },
  couriers: { img: "/delivery.webp", light: true },
  restaurants: { img: "/images/food.webp" },
  fleet: { img: "/cargo.webp", light: true },
};

export function EarnPage({ sub, navigate }: { sub?: EarnKey; navigate: (r: Route) => void }) {
  const { t } = useLang();
  const e = t.earn;

  if (sub) {
    const g = e.groups[sub];
    const b = EARN_BANNERS[sub];
    const pg = t.earnPages[sub];
    return (
      <>
        <section className={`svc-banner${b.light ? " svc-banner-light" : ""}`}>
          <img className="svc-banner-bg" src={b.img} alt={g.title} />
          <div className="svc-banner-scrim" />
          <div className="container svc-banner-inner">
            <Reveal>
              <a className="crumb" href="#/earn" onClick={(ev) => { ev.preventDefault(); navigate("/earn"); }}>← {e.title}</a>
              <h1 className="display">{e.pageTitles[sub]}</h1>
              <p className="page-sub">{e.pageSubs[sub]}</p>
              <a className="btn btn-light" href="#/download" onClick={(ev) => { ev.preventDefault(); navigate("/download"); window.scrollTo({ top: 0 }); }}>{e.cta}</a>
            </Reveal>
          </div>
        </section>
        <section className="section stats-sec">
          <div className="container">
            <div className="section-head reveal">
              <h2 className="display">{t.pageBits.earnNumbersTitle}</h2>
            </div>
            <div className="stat-strip">
              {pg.stats.map((s) => (
                <Reveal className="stat-item" key={s.l}>
                  <div className="stat-v">{s.v}</div>
                  <div className="stat-l">{s.l}</div>
                </Reveal>
              ))}
            </div>
          </div>
        </section>
        <section className="section">
          <div className="container">
            <div className="section-head reveal">
              <h2 className="display">{e.howTitle}</h2>
            </div>
            <p className="prose-p reveal" style={{ maxWidth: 720 }}>{g.text}</p>
            <div className="steps" style={{ marginTop: 40 }}>
              {e.howItems.map((it, i) => (
                <div className="step reveal" key={it.title}>
                  <div className="step-num">{String(i + 1).padStart(2, "0")}</div>
                  <h3>{it.title}</h3>
                  <p>{it.text}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
        <section className="section section-alt">
          <div className="container">
            <div className="section-head reveal">
              <h2 className="display">{t.pageBits.perksTitle}</h2>
            </div>
            <div className="svc-points">
              {pg.perks.map((x) => (
                <Reveal className="svc-point" key={x.title}>
                  <h3>{x.title}</h3>
                  <p>{x.text}</p>
                </Reveal>
              ))}
            </div>
          </div>
        </section>
        <section className="section">
          <div className="container">
            <div className="section-head reveal">
              <h2 className="display">{t.pageBits.reqsTitle}</h2>
            </div>
            <div className="svc-points">
              {pg.reqs.map((x) => (
                <Reveal className="svc-point" key={x.title}>
                  <h3>{x.title}</h3>
                  <p>{x.text}</p>
                </Reveal>
              ))}
            </div>
            <div className="hero-actions reveal" style={{ marginTop: 40 }}>
              <a className="btn btn-primary" href="#/business/get-started" onClick={(ev) => { ev.preventDefault(); navigate("/business/get-started"); window.scrollTo({ top: 0 }); }}>{t.pageBits.ctaEarn}</a>
              <a className="btn btn-ghost" href="#/join" onClick={(ev) => { ev.preventDefault(); navigate("/join"); window.scrollTo({ top: 0 }); }}>{t.join.title}</a>
              <a className="btn btn-ghost" href="#/business/get-started" onClick={(ev) => { ev.preventDefault(); navigate("/business/get-started"); window.scrollTo({ top: 0 }); }}>{t.nav.business}</a>
            </div>
          </div>
        </section>
      </>
    );
  }

  const go = (r: Route) => { navigate(r); window.scrollTo({ top: 0 }); };
  const roles = Object.keys(e.groups) as EarnKey[];

  return (
    <>
      <section className="page-hero earn-hero">
        <div className="container">
          <Reveal>
            <span className="earn-eyebrow">Vonix Business</span>
            <h1 className="display">{e.title}</h1>
            <p className="page-sub">{e.sub}</p>
            <div className="hero-actions">
              <a className="btn btn-primary" href="#/business/get-started" onClick={(ev) => { ev.preventDefault(); go("/business/get-started"); }}>{t.pageBits.ctaEarn}</a>
              <a className="btn btn-ghost" href="#/guide" onClick={(ev) => { ev.preventDefault(); go("/guide"); }}>{t.guidePage.title}</a>
            </div>
          </Reveal>
        </div>
      </section>

      <section className="section earn-roles-sec">
        <div className="container">
          <div className="earn-roles">
            {roles.map((k) => {
              const g = e.groups[k];
              return (
                <Reveal className="earn-role" key={k}>
                  <a className="earn-role-link" href={`#${SUB[k]}`} onClick={(ev) => { ev.preventDefault(); go(SUB[k]); }}>
                    <span className="earn-role-ic"><ActionIcon kind={ROLE_ICON[k]} /></span>
                    <span className="earn-role-copy">
                      <strong>{g.title}</strong>
                      <small>{g.text}</small>
                    </span>
                    <span className="earn-role-arrow" aria-hidden="true">→</span>
                  </a>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      <section className="earn-band">
        <img src="/business-dashboard.webp" alt={e.bandTitle} loading="lazy" />
        <div className="earn-band-scrim" />
        <div className="container earn-band-inner">
          <Reveal>
            <h2 className="display">{e.bandTitle}</h2>
            <p>{e.bandSub}</p>
            <a className="btn btn-light" href="#/business/get-started" onClick={(ev) => { ev.preventDefault(); go("/business/get-started"); }}>{e.bandCta} →</a>
          </Reveal>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="section-head reveal"><h2 className="display">{e.howTitle}</h2></div>
          <div className="steps">
            {e.howItems.map((it, i) => (
              <div className="step reveal" key={it.title}>
                <div className="step-num">{String(i + 1).padStart(2, "0")}</div>
                <h3>{it.title}</h3>
                <p>{it.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="earn-final">
        <div className="container earn-final-inner">
          <Reveal>
            <h2 className="display">{e.finalTitle}</h2>
            <p>{e.finalSub}</p>
            <div className="hero-actions">
              <a className="btn btn-light" href="#/business/get-started" onClick={(ev) => { ev.preventDefault(); go("/business/get-started"); }}>{e.finalCta} →</a>
              <a className="btn btn-ghost earn-final-ghost" href="#/join" onClick={(ev) => { ev.preventDefault(); go("/join"); }}>{t.join.title}</a>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  );
}
