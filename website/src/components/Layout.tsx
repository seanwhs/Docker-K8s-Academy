import { ReactNode, useEffect } from "react";
import { NavLink, Link, useLocation } from "react-router-dom";
import { markVisited, loadRecord } from "../lib/tracker.js";

const NAV = [
  { to: "/", label: "Home" },
  { to: "/reader", label: "Reader" },
  { to: "/downloads", label: "Downloads" },
  { to: "/live-demo", label: "Live Demo" },
  { to: "/game", label: "3D Cluster" },
  { to: "/library", label: "Library" },
  { to: "/mastery", label: "Mastery" },
  { to: "/about", label: "About" },
];

function TrackVisit({ children }: { children: ReactNode }) {
  const location = useLocation();
  useEffect(() => {
    markVisited(loadRecord(), location.pathname);
  }, [location.pathname]);
  return <>{children}</>;
}

export function Layout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen">
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:z-50 focus:bg-teal focus:p-2 focus:text-white">Skip to content</a>
      <header className="sticky top-0 z-40 border-b border-line bg-paper/95 backdrop-blur">
        <nav aria-label="Main navigation" className="mx-auto flex max-w-6xl flex-wrap items-center gap-1 px-4 py-3">
          <Link to="/" className="mr-4 flex items-center gap-2">
            <span className="h-3 w-3 rounded-sm bg-flame" aria-hidden />
            <span className="font-heading text-sm font-extrabold tracking-tight text-ink">
              From Container to Cluster
            </span>
            <span className="rounded-full border border-flame/40 bg-flame-soft px-2 py-0.5 text-[10px] font-semibold text-flame">Draft Edition</span>
          </Link>
          <div className="flex flex-wrap gap-1">
            {NAV.map(item => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === "/"}
                className={({ isActive }) =>
                  `rounded-lg px-3 py-1.5 text-sm transition-colors ${isActive ? "bg-teal text-white" : "text-muted hover:bg-white hover:text-teal-deep"}`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </div>
        </nav>
      </header>
      <main id="main" className="mx-auto max-w-6xl px-4 py-8">
        <TrackVisit>{children}</TrackVisit>
      </main>
      <footer className="border-t border-line py-6 text-center text-xs text-muted">
        From Container to Cluster · Docker &amp; Kubernetes Mastery Program · Draft Edition ·
        Author: Sean Wong · Code: MIT · Text &amp; figures: CC BY-SA 4.0
      </footer>
    </div>
  );
}
