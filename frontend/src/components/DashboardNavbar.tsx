import { Link, useLocation } from "react-router-dom";
import { useState } from "react";

const dashboardLinks = [
  { href: "/dashboard", label: "Dashboard" },
  { href: "/projects", label: "Projects" },
  { href: "/memory-explorer", label: "Memory Explorer" },
  { href: "/api-keys", label: "API Keys" },
  { href: "/analytics", label: "Analytics" },
  { href: "/docs", label: "Docs" },
];

export default function DashboardNavbar() {
  const { pathname } = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);

  const isActive = (href: string) => {
    if (href === "/dashboard") return pathname === "/dashboard";
    return pathname.startsWith(href);
  };

  return (
    <nav className="fixed top-0 w-full z-50 bg-zinc-950/40 backdrop-blur-xl shadow-[0_8px_32px_0_rgba(0,0,0,0.3)]">
      <div className="max-w-7xl mx-auto flex justify-between items-center px-8 py-4">
        {/* Logo */}
        <Link to="/dashboard" className="shrink-0">
          <span className="text-2xl font-bold tracking-tighter text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-purple-400 font-[family-name:var(--font-headline)]">
            MemoryOS
          </span>
        </Link>

        {/* Desktop Links */}
        <div className="hidden lg:flex items-center gap-6">
          {dashboardLinks.map((link) => (
            <Link
              key={link.href}
              to={link.href}
              className={
                isActive(link.href)
                  ? "text-blue-400 font-bold border-b-2 border-blue-400 pb-1 text-sm transition-colors"
                  : "text-zinc-400 font-medium hover:text-zinc-100 transition-colors text-sm"
              }
            >
              {link.label}
            </Link>
          ))}
        </div>

        {/* Right Side: Settings + Avatar (Desktop) */}
        <div className="hidden lg:flex items-center gap-4">
          <Link
            to="/settings"
            className="text-zinc-400 hover:text-zinc-100 transition-colors"
            aria-label="Settings"
          >
            <span className="material-symbols-outlined text-xl">settings</span>
          </Link>
          <Link
            to="/settings"
            className="w-8 h-8 rounded-full bg-surface-container-highest flex items-center justify-center text-xs font-bold text-on-surface font-[family-name:var(--font-headline)]"
            aria-label="User profile"
          >
            U
          </Link>
        </div>

        {/* Mobile Hamburger */}
        <button
          onClick={() => setMobileOpen(!mobileOpen)}
          className="lg:hidden flex flex-col gap-1.5 p-2"
          aria-label="Toggle navigation menu"
        >
          <span
            className={`block w-6 h-0.5 bg-zinc-400 transition-transform ${
              mobileOpen ? "rotate-45 translate-y-2" : ""
            }`}
          />
          <span
            className={`block w-6 h-0.5 bg-zinc-400 transition-opacity ${
              mobileOpen ? "opacity-0" : ""
            }`}
          />
          <span
            className={`block w-6 h-0.5 bg-zinc-400 transition-transform ${
              mobileOpen ? "-rotate-45 -translate-y-2" : ""
            }`}
          />
        </button>
      </div>

      {/* Mobile Menu */}
      {mobileOpen && (
        <div className="lg:hidden bg-zinc-950/95 backdrop-blur-xl border-t border-outline-variant/10 px-8 py-6 flex flex-col gap-4">
          {dashboardLinks.map((link) => (
            <Link
              key={link.href}
              to={link.href}
              onClick={() => setMobileOpen(false)}
              className={
                isActive(link.href)
                  ? "text-blue-400 font-bold text-sm"
                  : "text-zinc-400 font-medium hover:text-zinc-100 transition-colors text-sm"
              }
            >
              {link.label}
            </Link>
          ))}
          <hr className="border-outline-variant/10" />
          <Link
            to="/settings"
            onClick={() => setMobileOpen(false)}
            className="text-zinc-400 font-medium hover:text-zinc-100 transition-colors text-sm flex items-center gap-2"
          >
            <span className="material-symbols-outlined text-lg">settings</span>
            Settings
          </Link>
        </div>
      )}
    </nav>
  );
}
