import { useState } from "react";
import { motion } from "framer-motion";
import { Github, Linkedin, Twitter, Globe, ExternalLink, Info, User, MessageSquare, MapPin } from "lucide-react";

const socialLinks = [
  {
    icon: Github,
    label: "GitHub",
    href: "https://github.com/Anas-github-acc",
    username: "@Anas-github-acc",
  },
  {
    icon: Twitter,
    label: "X (Twitter)",
    href: "https://x.com/anas_stz",
    username: "@anas_stz",
  },
  {
    icon: Linkedin,
    label: "LinkedIn",
    href: "https://www.linkedin.com/in/anas-um/",
    username: "anas-um",
  },
  {
    icon: Globe,
    label: "Portfolio",
    href: "https://theanas.vercel.app/",
    username: "theanas.vercel.app",
  },
];

type TabKey = "about" | "developer" | "contact";

export function InfoTabs() {
  const [tab, setTab] = useState<TabKey>("about");

  return (
    <div className="w-full space-y-6">
      {/* Tab Controls */}
      <div className="flex flex-wrap gap-2">
        {(
          [
            { id: "about", label: "About a3.store", icon: Info },
            { id: "developer", label: "Developer", icon: User },
            { id: "contact", label: "Contact", icon: MessageSquare },
          ] as const
        ).map(({ id, label, icon: Icon }) => {
          const active = tab === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => setTab(id)}
              className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-xs font-medium transition-colors ${
                active
                  ? "border-[#FF6A3D] bg-[#FF6A3D] text-[#09090B]"
                  : "border-white/15 bg-[#111114] text-[#FAFAFA]/70 hover:text-[#FAFAFA]"
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              {label}
            </button>
          );
        })}
      </div>

      {/* Panels */}
      {tab === "about" && (
        <motion.div
          key="about"
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="grid md:grid-cols-2 gap-4"
        >
          <div className="rounded-2xl border border-white/15 bg-[#111114] p-6 space-y-4">
            <h3 className="font-display text-xl font-semibold text-[#FAFAFA]">What is a3.store?</h3>
            <p className="text-sm text-[#FAFAFA]/65 leading-relaxed">
              a3.store is a leaderless distributed key-value database inspired by DynamoDB and Cassandra, intentionally minimal so you can run a full 3-node replicated cluster locally in minutes or deploy it to Amazon EKS.
            </p>
            <p className="text-sm text-[#FAFAFA]/65 leading-relaxed">
              Every node is an equal peer running its own gRPC service, FastAPI gossip server, 16-chunk anti-entropy repair loop, and thread-local SQLite WAL storage engine.
            </p>
          </div>

          <div className="rounded-2xl border border-white/15 bg-[#111114] p-6 space-y-4">
            <h3 className="font-display text-xl font-semibold text-[#FAFAFA]">Design Guarantees</h3>
            <ul className="space-y-3 text-sm text-[#FAFAFA]/65">
              {[
                "No single point of failure — any node serves Put and Get requests",
                "Deterministic hash-ring replica fan-out across R-1 successor peers",
                "Last-Write-Wins (modified_at) conflict resolution on every write & repair",
                "16-chunk CRC32 partitioning + SHA-256 anti-entropy minimizes sync traffic",
                "Full Prometheus, Grafana, and Loki observability out of the box",
              ].map((goal) => (
                <li key={goal} className="flex items-start gap-2.5">
                  <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-[#FF6A3D] shrink-0" />
                  <span>{goal}</span>
                </li>
              ))}
            </ul>
          </div>
        </motion.div>
      )}

      {tab === "developer" && (
        <motion.div
          key="developer"
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-2xl border border-white/15 bg-[#111114] p-6 sm:p-8"
        >
          <div className="flex flex-col sm:flex-row gap-6 items-start sm:items-center">
            <img
              src="https://avatars.githubusercontent.com/u/144697531?v=4"
              alt="Anas"
              className="w-20 h-20 rounded-2xl border border-white/20 object-cover"
            />
            <div className="space-y-2 flex-1">
              <div className="flex flex-wrap items-center gap-3">
                <h3 className="font-display text-2xl font-semibold text-[#FAFAFA]">Anas</h3>
                <span className="rounded-full border border-[#FF6A3D]/40 bg-[#FF6A3D]/10 px-2.5 py-0.5 font-mono text-[11px] text-[#FF6A3D]">
                  Full Stack & Distributed Systems
                </span>
              </div>
              <p className="text-sm text-[#FAFAFA]/65 max-w-2xl">
                Developer focused on distributed storage engines, cloud infrastructure on Kubernetes/AWS, and high-signal engineering tooling.
              </p>
              <div className="flex flex-wrap gap-1.5 pt-1">
                {["Python", "TypeScript", "Kubernetes", "gRPC", "React", "AWS"].map((skill) => (
                  <span
                    key={skill}
                    className="rounded-full border border-white/10 bg-[#09090B] px-2.5 py-0.5 font-mono text-[11px] text-[#FAFAFA]/75"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            </div>
          </div>

          <div className="mt-6 pt-6 border-t border-white/10 grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {socialLinks.map((link) => (
              <a
                key={link.label}
                href={link.href}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex items-center gap-3 rounded-xl border border-white/10 bg-[#09090B] p-3.5 hover:border-[#FF6A3D]/45 transition-colors"
              >
                <link.icon className="h-4 w-4 text-[#FF6A3D] shrink-0" />
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-medium text-[#FAFAFA]">{link.label}</p>
                  <p className="font-mono text-[11px] text-[#FAFAFA]/50 truncate">{link.username}</p>
                </div>
                <ExternalLink className="h-3.5 w-3.5 text-[#FAFAFA]/35 group-hover:text-[#FF6A3D]" />
              </a>
            ))}
          </div>
        </motion.div>
      )}

      {tab === "contact" && (
        <motion.div
          key="contact"
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-2xl border border-white/15 bg-[#111114] p-6 sm:p-8 space-y-6"
        >
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h3 className="font-display text-xl font-semibold text-[#FAFAFA]">Get in touch</h3>
              <p className="text-sm text-[#FAFAFA]/60 mt-1">
                Questions about a3.store, distributed systems, or collaboration?
              </p>
            </div>
            <span className="inline-flex items-center gap-2 rounded-full border border-[#FF6A3D]/35 bg-[#FF6A3D]/10 px-3 py-1 font-mono text-xs text-[#FF6A3D]">
              <MapPin className="h-3.5 w-3.5" />
              Open to opportunities
            </span>
          </div>

          <div className="grid sm:grid-cols-3 gap-3">
            <a
              href="https://github.com/Anas-github-acc/a3.store.git"
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-xl border border-white/10 bg-[#09090B] p-4 hover:border-[#FF6A3D]/45 transition-colors"
            >
              <Github className="h-5 w-5 text-[#FF6A3D] mb-2" />
              <p className="text-sm font-medium text-[#FAFAFA]">Repository</p>
              <p className="font-mono text-xs text-[#FAFAFA]/50 mt-0.5">Anas-github-acc/a3.store</p>
            </a>
            <a
              href="https://x.com/anas_stz"
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-xl border border-white/10 bg-[#09090B] p-4 hover:border-[#FF6A3D]/45 transition-colors"
            >
              <Twitter className="h-5 w-5 text-[#FF6A3D] mb-2" />
              <p className="text-sm font-medium text-[#FAFAFA]">X / Twitter</p>
              <p className="font-mono text-xs text-[#FAFAFA]/50 mt-0.5">@anas_stz</p>
            </a>
            <a
              href="https://www.linkedin.com/in/anas-um/"
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-xl border border-white/10 bg-[#09090B] p-4 hover:border-[#FF6A3D]/45 transition-colors"
            >
              <Linkedin className="h-5 w-5 text-[#FF6A3D] mb-2" />
              <p className="text-sm font-medium text-[#FAFAFA]">LinkedIn</p>
              <p className="font-mono text-xs text-[#FAFAFA]/50 mt-0.5">in/anas-um</p>
            </a>
          </div>
        </motion.div>
      )}
    </div>
  );
}
