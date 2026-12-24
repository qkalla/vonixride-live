// Post-build prerender: emits one static HTML file per route so crawlers get
// HTTP 200 + unique title/meta/h1/canonical per clean URL on GitHub Pages.
// The SPA hydrates #root on load; the static block is only a no-JS fallback.
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";

const SITE = "https://vonixride.live";
const DIST = new URL("../dist/", import.meta.url).pathname;

const ROUTES = {
  "/": {
    title: "Vonix — Rides, Delivery & Logistics in Yerevan, Armenia",
    desc: "Vonix is an Armenian rides, delivery and logistics platform: rides, food, markets, pharmacy, moped courier and cargo — live dispatch and upfront AMD pricing across Yerevan.",
    h1: "Vonix — rides, delivery & logistics in Yerevan",
    body: "Vonix is an Armenian mobility and logistics platform headquartered in Yerevan, Armenia. One app covers rides, restaurant and market orders, pharmacy, express moped courier parcels and cargo transport, with upfront pricing in AMD and live tracking.",
    links: [["/services", "All services"], ["/food", "Food & markets"], ["/earn", "Earn with Vonix"], ["/download", "Get the app"]],
  },
  "/services": {
    title: "Services — Vonix",
    desc: "Rides, moped courier, cargo, food, markets and pharmacy delivery — every Vonix service with upfront AMD pricing and live dispatch.",
    h1: "Vonix services",
    body: "Vonix operates rides, express moped courier, cargo and freight, and food, markets and pharmacy delivery across Yerevan and expanding regions of Armenia.",
    links: [["/services/rides", "Rides"], ["/services/courier", "Moped courier"], ["/services/cargo", "Cargo"], ["/services/orders", "Food & markets"]],
  },
  "/services/rides": {
    title: "Rides — Vonix",
    desc: "Book rides across Yerevan and Armenia with Vonix — upfront fares in AMD, live driver tracking and cash or card payment.",
    h1: "Rides with Vonix",
    body: "Request a ride in seconds with upfront AMD pricing, live driver tracking and in-app cash or card payment across Yerevan.",
    links: [["/services", "All services"], ["/download", "Get the app"]],
  },
  "/services/courier": {
    title: "Moped Courier — Vonix",
    desc: "Express moped parcel delivery across Yerevan with Vonix — fast routes through traffic, photo-confirmed handoff and upfront pricing.",
    h1: "Moped courier delivery",
    body: "Send parcels across Yerevan by express moped courier — upfront AMD quotes, live tracking and photo-confirmed delivery.",
    links: [["/services", "All services"], ["/download", "Get the app"]],
  },
  "/services/cargo": {
    title: "Cargo & Freight — Vonix",
    desc: "Vans, sprinters and trucks for business freight and moves with Vonix — verified shippers and transparent pricing.",
    h1: "Cargo and freight",
    body: "Book vans, sprinters and box trucks for business deliveries and moves with Vonix — verified carriers and transparent AMD pricing.",
    links: [["/services", "All services"], ["/business", "Vonix Business"]],
  },
  "/services/orders": {
    title: "Food, Markets & Pharmacy — Vonix",
    desc: "Order restaurant meals, groceries, pharmacy and local goods in Yerevan with Vonix — one checkout, live courier tracking.",
    h1: "Food, markets and pharmacy",
    body: "Order from restaurants, supermarkets, pharmacies and local shops in Yerevan — one checkout with live courier tracking.",
    links: [["/food", "Food & markets hub"], ["/services", "All services"]],
  },
  "/food": {
    title: "Food & Markets in Yerevan — Vonix",
    desc: "Restaurants, supermarkets, pharmacies and local shops in Yerevan delivered by Vonix — real dishes, upfront AMD prices.",
    h1: "Food and markets in Yerevan",
    body: "Vonix Food brings Yerevan restaurants, markets, pharmacies and local stores into one app with upfront AMD prices and live delivery tracking.",
    links: [["/services/orders", "Order food & markets"], ["/download", "Get the app"]],
  },
  "/business": {
    title: "Vonix Business — Earn with Vonix",
    desc: "Drive, courier, sell or run freight with Vonix — flexible hours, upfront earnings and live dispatch across Armenia.",
    h1: "Earn with Vonix",
    body: "Join Vonix as a driver, moped courier, restaurant or store partner, or fleet owner — flexible schedules and transparent payouts.",
    links: [["/earn/drivers", "Drivers"], ["/earn/couriers", "Couriers"], ["/earn/restaurants", "Restaurants & stores"], ["/earn/fleet", "Fleet owners"]],
  },
  "/business/get-started": {
    title: "Partner Onboarding — Vonix Business",
    desc: "Start your Vonix partner profile — verification usually completes within one business day.",
    h1: "Partner onboarding",
    body: "Create your Vonix Business partner profile — verification typically completes within one business day.",
    links: [["/business", "Vonix Business"], ["/contact", "Contact support"]],
  },
  "/business/signup/choose-auth": {
    title: "Partner Signup — Vonix Business",
    desc: "Choose how to create your Vonix Business partner account.",
    h1: "Partner signup",
    body: "Choose your sign-in method to create a Vonix Business partner account.",
    links: [["/business", "Vonix Business"]],
  },
  "/how-it-works": {
    title: "How Vonix Works",
    desc: "How Vonix rides, deliveries and cargo work — booking, dispatch, tracking and payment explained.",
    h1: "How Vonix works",
    body: "From booking to drop-off: request a service, get matched with a driver or courier, track live and pay upfront in AMD.",
    links: [["/services", "Services"], ["/guide", "Guides & answers"]],
  },
  "/guide": {
    title: "Guides & Answers — Vonix",
    desc: "Answers about Vonix fares, payments, safety, cancellations and scheduling.",
    h1: "Guides and answers",
    body: "Practical answers about Vonix fares, payment options, safety verification, cancellations and scheduling ahead.",
    links: [["/how-it-works", "How it works"], ["/contact", "Contact support"]],
    faq: true,
  },
  "/download": {
    title: "Get the Vonix App",
    desc: "Download Vonix for iOS and Android — rides, food, markets, pharmacy and cargo in one app.",
    h1: "Get the Vonix app",
    body: "Download Vonix for iOS and Android — rides, food, markets, pharmacy and cargo in one app with upfront AMD pricing.",
    links: [["/services", "Services"], ["/food", "Food & markets"]],
  },
  "/earn": {
    title: "Earn with Vonix",
    desc: "Join Vonix as a driver, moped courier, merchant or fleet owner — flexible schedules and transparent payouts.",
    h1: "Earn with Vonix",
    body: "Earn on your schedule with Vonix — drive, deliver by moped, sell food or goods, or run cargo for businesses.",
    links: [["/earn/drivers", "Drivers"], ["/earn/couriers", "Couriers"], ["/earn/restaurants", "Restaurants"], ["/earn/fleet", "Fleet"]],
  },
  "/earn/drivers": {
    title: "Become a Driver — Vonix",
    desc: "Drive passengers with Vonix — set your own hours, upfront fares and daily payouts.",
    h1: "Become a Vonix driver",
    body: "Drive passengers across Yerevan with Vonix — flexible hours, upfront fares and daily payouts.",
    links: [["/earn", "Earn with Vonix"], ["/download", "Get the app"]],
  },
  "/earn/couriers": {
    title: "Become a Courier — Vonix",
    desc: "Deliver parcels by moped with Vonix — short routes, photo proof and daily earnings.",
    h1: "Become a Vonix courier",
    body: "Deliver parcels by moped with Vonix — short routes through Yerevan traffic, photo-confirmed handoff and daily earnings.",
    links: [["/earn", "Earn with Vonix"], ["/download", "Get the app"]],
  },
  "/earn/restaurants": {
    title: "Add Your Restaurant or Store — Vonix",
    desc: "Put your menu or products on Vonix — real-time orders, prep timers and consolidated payouts.",
    h1: "Add your restaurant or store",
    body: "List your restaurant or store on Vonix — real-time orders, preparation timers and consolidated daily payouts.",
    links: [["/earn", "Earn with Vonix"], ["/business/get-started", "Get started"]],
  },
  "/earn/fleet": {
    title: "Fleet Owners — Vonix",
    desc: "List vans, sprinters and trucks for cargo work on Vonix — verified shippers, transparent commissions.",
    h1: "Fleet owners",
    body: "List your vans, sprinters and trucks for cargo dispatch on Vonix — verified business shippers and transparent commissions.",
    links: [["/earn", "Earn with Vonix"], ["/business/get-started", "Get started"]],
  },
  "/cities": {
    title: "Cities — Vonix",
    desc: "Vonix coverage across Armenia — Yerevan, Gyumri, Vanadzor and expanding regional zones.",
    h1: "Vonix cities",
    body: "Vonix operates across Yerevan and expanding regions of Armenia including Gyumri, Vanadzor, Dilijan and Sevan areas.",
    links: [["/services", "Services"], ["/download", "Get the app"]],
  },
  "/account": {
    title: "Account — Vonix",
    desc: "Your Vonix account — profile, payments, saved places and partner paths.",
    h1: "Your Vonix account",
    body: "Manage your Vonix profile, payment methods, saved places and partner options in one account.",
    links: [["/download", "Get the app"], ["/contact", "Support"]],
  },
  "/join": {
    title: "Partner Onboarding — Vonix",
    desc: "Become a Vonix driver, courier, merchant or fleet partner.",
    h1: "Join Vonix as a partner",
    body: "Become a Vonix driver, courier, merchant or fleet partner — flexible work and transparent payouts.",
    links: [["/earn", "Earn with Vonix"], ["/business/get-started", "Get started"]],
  },
  "/about": {
    title: "About Vonix",
    desc: "Vonix is an Armenian mobility and logistics platform for rides, food, markets, pharmacy, courier and cargo.",
    h1: "About Vonix",
    body: "Vonix (vonixride.live) is an Armenian mobility and logistics company based in Yerevan, Armenia — unrelated to automotive detailing or car-care brands such as Vonixx. The platform unifies rides, food delivery, grocery, pharmacy, retail, cargo and express moped services under one account.",
    links: [["/services", "Services"], ["/guide", "Guides"], ["/contact", "Contact"]],
  },
  "/contact": {
    title: "Contact — Vonix",
    desc: "Contact Vonix support — dispatch help, partnerships and general questions.",
    h1: "Contact Vonix",
    body: "Reach the Vonix team for dispatch support, partnership questions and general inquiries.",
    links: [["/guide", "Guides & answers"], ["/about", "About Vonix"]],
  },
  "/privacy": {
    title: "Privacy Policy — Vonix",
    desc: "How Vonix collects, uses and protects your data.",
    h1: "Privacy policy",
    body: "How Vonix collects, uses and protects your personal data across the platform.",
    links: [["/terms", "Terms & conditions"], ["/about", "About Vonix"]],
  },
  "/terms": {
    title: "Terms & Conditions — Vonix",
    desc: "Terms of service for the Vonix platform.",
    h1: "Terms and conditions",
    body: "The terms governing use of the Vonix rides, delivery and logistics platform.",
    links: [["/privacy", "Privacy policy"], ["/about", "About Vonix"]],
  },
};

