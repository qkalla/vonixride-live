import { useEffect } from "react";
import { LangProvider, useLang } from "./i18n";
import { useHashRoute, type Route } from "./router";
import { Header } from "./components/Header";
import { Footer } from "./components/Footer";
import { Reveal } from "./components/Reveal";
import { HomePage } from "./pages/Home";
import { ServiceDetailPage } from "./pages/ServiceDetail";
import { HowPage, GuidePage } from "./pages/HowGuide";
import {
  ServicesPage,
  BusinessOverviewPage,
  BusinessGetStartedPage,
  BusinessAuthPage,
  CitiesPage,
  AboutPage,
  ContactPage,
  LegalPage,
} from "./pages/SubPages";
import { DownloadPage } from "./pages/Download";
import { EarnPage } from "./pages/Earn";
import { FoodHubPage } from "./pages/FoodHub";
import { AccountPage } from "./pages/Account";
import { OnboardingPage } from "./pages/Onboarding";

const SVC_TITLES: Record<string, string> = {
  "/services/rides": "Rides",
  "/services/courier": "Courier",
  "/services/cargo": "Cargo",
  "/services/orders": "Orders",
};

function Page({ route, navigate }: { route: Route; navigate: (r: Route) => void }) {
  const svc = route.match(/^\/services\/(rides|courier|cargo|orders)$/)?.[1] as "rides" | "courier" | "cargo" | "orders" | undefined;
  if (svc) return <ServiceDetailPage svc={svc} navigate={navigate} />;
  const earnSub = route.match(/^\/earn\/(drivers|couriers|restaurants|fleet)$/)?.[1] as "drivers" | "couriers" | "restaurants" | "fleet" | undefined;
  if (route.startsWith("/earn")) return <EarnPage sub={earnSub} navigate={navigate} />;
  switch (route) {
    case "/services": return <ServicesPage navigate={navigate as never} />;
    case "/business": return <BusinessOverviewPage navigate={navigate} />;
    case "/business/get-started": return <BusinessGetStartedPage navigate={navigate} />;
    case "/business/signup/choose-auth": return <BusinessAuthPage navigate={navigate} />;
    case "/how-it-works": return <HowPage />;
    case "/guide": return <GuidePage />;
    case "/download": return <DownloadPage />;
    case "/cities": return <CitiesPage />;
    case "/food": return <FoodHubPage navigate={navigate} />;
    case "/account": return <AccountPage navigate={navigate} />;
    case "/join": return <OnboardingPage navigate={navigate} />;
    case "/about": return <AboutPage />;
    case "/contact": return <ContactPage />;
    case "/privacy": return <LegalPage kind="privacy" />;
    case "/terms": return <LegalPage kind="terms" />;
    default: return <HomePage navigate={navigate} />;
  }
}

const SITE = "https://vonixride.live";

