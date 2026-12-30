import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import { useLang } from "../i18n";
import { Reveal } from "../components/Reveal";
import { ActionIcon } from "../components/Header";
import { safeMailto } from "../lib/security";
import type { Route } from "../router";

const KEYS = ["ride", "food", "grocery", "pharmacy", "cargo", "moped"] as const;
const DETAIL: Record<string, string> = { ride: "/services/rides", cargo: "/services/cargo", moped: "/services/courier", food: "/services/orders", grocery: "/services/orders", pharmacy: "/services/orders" };

const PRODUCT_ICONS = ["driver", "food", "bag", "courier", "fleet"] as const;
const PRODUCT_ROUTES: Route[] = ["/services/rides", "/services/orders", "/services/orders", "/services/courier", "/services/cargo"];
const BENEFIT_ICONS = ["car", "layers", "shield", "card", "calendar", "chart"] as const;

type BizIconKind = (typeof BENEFIT_ICONS)[number];

function BizIcon({ kind }: { kind: BizIconKind }) {
  const paths: Record<BizIconKind, ReactNode> = {
    car: <><path d="M5 11.5 6.4 7.6A2 2 0 0 1 8.3 6.2h7.4a2 2 0 0 1 1.9 1.4l1.4 3.9" /><path d="M4 11.5h16v4.2h-2.4v-1.4H6.4v1.4H4v-4.2Z" /><circle cx="8" cy="16.7" r="1.4" /><circle cx="16" cy="16.7" r="1.4" /></>,
    layers: <><path d="m12 4 8 4.2-8 4.3-8-4.3L12 4Z" /><path d="m4.5 12.5 7.5 3.9 7.5-3.9" /><path d="m4.5 16 7.5 3.9L19.5 16" /></>,
    shield: <><path d="M12 3.8 5 6.2v5.3c0 4.1 2.9 7.2 7 8.5 4.1-1.3 7-4.4 7-8.5V6.2l-7-2.4Z" /><path d="m9 11.4 2.1 2.1 4-4.2" /></>,
    card: <><rect x="3.5" y="5.5" width="17" height="13" rx="2" /><path d="M3.5 10h17M7 14.8h4" /></>,
    calendar: <><rect x="4" y="5.5" width="16" height="15" rx="2" /><path d="M4 10.2h16M8.6 3.5v4M15.4 3.5v4" /><path d="m9.2 14.5 2 2 3.8-4" /></>,
    chart: <><path d="M4.5 20h15" /><path d="M7.5 16.5v-5M12 16.5V7.5M16.5 16.5v-8" /></>,
  };
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {paths[kind]}
    </svg>
  );
}

function PageHero({ title, sub }: { title: string; sub: string }) {
  return (
    <section className="page-hero">
      <div className="container">
        <Reveal>
          <h1 className="display">{title}</h1>
          <p className="page-sub">{sub}</p>
        </Reveal>
      </div>
    </section>
  );
}

export function ServicesPage({ navigate }: { navigate?: (r: never) => void }) {
  const { t } = useLang();
  return (
    <>
      <PageHero title={t.pages.services.title} sub={t.pages.services.sub} />
      <section className="section" style={{ paddingTop: "3rem" }}>
        <div className="container">
          <div className="svc-list">
            {KEYS.map((key) => {
              const s = t.svc[key];
              const meta = t.svcShowcase[KEYS.indexOf(key)] ?? { title: s.title, sub: s.text, cta: t.servicesPage.cardCta };
              return (
                <a className="svc-row reveal" key={key} href={`#${DETAIL[key]}`} onClick={(e) => { e.preventDefault(); navigate?.(DETAIL[key] as never); window.scrollTo({ top: 0 }); }}>
                  <div className="svc-row-main">
                    <h3>{meta.title}</h3>
                    <p>{meta.sub}</p>
                  </div>
                  <span className="svc-row-cta">{meta.cta} <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2"><path d="M5 12h14M13 6l6 6-6 6"/></svg></span>
                </a>
              );
            })}
          </div>
        </div>
      </section>
    </>
  );
}

type BusinessRole = "driver" | "restaurant" | "shop" | "cargo" | "fleet";

