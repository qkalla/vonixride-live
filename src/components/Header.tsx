import { useEffect, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { useLang } from "../i18n";
import { LangSwitcher } from "./LangSwitcher";
import type { Route } from "../router";

// Computed once at module load (not during render) so the copyright year stays
// pure for the linter; the SPA mounts with createRoot, so there is no
// prerender hydration to mismatch.
const YEAR = new Date().getFullYear();

export function Brand({ onClick }: { onClick?: () => void } = {}) {
  return (
    <a className="brand" href="#/" onClick={onClick ? (event) => { event.preventDefault(); onClick(); } : undefined}>
      <img className="brand-mark" src="/logo.webp" alt="Vonix" width={34} height={34} />
      <span className="brand-name">Vonix<em>ride</em></span>
    </a>
  );
}

type MenuSection = "services" | "earn" | "company" | "safety" | "support" | "cities";
type MenuLink = { label: string; to: Route };
type ActionKind = "driver" | "courier" | "merchant" | "fleet" | "business" | "food" | "bag";

export function ActionIcon({ kind }: { kind: ActionKind }) {
  const paths: Record<ActionKind, ReactNode> = {
    driver: <><path d="M5 11.5 6.5 8A2 2 0 0 1 8.4 6.5h7.2a2 2 0 0 1 1.9 1.5L19 11.5" /><path d="M3.5 11.5h17v4h-2.6v-1.4H6.1v1.4H3.5v-4Z" /><circle cx="7.4" cy="17.4" r="1.7" /><circle cx="16.6" cy="17.4" r="1.7" /></>,
    courier: <><circle cx="5.5" cy="16.8" r="3.3" /><circle cx="18.5" cy="16.8" r="3.3" /><path d="M5.5 16.8h5l2.8-6.5h4.4l2.3 6.5" /><path d="M13.3 10.3 11 4.8h2.7l1.7 3.7" /><path d="M17.3 10.3h1.9l1.3 2.4" /></>,
    merchant: <><path d="M4.5 9.5 6 5h12l1.5 4.5" /><path d="M4.5 9.5h15V19h-15z" /><path d="M4.5 9.5a2.25 2.25 0 0 0 4.5 0 2.25 2.25 0 0 0 4.5 0 2.25 2.25 0 0 0 4.5 0 2.25 2.25 0 0 0 1.5.9V19" /><path d="M9.5 19v-4.5h5V19" /></>,
    fleet: <><path d="M3 7.5A1.5 1.5 0 0 1 4.5 6h11A1.5 1.5 0 0 1 17 7.5V10h3.5a1 1 0 0 1 .8 1.6l-1.6 2.4h-.2a2.4 2.4 0 1 1-4.4 1.5H9.9a2.4 2.4 0 1 1-4.4-1.5H4.3L2.7 11.6A1 1 0 0 1 3.5 10H3v-2.5Z" /><circle cx="6.7" cy="15.2" r="1.3" /><circle cx="15.3" cy="15.2" r="1.3" /></>,
    business: <><path d="M3 20h18M5 20V8l7-4 7 4v12M9 20v-5h6v5M9 9h.01M15 9h.01M9 12h.01M15 12h.01" /></>,
    food: <><path d="M4 12h16a8 8 0 0 1-16 0Z" /><path d="M9 7.5c0-1.4 1.1-2.4 3-2.4s3 1 3 2.4" /><path d="M2.5 12h2M19.5 12h2" /></>,
    bag: <><path d="M5.5 8.5h13l-1.1 11.5H6.6L5.5 8.5Z" /><path d="M9 8.5V7a3 3 0 0 1 6 0v1.5" /></>,
  };
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {paths[kind]}
    </svg>
  );
}