const SEO: Partial<Record<Route, { title: string; desc: string; h1?: string }>> = {
  "/": { title: "Vonix — Rides, Delivery & Logistics in Yerevan, Armenia", desc: "Vonix is an Armenian rides, delivery and logistics platform: rides, food, markets, pharmacy, moped courier and cargo — live dispatch and upfront AMD pricing across Yerevan.", h1: "Vonix" },
  "/services": { title: "Services — Vonix", desc: "Rides, moped courier, cargo, food, markets and pharmacy delivery — every Vonix service with upfront AMD pricing." },
  "/services/rides": { title: "Rides — Vonix", desc: "Book rides across Yerevan and Armenia with Vonix — upfront fares in AMD, live driver tracking and cash or card payment." },
  "/services/courier": { title: "Moped Courier — Vonix", desc: "Express moped parcel delivery across Yerevan with Vonix — fast routes, photo-confirmed handoff and upfront pricing." },
  "/services/cargo": { title: "Cargo & Freight — Vonix", desc: "Vans, sprinters and trucks for business freight and moves with Vonix — verified shippers and transparent pricing." },
  "/services/orders": { title: "Food, Markets & Pharmacy — Vonix", desc: "Order restaurant meals, groceries, pharmacy and local goods in Yerevan with Vonix — one checkout, live courier tracking." },
  "/food": { title: "Food & Markets in Yerevan — Vonix", desc: "Restaurants, supermarkets, pharmacies and local shops in Yerevan delivered by Vonix — real dishes, upfront AMD prices." },
  "/business": { title: "Vonix Business — Earn with Vonix", desc: "Drive, courier, sell or run freight with Vonix — flexible hours, upfront earnings and live dispatch across Armenia." },
  "/earn": { title: "Earn with Vonix", desc: "Join Vonix as a driver, moped courier, merchant or fleet owner — flexible schedules and transparent payouts." },
  "/earn/drivers": { title: "Become a Driver — Vonix", desc: "Drive passengers with Vonix — set your own hours, upfront fares and daily payouts." },
  "/earn/couriers": { title: "Become a Courier — Vonix", desc: "Deliver parcels by moped with Vonix — short routes, photo proof and daily earnings." },
  "/earn/restaurants": { title: "Add Your Restaurant or Store — Vonix", desc: "Put your menu or products on Vonix — real-time orders, prep timers and consolidated payouts." },
  "/earn/fleet": { title: "Fleet Owners — Vonix", desc: "List vans, sprinters and trucks for cargo work on Vonix — verified shippers, transparent commissions." },
  "/business/get-started": { title: "Partner Onboarding — Vonix Business", desc: "Start your Vonix partner profile — verification usually completes within one business day." },
  "/how-it-works": { title: "How Vonix Works", desc: "How Vonix rides, deliveries and cargo work — booking, dispatch, tracking and payment explained." },
  "/guide": { title: "Guides & Answers — Vonix", desc: "Answers about Vonix fares, payments, safety, cancellations and scheduling." },
  "/download": { title: "Get the Vonix App", desc: "Download Vonix for iOS and Android — rides, food, markets, pharmacy and cargo in one app." },
  "/cities": { title: "Cities — Vonix", desc: "Vonix coverage across Armenia — Yerevan, Gyumri, Vanadzor and expanding regional zones." },
  "/account": { title: "Account — Vonix", desc: "Your Vonix account — profile, payments, saved places and partner paths." },
  "/join": { title: "Partner Onboarding — Vonix", desc: "Become a Vonix driver, courier, merchant or fleet partner." },
  "/about": { title: "About Vonix", desc: "Vonix is an Armenian mobility and logistics platform for rides, food, markets, pharmacy, courier and cargo." },
  "/contact": { title: "Contact — Vonix", desc: "Contact Vonix support — dispatch help, partnerships and general questions." },
  "/privacy": { title: "Privacy Policy — Vonix", desc: "How Vonix collects, uses and protects your data." },
  "/terms": { title: "Terms & Conditions — Vonix", desc: "Terms of service for the Vonix platform." },
};

function setMeta(attr: "name" | "property", key: string, content: string) {
  let el = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement("meta");
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute("content", content);
}

function Shell() {
  const [route, navigate] = useHashRoute();
  const { t } = useLang();

  useEffect(() => {
    const svc = SVC_TITLES[route];
    const titles: Partial<Record<Route, string>> = {
      "/": "Vonix — Rides, Delivery & Logistics in Yerevan, Armenia",
      "/services": `${t.nav.services} — Vonix`,
      "/business": `${t.nav.business} — Vonix`,
      "/business/get-started": `${t.businessFlow.getStartedTitle} — Vonix Business`,
      "/business/signup/choose-auth": `${t.businessFlow.authTitle} — Vonix Business`,
      "/how-it-works": `${t.nav.how} — Vonix`,
      "/guide": `${t.guidePage.title} — Vonix`,
      "/download": `${t.dl.title} — Vonix`,
      "/earn": `Earn — Vonix`,
      "/cities": `${t.nav.cities} — Vonix`,
      "/food": `${t.foodHub.title} — Vonix`,
      "/account": `${t.account.title} — Vonix`,
      "/join": `${t.join.title} — Vonix`,
      "/about": `${t.nav.about} — Vonix`,
      "/contact": `${t.nav.contact} — Vonix`,
      "/privacy": `${t.footer.privacy} — Vonix`,
      "/terms": `${t.footer.terms} — Vonix`,
    };
    document.title = svc ? `${svc} — ${t.nav.services} — Vonix` : titles[route]!;

    // Canonical + social URL always point at the clean path (no hash).
    const clean = route === "/" ? "/" : route;
    const url = `${SITE}${clean}`;
    let canon = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!canon) {
      canon = document.createElement("link");
      canon.rel = "canonical";
      document.head.appendChild(canon);
    }
    canon.href = url;
    setMeta("property", "og:url", url);
    setMeta("property", "og:title", document.title);
    const seo = SEO[route];
    if (seo) {
      setMeta("name", "description", seo.desc);
      setMeta("property", "og:description", seo.desc);
      setMeta("name", "twitter:title", seo.title);
      setMeta("name", "twitter:description", seo.desc);
    }
  }, [route, t]);

  return (
    <>
      <Header route={route} navigate={navigate} />
      <main key={route}>
        <Reveal className="page-enter"><Page route={route} navigate={navigate} /></Reveal>
      </main>
      <Footer navigate={navigate} />
    </>
  );
}

export default function App() {
  return (
    <LangProvider>
      <Shell />
    </LangProvider>
  );
}