const BUSINESS_ROLES: BusinessRole[] = ["driver", "restaurant", "shop", "cargo", "fleet"];
const BUSINESS_ROLE_IMAGES: Record<BusinessRole, string> = {
  driver: "/cab.webp",
  restaurant: "/deliervy.webp",
  shop: "/shoopss.webp",
  cargo: "/cargo.webp",
  fleet: "/business-dashboard.webp",
};

function BusinessBrand() {
  return (
    <span className="business-wordmark">
      <img src="/logo.webp" alt="" />
      <strong>Vonix</strong> <em>Business</em>
    </span>
  );
}

function BusinessRouteLink({ to, navigate, className, beforeNavigate, children }: { to: Route; navigate: (route: Route) => void; className?: string; beforeNavigate?: () => void; children: ReactNode }) {
  return (
    <a className={className} href={`#${to}`} onClick={(event) => { event.preventDefault(); beforeNavigate?.(); navigate(to); window.scrollTo({ top: 0, left: 0 }); }}>
      {children}
    </a>
  );
}

export function BusinessOverviewPage({ navigate }: { navigate: (route: Route) => void }) {
  const { t } = useLang();
  const flow = t.businessFlow;
  const story = t.businessExperience;

  return (
    <div className="business-overview-page">
      <section className="business-overview">
        <div className="business-overview-copy">
          <BusinessBrand />
          <span className="business-eyebrow">{story.heroEyebrow}</span>
          <h1>{story.heroTitle}</h1>
          <p>{story.heroBody}</p>
          <div className="business-overview-context">
            <span>Yerevan, Armenia</span><i aria-hidden="true" />
            <span>+374</span><i aria-hidden="true" />
            <span>AMD</span>
          </div>
          <div className="business-overview-actions">
            <BusinessRouteLink className="business-submit" to="/business/get-started" navigate={navigate}>
              {flow.overviewCta}<span aria-hidden="true">→</span>
            </BusinessRouteLink>
            <BusinessRouteLink className="business-signin-link" to="/business/signup/choose-auth" navigate={navigate} beforeNavigate={() => window.sessionStorage.setItem("vonix.business.authMode", "signin")}>
              {flow.overviewSignIn}
            </BusinessRouteLink>
          </div>
        </div>
      </section>

      <section className="business-photo-band" aria-label={story.photoAlt}>
        <img src="/cab.webp" alt={story.photoAlt} />
        <div className="business-photo-caption">
          <span>{story.photoEyebrow}</span>
          <strong>{story.photoTitle}</strong>
        </div>
      </section>

      <section className="biz-products-section">
        <div className="business-section-intro">
          <span className="business-eyebrow">{story.productsEyebrow}</span>
          <h2>{story.productsTitle}</h2>
        </div>
        <div className="biz-product-grid">
          {t.svcShowcase.map((item, index) => {
            const to = PRODUCT_ROUTES[index] ?? "/services";
            return (
              <a className="biz-product-card" key={item.title} href={`#${to}`} onClick={(event) => { event.preventDefault(); navigate(to); window.scrollTo({ top: 0 }); }}>
                <span className="biz-ic"><ActionIcon kind={PRODUCT_ICONS[index] ?? "business"} /></span>
                <strong>{item.title}</strong>
                <small>{item.sub}</small>
                <span className="biz-product-arrow" aria-hidden="true">→</span>
              </a>
            );
          })}
        </div>
      </section>

      <section className="business-feature-section">
        <div className="business-section-intro">
          <span className="business-eyebrow">{story.featuresEyebrow}</span>
          <h2>{story.featuresTitle}</h2>
        </div>
        <div className="business-feature-grid">
          <article className="business-feature-card">
            <span className="business-feature-index">01</span>
            <h3>{story.teamTitle}</h3>
            <p>{story.teamBody}</p>
            <BusinessRouteLink to="/business/get-started" navigate={navigate} className="business-text-link">
              {flow.overviewCta}<span aria-hidden="true">→</span>
            </BusinessRouteLink>
          </article>
          <article className="business-feature-card">
            <span className="business-feature-index">02</span>
            <h3>{story.ordersTitle}</h3>
            <p>{story.ordersBody}</p>
            <BusinessRouteLink to="/business/get-started" navigate={navigate} className="business-text-link">
              {flow.overviewCta}<span aria-hidden="true">→</span>
            </BusinessRouteLink>
          </article>
          <div className="business-feature-media">
            <img src="/business-dashboard.webp" alt={story.dashboardAlt} />
          </div>
        </div>
      </section>

      <section className="business-booking-section">
        <div className="business-booking-media">
          <img src="/deliervy.webp" alt={story.bookingPhotoAlt} />
        </div>
        <div className="business-booking-copy">
          <span className="business-eyebrow">{story.bookingEyebrow}</span>
          <h2>{story.bookingTitle}</h2>
          <p>{story.bookingBody}</p>
          <blockquote>{story.quote}<cite>{story.quoteBy}</cite></blockquote>
          <BusinessRouteLink to="/business/get-started" navigate={navigate} className="business-submit">
            {flow.overviewCta}<span aria-hidden="true">→</span>
          </BusinessRouteLink>
        </div>
      </section>

      <section className="biz-benefits-section">
        <div className="business-section-intro">
          <span className="business-eyebrow">{story.benefitsEyebrow}</span>
          <h2>{story.benefitsTitle}</h2>
        </div>
        <div className="biz-benefit-grid">
          {story.benefits.map((benefit, index) => (
            <article className="biz-benefit-card" key={benefit.title}>
              <span className="biz-ic"><BizIcon kind={BENEFIT_ICONS[index] ?? "car"} /></span>
              <h3>{benefit.title}</h3>
              <p>{benefit.body}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="business-steps-section">
        <div className="business-section-intro">
          <span className="business-eyebrow">{story.stepsEyebrow}</span>
          <h2>{story.stepsTitle}</h2>
        </div>
        <div className="business-steps-grid">
          {story.steps.map((step, index) => (
            <article className="business-step-card" key={step.title}>
              <span>{String(index + 1).padStart(2, "0")}</span>
              <h3>{step.title}</h3>
              <p>{step.body}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="business-referral-section">
        <div>
          <span className="business-eyebrow">{story.referralEyebrow}</span>
          <h2>{story.referralTitle}</h2>
          <p>{story.referralBody}</p>
          <BusinessRouteLink to="/business/get-started" navigate={navigate} className="business-submit">
            {flow.overviewCta}<span aria-hidden="true">→</span>
          </BusinessRouteLink>
        </div>
        <div className="business-referral-mark" aria-label={story.referralMetric}>
          <span>{story.referralMetric}</span>
          <strong>AMD</strong>
          <small>{story.referralNote}</small>
        </div>
      </section>

      <section className="business-reporting-section">
        <div className="business-reporting-copy">
          <span className="business-eyebrow">{story.reportingEyebrow}</span>
          <h2>{story.reportingTitle}</h2>
          <p>{story.reportingBody}</p>
          <BusinessRouteLink to="/business/get-started" navigate={navigate} className="business-submit">
            {flow.overviewCta}<span aria-hidden="true">→</span>
          </BusinessRouteLink>
        </div>
        <div className="business-reporting-image">
          <img src="/cargo.webp" alt={story.reportingAlt} />
        </div>
      </section>
    </div>
  );
}

export function BusinessGetStartedPage({ navigate }: { navigate: (route: Route) => void }) {
  const { t } = useLang();
  const copy = t.businessPortal;
  const flow = t.businessFlow;
  const story = t.businessExperience;
  const [role, setRole] = useState<BusinessRole>("restaurant");
  const [setupType, setSetupType] = useState<"quick" | "tailored">("quick");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [companyEmail, setCompanyEmail] = useState("");
  const [phone, setPhone] = useState("+374 ");
  const [jobTitle, setJobTitle] = useState("");
  const [companyName, setCompanyName] = useState("");
  const [companySize, setCompanySize] = useState("");
  const roles: { id: BusinessRole; title: string }[] = [
    { id: "driver", title: copy.roles.driver },
    { id: "restaurant", title: copy.roles.restaurant },
    { id: "shop", title: copy.roles.shop },
    { id: "cargo", title: copy.roles.cargo },
    { id: "fleet", title: copy.roles.fleet },
  ];
  const continueToAuth = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    window.sessionStorage.setItem("vonix.business.role", role);
    window.sessionStorage.setItem("vonix.business.authMode", "register");
    window.sessionStorage.setItem("vonix.business.setupType", setupType);
    window.sessionStorage.setItem("vonix.business.firstName", firstName);
    window.sessionStorage.setItem("vonix.business.lastName", lastName);
    window.sessionStorage.setItem("vonix.business.companyEmail", companyEmail);
    window.sessionStorage.setItem("vonix.business.phone", phone);
    window.sessionStorage.setItem("vonix.business.jobTitle", jobTitle);
    window.sessionStorage.setItem("vonix.business.companyName", companyName);
    window.sessionStorage.setItem("vonix.business.companySize", companySize);
    navigate("/business/signup/choose-auth");
  };
  const selectedRole = roles.find((item) => item.id === role)!;

  return (
    <section className="business-journey">
      <div className="business-journey-heading">
        <BusinessRouteLink to="/business" navigate={navigate} className="business-back-link">← {t.nav.business}</BusinessRouteLink>
        <span className="business-eyebrow">{copy.eyebrow}</span>
        <h1>{story.setupTitle}</h1>
        <p>{story.setupBody}</p>
      </div>

      <div className="business-setup-options" role="tablist" aria-label={story.setupOptionsLabel}>
        {(["quick", "tailored"] as const).map((type) => (
          <button type="button" role="tab" aria-selected={setupType === type} className={setupType === type ? "active" : ""} key={type} onClick={() => setSetupType(type)}>
            <span>{type === "quick" ? story.quickTitle : story.tailoredTitle}</span>
            <small>{type === "quick" ? story.quickBody : story.tailoredBody}</small>
          </button>
        ))}
      </div>

      <form className="business-inquiry-form" onSubmit={continueToAuth}>
        <div className="business-inquiry-intro">
          <div>
            <span className="business-eyebrow">{story.formEyebrow}</span>
            <h2>{story.formTitle}</h2>
            <p>{story.formBody}</p>
          </div>
          <div className="business-inquiry-context"><span>+374</span><i />Yerevan <i />AMD</div>
        </div>

        <div className="business-role-grid" role="radiogroup" aria-label={flow.roleTitle}>
          {roles.map((item) => (
            <button type="button" role="radio" aria-checked={role === item.id} className={`business-role-card${role === item.id ? " active" : ""}`} key={item.id} onClick={() => setRole(item.id)}>
              <span className="business-role-radio" aria-hidden="true" />
              <strong>{item.title}</strong>
              <span aria-hidden="true">→</span>
            </button>
          ))}
        </div>

        <div className="business-fields business-inquiry-fields">
          <label><span>{story.firstName}</span><input required autoComplete="given-name" value={firstName} onChange={(event) => setFirstName(event.target.value)} /></label>
          <label><span>{story.lastName}</span><input required autoComplete="family-name" value={lastName} onChange={(event) => setLastName(event.target.value)} /></label>
          <label><span>{story.companyEmail}</span><input required type="email" autoComplete="email" value={companyEmail} onChange={(event) => setCompanyEmail(event.target.value)} /></label>
          <label><span>{story.phoneNumber}</span><input required type="tel" inputMode="tel" autoComplete="tel" dir="ltr" value={phone} onChange={(event) => setPhone(event.target.value)} /></label>
          <label><span>{story.jobTitle}</span><input required autoComplete="organization-title" value={jobTitle} onChange={(event) => setJobTitle(event.target.value)} /></label>
          <label><span>{story.companyName}</span><input required autoComplete="organization" value={companyName} onChange={(event) => setCompanyName(event.target.value)} /></label>
          <label className="business-role-field"><span>{story.companySize}</span>
            <select required value={companySize} onChange={(event) => setCompanySize(event.target.value)}>
              <option value="" disabled>{story.companySizePlaceholder}</option>
              {story.companySizeOptions.map((option) => <option value={option.value} key={option.value}>{option.label}</option>)}
            </select>
          </label>
        </div>
        <div className="business-consent">
          <input required type="checkbox" id="business-consent" />
          <span><label htmlFor="business-consent">{story.consentPrefix}</label> <BusinessRouteLink to="/privacy" navigate={navigate} className="business-consent-link">{story.consentLink}</BusinessRouteLink>.</span>
        </div>
        <div className="business-inquiry-submit">
          <button type="submit" className="business-submit">{story.submitInquiry}<span aria-hidden="true">→</span></button>
          <p>{story.submitNote}</p>
        </div>
      </form>

      <section className="business-setup-proof">
        <h2>{flow.stepsTitle}</h2>
        <ol className="business-setup-steps">
          {flow.setupSteps.map((step, index) => <li key={step}><span>{String(index + 1).padStart(2, "0")}</span>{step}</li>)}
        </ol>
        <div className="business-setup-proof-image">
          <img src={BUSINESS_ROLE_IMAGES[role]} alt={selectedRole.title} />
          <span>{selectedRole.title}</span>
        </div>
      </section>
    </section>
  );
}

export function BusinessAuthPage({ navigate }: { navigate: (route: Route) => void }) {
  const { t } = useLang();
  const copy = t.businessPortal;
  const flow = t.businessFlow;
  const story = t.businessExperience;
  const [mode, setMode] = useState<"signin" | "register">(() =>
    window.sessionStorage.getItem("vonix.business.authMode") === "signin" ? "signin" : "register",
  );
  const [role, setRole] = useState<BusinessRole>(() => {
    const savedRole = window.sessionStorage.getItem("vonix.business.role");
    return BUSINESS_ROLES.includes(savedRole as BusinessRole) ? savedRole as BusinessRole : "restaurant";
  });
  const [contactName, setContactName] = useState(() => [window.sessionStorage.getItem("vonix.business.firstName"), window.sessionStorage.getItem("vonix.business.lastName")].filter(Boolean).join(" "));
  const [businessName, setBusinessName] = useState(() => window.sessionStorage.getItem("vonix.business.companyName") ?? "");
  const [phone, setPhone] = useState(() => window.sessionStorage.getItem("vonix.business.phone") ?? "+374 ");
  const [email, setEmail] = useState(() => window.sessionStorage.getItem("vonix.business.companyEmail") ?? "");
  const [jobTitle, setJobTitle] = useState(() => window.sessionStorage.getItem("vonix.business.jobTitle") ?? "");
  const [companySize, setCompanySize] = useState(() => window.sessionStorage.getItem("vonix.business.companySize") ?? "");

  useEffect(() => {
    window.sessionStorage.removeItem("vonix.business.authMode");
  }, []);

  const roles: { id: BusinessRole; title: string }[] = [
    { id: "driver", title: copy.roles.driver },
    { id: "restaurant", title: copy.roles.restaurant },
    { id: "shop", title: copy.roles.shop },
    { id: "cargo", title: copy.roles.cargo },
    { id: "fleet", title: copy.roles.fleet },
  ];

  const sendPartnerInquiry = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const roleTitle = roles.find((item) => item.id === role)?.title ?? role;
    const setupType = window.sessionStorage.getItem("vonix.business.setupType");
    const setupTitle = setupType === "tailored" ? story.tailoredTitle : story.quickTitle;
    const subject = encodeURIComponent(`Vonix Business — ${roleTitle}`);
    const body = encodeURIComponent(
      `${copy.contactName}: ${contactName}\n${copy.businessName}: ${businessName}\n${story.jobTitle}: ${jobTitle}\n${story.companySize}: ${companySize}\n${story.setupOptionsLabel}: ${setupTitle}\n${copy.phone}: ${phone}\n${copy.email}: ${email}\n${copy.role}: ${roleTitle}`,
    );
    window.location.href = `mailto:support@vonixride.live?subject=${subject}&body=${body}`;
  };

  return (
    <section className="business-auth-page">
      <aside className="business-auth-showcase">
        <BusinessRouteLink to="/business" navigate={navigate} className="business-auth-showcase-brand">
          <BusinessBrand />
        </BusinessRouteLink>
        <div className="business-auth-showcase-image">
          <img src="/business-dashboard.webp" alt={copy.preview.dashboardImageAlt} />
          <span>{copy.preview.livePreview}</span>
        </div>
        <div className="business-auth-showcase-copy">
          <span className="business-eyebrow">{copy.eyebrow}</span>
          <h2>{flow.getStartedTitle}</h2>
          <p>{flow.getStartedBody}</p>
        </div>
        <div className="business-auth-context">
          <span>Yerevan, Armenia</span><i aria-hidden="true" />
          <span>+374</span><i aria-hidden="true" />
          <span>AMD</span>
        </div>
      </aside>
      <div className="business-auth-panel">
        <div className="business-auth-top">
          <BusinessRouteLink to="/business" navigate={navigate} className="business-auth-back-link">← {t.nav.business}</BusinessRouteLink>
        </div>
        <div className="business-auth-card">
          <div className="business-auth-heading">
            <span className="business-eyebrow">{copy.eyebrow}</span>
            <h1>{flow.authTitle}</h1>
            <p>{flow.authBody}</p>
          </div>
          <div className="business-mode-tabs" role="tablist" aria-label={copy.panelLabel}>
            <button type="button" role="tab" aria-selected={mode === "signin"} className={mode === "signin" ? "active" : ""} onClick={() => setMode("signin")}>
              {copy.signInTab}
            </button>
            <button type="button" role="tab" aria-selected={mode === "register"} className={mode === "register" ? "active" : ""} onClick={() => setMode("register")}>
              {copy.registerTab}
            </button>
          </div>

          {mode === "signin" ? (
            <div className="business-auth-content" role="tabpanel">
              <h2>{copy.signInTitle}</h2>
              <p>{copy.signInBody}</p>
              <a className="business-submit" href="mailto:support@vonixride.live?subject=Vonix%20Business%20access">
                {copy.appCta}<span aria-hidden="true">→</span>
              </a>
              <p className="business-form-note">{copy.signInNote}</p>
            </div>
          ) : (
            <form className="business-auth-content" onSubmit={sendPartnerInquiry} role="tabpanel">
              <h2>{copy.registerTitle}</h2>
              <p>{copy.registerBody}</p>
              <div className="business-fields">
                <label>
                  <span>{copy.contactName}</span>
                  <input required autoComplete="name" value={contactName} onChange={(event) => setContactName(event.target.value)} />
                </label>
                <label>
                  <span>{copy.businessName}</span>
                  <input required autoComplete="organization" value={businessName} onChange={(event) => setBusinessName(event.target.value)} />
                </label>
                <label>
                  <span>{story.jobTitle}</span>
                  <input autoComplete="organization-title" value={jobTitle} onChange={(event) => setJobTitle(event.target.value)} />
                </label>
                <label>
                  <span>{copy.phone}</span>
                  <input required type="tel" inputMode="tel" autoComplete="tel" dir="ltr" value={phone} onChange={(event) => setPhone(event.target.value)} />
                </label>
                <label>
                  <span>{copy.email}</span>
                  <input required type="email" autoComplete="email" dir="ltr" value={email} onChange={(event) => setEmail(event.target.value)} />
                </label>
                <label>
                  <span>{story.companySize}</span>
                  <select value={companySize} onChange={(event) => setCompanySize(event.target.value)}>
                    <option value="">{story.companySizePlaceholder}</option>
                    {story.companySizeOptions.map((option) => <option value={option.value} key={option.value}>{option.label}</option>)}
                  </select>
                </label>
                <label className="business-role-field">
                  <span>{copy.role}</span>
                  <select value={role} onChange={(event) => setRole(event.target.value as BusinessRole)}>
                    {roles.map((item) => <option key={item.id} value={item.id}>{item.title}</option>)}
                  </select>
                </label>
              </div>
              <button type="submit" className="business-submit">{copy.submit}<span aria-hidden="true">→</span></button>
              <p className="business-form-note">{copy.emailNote}</p>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}

export function CitiesPage() {
  const { t } = useLang();
  const cg = t.citiesGroups;
  const capital = ["Yerevan", "Abovyan", "Arabkir", "Kentron", "Erebuni", "Malatia-Sebastia"];
  const regions = t.cities.list.filter((c) => !capital.includes(c));
  return (
    <>
      <PageHero title={t.pages.citiesPage.title} sub={t.pages.citiesPage.sub} />
      <section className="section section-alt" style={{ paddingTop: "3rem" }}>
        <div className="container cities-hub">
          <Reveal className="city-group">
            <h3>{cg.capital}</h3>
            <p>{cg.capitalNote}</p>
            <div className="city-chips">{capital.map((c) => <span className="city-chip" key={c}><span className="pulse" />{c}</span>)}</div>
          </Reveal>
          <Reveal className="city-group">
            <h3>{cg.airport}</h3>
            <p>{cg.airportNote}</p>
            <div className="city-chips"><span className="city-chip"><span className="pulse" />Zvartnots Airport</span></div>
          </Reveal>
          <Reveal className="city-group">
            <h3>{cg.regions}</h3>
            <p>{cg.regionsNote}</p>
            <div className="city-chips">{regions.map((c) => <span className="city-chip" key={c}><span className="pulse" />{c}</span>)}</div>
          </Reveal>
        </div>
      </section>
    </>
  );
}

export function AboutPage() {
  const { t } = useLang();
  const a = t.pages.about;
  return (
    <>
      <PageHero title={a.title} sub={a.entityNote} />
      <section className="section prose" style={{ paddingTop: "2rem" }}>
        <div className="container narrow">
          {a.body.map((p) => <p key={p.slice(0, 24)}>{p}</p>)}
          <div className="mission-card reveal">
            <h3>{a.mission}</h3>
            <p>{a.missionText}</p>
          </div>
        </div>
      </section>
    </>
  );
}

export function ContactPage() {
  const { t } = useLang();
  const c = t.pages.contact;
  const [sent, setSent] = useState(false);
  return (
    <>
      <PageHero title={c.title} sub={c.sub} />
      <section className="section" style={{ paddingTop: "3rem" }}>
        <div className="container contact-grid">
          <Reveal>
            <div className="contact-info">
              {safeMailto(c.email) && (
                <>
                  <a className="contact-row" href={safeMailto(c.email) ?? undefined}>
                    <span className="contact-ico"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3.5 6.5 8.5 6 8.5-6"/></svg></span><div><small>{c.labelEmail}</small><strong>{c.email}</strong></div>
                  </a>
                  <a className="contact-row" href={`tel:${c.phone.replace(/\s/g, "")}`}>
                    <span className="contact-ico"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M6.5 3.5h3l1.5 4-2 1.5a12 12 0 0 0 5 5l1.5-2 4 1.5v3a2 2 0 0 1-2.2 2A16.5 16.5 0 0 1 4.5 5.7 2 2 0 0 1 6.5 3.5Z"/></svg></span><div><small>{c.labelPhone}</small><strong>{c.phone}</strong></div>
                  </a>
                </>
              )}
              <div className="contact-row">
                <span className="contact-ico"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0z"/><circle cx="12" cy="10" r="3"/></svg></span><div><small>{c.labelAddress}</small><strong>{c.address}</strong></div>
              </div>
            </div>
          </Reveal>
          <Reveal>
            <form className="contact-form" onSubmit={(e) => { e.preventDefault(); setSent(true); }}>
              <h3>{c.formTitle}</h3>
              <label>{c.name}<input required placeholder={c.name} /></label>
              <label>{c.topic}
                <select defaultValue={c.topics[0]}>{c.topics.map((tp) => <option key={tp}>{tp}</option>)}</select>
              </label>
              <label>{c.message}<textarea required rows={5} placeholder={c.message} /></label>
              <button className="btn btn-primary" type="submit">{c.send}</button>
              {sent && <p className="form-sent">{c.sent}</p>}
            </form>
          </Reveal>
        </div>
      </section>
    </>
  );
}

export function LegalPage({ kind }: { kind: "privacy" | "terms" }) {
  const { t } = useLang();
  const p = kind === "privacy" ? t.pages.privacy : t.pages.terms;
  return (
    <>
      <PageHero title={p.title} sub={p.updated} />
      <section className="section prose" style={{ paddingTop: "2rem" }}>
        <div className="container narrow">
          {p.body.map((para) => <p key={para.slice(0, 24)}>{para}</p>)}
        </div>
      </section>
    </>
  );
}