// FAQ entries mirror the visible guidePage.articles copy (en locale).
const FAQS = [
  ["How fares are calculated", "Every quote combines base fare, distance, estimated time and current demand. The number you see before confirming is the number you pay — surge multipliers are always shown, never hidden."],
  ["Payment options", "Pay with cash to the driver or courier, any local card via the payment sheet, or Vonix Pay balance for one-tap checkout. Receipts live in your activity history."],
  ["Safety & verification", "Drivers, couriers and merchants complete identity verification before their first dispatch. Every trip shows driver details, vehicle info and live location sharing."],
  ["Cancellations & refunds", "Cancel free of charge before a driver or courier is dispatched. After dispatch, a small fee applies — the exact amount is always shown before you confirm."],
  ["Scheduling ahead", "Need a ride at 8 AM tomorrow? Schedule rides and deliveries in advance and the app dispatches automatically at your chosen time."],
  ["For businesses", "Restaurants, shops and logistics partners manage orders, earnings and dispatch from the Vonix Business portal — orders appear in real time the moment a customer checks out."],
];

function esc(s) {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

const template = readFileSync(join(DIST, "index.html"), "utf8");

for (const [route, seo] of Object.entries(ROUTES)) {
  const url = route === "/" ? `${SITE}/` : `${SITE}${route}`;
  let html = template;

  html = html.replace(/<title>[^<]*<\/title>/, `<title>${esc(seo.title)}</title>`);
  html = html.replace(
    /<meta\s+name="description"\s+content="[^"]*"\s*\/>/,
    `<meta name="description" content="${esc(seo.desc)}" />`
  );
  html = html.replace(/<link rel="canonical" href="[^"]*" \/>/, `<link rel="canonical" href="${url}" />`);
  html = html.replace(/<meta property="og:url" content="[^"]*" \/>/, `<meta property="og:url" content="${url}" />`);
  html = html.replace(/<meta property="og:title" content="[^"]*" \/>/, `<meta property="og:title" content="${esc(seo.title)}" />`);
  html = html.replace(
    /<meta\s+property="og:description"\s+content="[^"]*"\s*\/>/,
    `<meta property="og:description" content="${esc(seo.desc)}" />`
  );
  html = html.replace(/<meta name="twitter:title" content="[^"]*" \/>/, `<meta name="twitter:title" content="${esc(seo.title)}" />`);
  html = html.replace(
    /<meta\s+name="twitter:description"\s+content="[^"]*"\s*\/>/,
    `<meta name="twitter:description" content="${esc(seo.desc)}" />`
  );

  if (seo.faq) {
    const faqLd = {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: FAQS.map(([q, a]) => ({
        "@type": "Question",
        name: q,
        acceptedAnswer: { "@type": "Answer", text: a },
      })),
    };
    html = html.replace(
      "</head>",
      `    <script type="application/ld+json">\n    ${JSON.stringify(faqLd)}\n    </script>\n  </head>`
    );
  }

  const links = seo.links.map(([href, label]) => `<a href="${href}">${esc(label)}</a>`).join(" · ");
  const staticBlock = `<div style="max-width:720px;margin:48px auto;padding:0 20px;font-family:system-ui,sans-serif;line-height:1.6">
<h1>${esc(seo.h1)}</h1>
<p>${esc(seo.body)}</p>
<p>${links}</p>
</div>`;
  html = html.replace('<div id="root"></div>', `<div id="root">${staticBlock}</div>`);

  // Nested clean URLs need absolute asset paths (base is './').
  if (route !== "/") html = html.replaceAll('="./', '="/');

  const file = route === "/" ? join(DIST, "index.html") : join(DIST, `${route}.html`);
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, html);
  console.log("wrote", route === "/" ? "index.html" : `${route}.html`);
}
