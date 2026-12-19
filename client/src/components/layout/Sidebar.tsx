import { cn } from "@/lib/utils";
import { motion } from "framer-motion";
import { Activity, Key, Menu, Server, X } from "lucide-react";
import { useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";

const navItems = [
  { path: "/dashboard", icon: Activity, label: "Dashboard" },
  { path: "/nodes", icon: Server, label: "Nodes" },
  { path: "/actions", icon: Key, label: "KV Actions" },
];

export function Sidebar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();

  return (
    <>
      {/* Mobile overlay */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/70 backdrop-blur-sm lg:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={cn(
          "fixed left-0 top-0 z-50 flex h-screen w-[248px] shrink-0 flex-col border-r border-white/10 bg-[#111114] transition-transform duration-200",
          "lg:relative lg:translate-x-0",
          mobileOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        )}
      >
        {/* Header */}
        <div className="flex h-16 items-center justify-between border-b border-white/10 px-4">
          <Link to="/" className="flex items-center gap-2.5 hover:opacity-85 transition-opacity">
            <img src="/a3store-icon.svg" alt="a3.store icon" className="h-7 w-7" />
            <div>
              <span className="block font-display text-base font-semibold tracking-tight text-[#FAFAFA]">
                a3.store
              </span>
              <span className="block font-mono text-[10px] uppercase tracking-wider text-[#FAFAFA]/45">
                Distributed KV
              </span>
            </div>
          </Link>
          <button
            className="rounded-lg p-1.5 text-[#FAFAFA]/60 transition-colors hover:bg-white/5 hover:text-[#FAFAFA] lg:hidden"
            onClick={() => setMobileOpen(false)}
            aria-label="Close navigation"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 space-y-1 p-3">
          {navItems.map((item) => {
            const isActive = location.pathname === item.path;
            return (
              <NavLink
                key={item.path}
                to={item.path}
                onClick={() => setMobileOpen(false)}
                className={cn(
                  "group relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors",
                  isActive
                    ? "bg-[#FF6A3D]/12 text-[#FAFAFA]"
                    : "text-[#FAFAFA]/60 hover:bg-white/[0.04] hover:text-[#FAFAFA]"
                )}
              >
                {isActive && (
                  <motion.div
                    className="absolute left-0 inset-y-2 w-[3px] rounded-r-full bg-[#FF6A3D]"
                    layoutId="activeIndicator"
                    transition={{ type: "spring", bounce: 0.2, duration: 0.35 }}
                  />
                )}
                <item.icon
                  className={cn(
                    "h-4 w-4 shrink-0",
                    isActive ? "text-[#FF6A3D]" : "text-[#FAFAFA]/55 group-hover:text-[#FAFAFA]"
                  )}
                />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>

        {/* Footer */}
        <div className="border-t border-white/10 p-3 space-y-2">
          <div className="rounded-xl border border-white/10 bg-[#09090B] px-3 py-2.5 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-[#FF6A3D]" />
              <span className="font-mono text-[11px] text-[#FAFAFA]/70">gRPC + Gossip</span>
            </div>
            <Link to="/" className="font-mono text-[11px] text-[#FF6A3D] hover:underline">
              Docs
            </Link>
          </div>
        </div>
      </aside>

      {/* Mobile menu button */}
      <button
        className="fixed left-4 top-4 z-30 rounded-xl border border-white/15 bg-[#111114] p-2 text-[#FAFAFA] lg:hidden"
        onClick={() => setMobileOpen(true)}
        aria-label="Open navigation"
      >
        <Menu className="h-5 w-5" />
      </button>
    </>
  );
}
