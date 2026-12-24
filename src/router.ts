import { useEffect, useState } from "react";

export type Route =
  | "/"
  | "/services"
  | "/services/rides"
  | "/services/courier"
  | "/services/cargo"
  | "/services/orders"
  | "/business"
  | "/business/get-started"
  | "/business/signup/choose-auth"
  | "/how-it-works"
  | "/guide"
  | "/download"
  | "/earn"
  | "/earn/drivers"
  | "/earn/couriers"
  | "/earn/restaurants"
  | "/earn/fleet"
  | "/cities"
  | "/food"
  | "/account"
  | "/join"
  | "/about"
  | "/contact"
  | "/privacy"
  | "/terms";

const VALID: Route[] = ["/", "/services", "/services/rides", "/services/courier", "/services/cargo", "/services/orders", "/business", "/business/get-started", "/business/signup/choose-auth", "/how-it-works", "/guide", "/download", "/earn", "/earn/drivers", "/earn/couriers", "/earn/restaurants", "/earn/fleet", "/cities", "/food", "/account", "/join", "/about", "/contact", "/privacy", "/terms"];

function cleanPath(path: string): string {
  let p = path || "/";
  if (p.endsWith(".html")) p = p.slice(0, -5);
  if (!p.startsWith("/")) p = `/${p}`;
  return p === "" ? "/" : p;
}

function parseRoute(): Route {
  // Legacy hash links (#/food) win when present so old shared URLs keep working.
  // Only hashes that look like routes ("#/x" or "#x" is NOT enough — bare
  // in-page anchors like "#download" must not hijack navigation) count:
  // the part after "#" must start with "/".
  const h = window.location.hash.replace(/^#/, "");
  if (h.startsWith("/")) {
    const hp = cleanPath(h);
    if ((VALID as string[]).includes(hp)) return hp as Route;
  }
  const pp = cleanPath(window.location.pathname);
  return (VALID as string[]).includes(pp) ? (pp as Route) : "/";
}

export function useHashRoute(): [Route, (r: Route) => void] {
  const [route, setRoute] = useState<Route>(parseRoute);
  useEffect(() => {
    const onChange = () => {
      setRoute((prev) => {
        const next = parseRoute();
        if (next !== prev) window.scrollTo({ top: 0 });
        return next;
      });
    };
    window.addEventListener("hashchange", onChange);
    window.addEventListener("popstate", onChange);
    return () => {
      window.removeEventListener("hashchange", onChange);
      window.removeEventListener("popstate", onChange);
    };
  }, []);
  const navigate = (r: Route) => {
    const target = r === "/" ? "/" : r;
    if (window.location.pathname === target && !window.location.hash) {
      window.scrollTo({ top: 0, left: 0 });
      setRoute(r);
      return;
    }
    // Clean URLs via History API; prerendered <route>.html files on
    // GitHub Pages serve every path, and parseRoute() falls back to
    // pathname when no hash is present.
    history.pushState(null, "", target);
    setRoute(r);
    window.scrollTo({ top: 0, left: 0 });
  };
  return [route, navigate];
}