function Chevron({ open }: { open?: boolean }) {
  return (
    <svg className={`vn-chevron${open ? " open" : ""}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="m6 9 6 6 6-6" />
    </svg>
  );
}

export function Header({ route, navigate }: { route: Route; navigate: (r: Route) => void }) {
  const { t } = useLang();
  const [scrolled, setScrolled] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [panelSection, setPanelSection] = useState<MenuSection | null>(null);
  const [openSection, setOpenSection] = useState<MenuSection | null>(null);
  const drawerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setDrawerOpen(false);
    setPanelSection(null);
    setOpenSection(null);
  }, [route]);

  // Lock page scroll while the mobile drawer is open.
  useEffect(() => {
    if (!drawerOpen) return;
    const root = document.documentElement;
    const prevRoot = root.style.overflow;
    const prevBody = document.body.style.overflow;
    root.style.overflow = "hidden";
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setDrawerOpen(false); };
    document.addEventListener("keydown", onKey);
    drawerRef.current?.querySelector<HTMLElement>("button")?.focus();
    return () => {
      root.style.overflow = prevRoot;
      document.body.style.overflow = prevBody;
      document.removeEventListener("keydown", onKey);
    };
  }, [drawerOpen]);

  // Close the desktop panel on outside click / Escape.
  useEffect(() => {
    if (!panelSection) return;
    const onDown = (e: MouseEvent) => {
      // The panel is portaled to <body>, so it lives outside .vn-header —
      // clicks inside it must count as "inside" or links die on mousedown.
      if (!(e.target as HTMLElement).closest(".vn-header, .vn-panel-wrap")) setPanelSection(null);
    };
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setPanelSection(null); };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [panelSection]);

  const go = (to: Route) => {
    setDrawerOpen(false);
    setPanelSection(null);
    navigate(to);
    window.scrollTo({ top: 0, left: 0 });
  };

  const sections: { id: MenuSection; label: string }[] = [
    { id: "services", label: t.navigationMenu.tabs.services },
    { id: "earn", label: t.navigationMenu.tabs.earn },
    { id: "company", label: t.navigationMenu.tabs.company },
    { id: "safety", label: t.navigationMenu.tabs.safety },
    { id: "support", label: t.navigationMenu.tabs.support },
    { id: "cities", label: t.navigationMenu.tabs.cities },
  ];

  const links: Record<MenuSection, MenuLink[]> = {
    services: [
      { label: t.navigationMenu.links.rides, to: "/services/rides" },
      { label: t.navigationMenu.links.courier, to: "/services/courier" },
      { label: t.navigationMenu.links.cargo, to: "/services/cargo" },
      { label: t.navigationMenu.links.markets, to: "/services/orders" },
      { label: t.navigationMenu.links.food, to: "/food" },
      { label: t.navigationMenu.links.business, to: "/business" },
    ],
    earn: [
      { label: t.navigationMenu.links.becomeDriver, to: "/earn/drivers" },
      { label: t.navigationMenu.links.becomeCourier, to: "/earn/couriers" },
      { label: t.navigationMenu.links.addStore, to: "/earn/restaurants" },
      { label: t.navigationMenu.links.fleetOwner, to: "/earn/fleet" },
      { label: t.navigationMenu.links.partnerOnboarding, to: "/business/get-started" },
    ],
    company: [
      { label: t.navigationMenu.links.business, to: "/business" },
      { label: t.navigationMenu.links.about, to: "/about" },
      { label: t.navigationMenu.links.howItWorks, to: "/how-it-works" },
      { label: t.navigationMenu.links.guide, to: "/guide" },
    ],
    safety: [
      { label: t.navigationMenu.links.riderSafety, to: "/guide" },
      { label: t.navigationMenu.links.shareTrip, to: "/guide" },
      { label: t.navigationMenu.links.emergencyHelp, to: "/contact" },
    ],
    support: [
      { label: t.navigationMenu.links.faq, to: "/guide" },
      { label: t.navigationMenu.links.reportIssue, to: "/contact" },
      { label: t.navigationMenu.links.contact, to: "/contact" },
    ],
    cities: [
      { label: t.navigationMenu.links.citiesCoverage, to: "/cities" },
      { label: t.navigationMenu.links.yerevan, to: "/cities" },
      { label: t.navigationMenu.links.regions, to: "/cities" },
    ],
  };

  const quickActions = [
    { kind: "driver", title: t.navigationMenu.actions.driver, subtitle: t.navigationMenu.actions.driverSub, to: "/business/get-started" },
    { kind: "courier", title: t.navigationMenu.actions.courier, subtitle: t.navigationMenu.actions.courierSub, to: "/business/get-started" },
    { kind: "merchant", title: t.navigationMenu.actions.merchant, subtitle: t.navigationMenu.actions.merchantSub, to: "/business/get-started" },
    { kind: "fleet", title: t.navigationMenu.actions.fleet, subtitle: t.navigationMenu.actions.fleetSub, to: "/business/get-started" },
    { kind: "business", title: t.navigationMenu.actions.business, subtitle: t.navigationMenu.actions.businessSub, to: "/business/get-started" },
  ];

  const socialLinks = [
    { label: "Facebook", short: "f", href: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent("https://vonixride.live")}` },
    { label: "LinkedIn", short: "in", href: `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent("https://vonixride.live")}` },
    { label: "X", short: "𝕏", href: `https://twitter.com/intent/tweet?url=${encodeURIComponent("https://vonixride.live")}` },
  ];

  const renderLinks = (section: MenuSection) =>
    links[section].map((item) => (
      <a
        key={`${item.label}-${item.to}`}
        href={`#${item.to}`}
        className={route === item.to ? "active" : undefined}
        onClick={(e) => { e.preventDefault(); go(item.to); }}
      >
        <span className="vn-link-title">{item.label}</span>
      </a>
    ));

  const renderQuickActions = (compact = false) => (
    <div className={`vn-actions-list${compact ? " compact" : ""}`}>
      {quickActions.map((action) => (
        <a key={action.kind} className="vn-action" href={`#${action.to}`} onClick={(e) => { e.preventDefault(); go(action.to as Route); }}>
          <span className="vn-action-icon"><ActionIcon kind={action.kind as ActionKind} /></span>
          <span className="vn-action-copy">
            <strong>{action.title}</strong>
            {!compact && <small>{action.subtitle}</small>}
          </span>
          <Chevron />
        </a>
      ))}
    </div>
  );

  const activeSection = panelSection;

  return (
    <header className={`nav vn-header${scrolled ? " scrolled" : ""}`}>
      <div className="container vn-topbar">
        <Brand />
        <nav className="vn-links" aria-label={t.nav.services}>
          {sections.map((section) => (
            <button
              key={section.id}
              type="button"
              className={`vn-link-btn${activeSection === section.id ? " active" : ""}`}
              aria-expanded={activeSection === section.id}
              aria-haspopup="true"
              onClick={() => setPanelSection((v) => (v === section.id ? null : section.id))}
            >
              <span className="vn-link-label">{section.label}</span>
              <Chevron open={activeSection === section.id} />
            </button>
          ))}
        </nav>
        <div className="vn-actions">
          <LangSwitcher />
          {/* TODO(post-jan1): switch back to https://partners.vonixride.live once DNS + PIN auth are live */}
          <a className="vn-partner-login" href="#/business/signup/choose-auth" onClick={(e) => { e.preventDefault(); window.sessionStorage.setItem("vonix.business.authMode", "signin"); go("/business/signup/choose-auth"); }}>{t.nav.partner}</a>
          <a className="vn-cta" href="#/download" onClick={(e) => { e.preventDefault(); go("/download"); }}>{t.nav.getApp}</a>
          <button
            type="button"
            className="vn-burger"
            onClick={() => setDrawerOpen(true)}
            aria-label={t.nav.menu}
            aria-expanded={drawerOpen}
            aria-controls="vn-drawer"
          >
            <span /><span /><span />
          </button>
        </div>
      </div>

      {/* Desktop mega-menu: centered auto-height panel under the bar */}
      {activeSection && createPortal(
        <div className="vn-panel-wrap">
          <div className="vn-backdrop" onClick={() => setPanelSection(null)} aria-hidden="true" />
          <div className="vn-panel" role="menu" aria-label={sections.find((s) => s.id === activeSection)?.label}>
            <div className="vn-panel-inner">
              <div className="vn-panel-main">
                <h2 className="vn-panel-title">{sections.find((s) => s.id === activeSection)?.label}</h2>
                <div className="vn-panel-links">{renderLinks(activeSection)}</div>
              </div>
              <aside className="vn-panel-side" aria-label={t.navigationMenu.quickActionsTitle}>
                <h3 className="vn-panel-side-title">{t.navigationMenu.quickActionsTitle}</h3>
                {renderQuickActions(true)}
              </aside>
            </div>
          </div>
        </div>,
        document.body,
      )}

      {/* Mobile / tablet drawer */}
      {drawerOpen && createPortal(
        <div className="vn-drawer-wrap">
          <div className="vn-backdrop vn-backdrop-dark" onClick={() => setDrawerOpen(false)} aria-hidden="true" />
          <div className="vn-drawer" id="vn-drawer" role="dialog" aria-modal="true" aria-label={t.nav.menu} ref={drawerRef}>
            <div className="vn-drawer-top">
              <Brand onClick={() => go("/")} />
              <div className="vn-drawer-top-actions">
                <LangSwitcher />
                <a className="vn-drawer-cta" href="#/download" onClick={(e) => { e.preventDefault(); go("/download"); }}>{t.nav.getApp}</a>
                <button type="button" className="vn-drawer-close" aria-label={t.nav.close} onClick={() => setDrawerOpen(false)}>
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18" /></svg>
                </button>
              </div>
            </div>
            <div className="vn-drawer-scroll">
              <div className="vn-drawer-fill">
                <nav className="vn-accordion" aria-label={t.navigationMenu.menuTitle}>
                  {sections.map((section) => {
                    const open = openSection === section.id;
                    return (
                      <div key={section.id} className={`vn-acc${open ? " open" : ""}`}>
                        <button
                          type="button"
                          className="vn-acc-btn"
                          aria-expanded={open}
                          aria-controls={`vn-acc-${section.id}`}
                          onClick={() => setOpenSection((v) => (v === section.id ? null : section.id))}
                        >
                          <span>{section.label}</span>
                          <Chevron open={open} />
                        </button>
                        <div className="vn-acc-panel" id={`vn-acc-${section.id}`}>
                          <div className="vn-acc-inner">
                            <div className="vn-acc-links">{renderLinks(section.id)}</div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </nav>
                <aside className="vn-getstarted" aria-label={t.navigationMenu.quickActionsTitle}>
                  <h2 className="vn-getstarted-title">{t.navigationMenu.quickActionsTitle}</h2>
                  {renderQuickActions()}
                </aside>
                <footer className="vn-drawer-footer">
                  {/* TODO(post-jan1): switch back to https://partners.vonixride.live once DNS + PIN auth are live */}
                  <a className="vn-drawer-partner" href="#/business/signup/choose-auth" onClick={(e) => { e.preventDefault(); window.sessionStorage.setItem("vonix.business.authMode", "signin"); go("/business/signup/choose-auth"); }}>{t.nav.partner} →</a>
                  <div className="vn-drawer-socials" aria-label={t.navigationMenu.socialLabel}>
                    {socialLinks.map((item) => (
                      <a key={item.label} href={item.href} target="_blank" rel="noopener noreferrer" aria-label={`${t.navigationMenu.shareOn} ${item.label}`} title={`${t.navigationMenu.shareOn} ${item.label}`}>{item.short}</a>
                    ))}
                  </div>
                  <nav className="vn-drawer-legal" aria-label={t.navigationMenu.legalLabel}>
                    <a href="#/terms" onClick={(e) => { e.preventDefault(); go("/terms"); }}>{t.navigationMenu.terms}</a>
                    <a href="#/privacy" onClick={(e) => { e.preventDefault(); go("/privacy"); }}>{t.navigationMenu.privacy}</a>
                    <a href="#/privacy" onClick={(e) => { e.preventDefault(); go("/privacy"); }}>{t.navigationMenu.cookies}</a>
                  </nav>
                  <span className="vn-drawer-copy">© {YEAR} Vonix. {t.footer.rights}</span>
                </footer>
              </div>
            </div>
          </div>
        </div>,
        document.body,
      )}
    </header>
  );
}
