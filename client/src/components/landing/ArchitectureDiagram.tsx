import { useState } from "react";
import { motion } from "framer-motion";
import { Layers, Cpu } from "lucide-react";

type ArchView = "eks" | "threads";

export function ArchitectureDiagram() {
  const [view, setView] = useState<ArchView>("eks");

  return (
    <div className="corner-ticks rounded-[20px] border border-white/15 bg-[#111114] overflow-hidden">
      {/* Header Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 bg-white/[0.02] px-5 py-4">
        <div className="flex items-center gap-2.5">
          <span className="h-2 w-2 rounded-full bg-[#FF6A3D]" />
          <span className="font-display text-sm font-semibold text-[#FAFAFA]">
            {view === "eks" ? "Amazon EKS & Observability Topology" : "Inside a Single kv-node Process"}
          </span>
        </div>

        <div className="inline-flex rounded-full border border-white/15 bg-[#09090B] p-1">
          <button
            type="button"
            onClick={() => setView("eks")}
            className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors ${
              view === "eks"
                ? "bg-[#FF6A3D] text-[#09090B]"
                : "text-[#FAFAFA]/65 hover:text-[#FAFAFA]"
            }`}
          >
            <Layers className="h-3.5 w-3.5" />
            Cloud / EKS
          </button>
          <button
            type="button"
            onClick={() => setView("threads")}
            className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors ${
              view === "threads"
                ? "bg-[#FF6A3D] text-[#09090B]"
                : "text-[#FAFAFA]/65 hover:text-[#FAFAFA]"
            }`}
          >
            <Cpu className="h-3.5 w-3.5" />
            Node Threads
          </button>
        </div>
      </div>

      {/* 2D Blueprint Canvas */}
      <div className="dot-pattern p-5 sm:p-8">
        {view === "eks" ? <EksTopologySvg /> : <NodeThreadsSvg />}
      </div>

      {/* Footer note */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 bg-white/[0.02] px-5 py-3.5 text-xs text-[#FAFAFA]/60">
        <span>
          Run locally with <code className="font-mono text-[#FF6A3D]">./scripts/docker.sh</code> or on minikube / Amazon EKS (<code className="font-mono text-[#FAFAFA]/85">k8s/</code> + <code className="font-mono text-[#FAFAFA]/85">infra/</code>).
        </span>
        <a
          href="https://github.com/Anas-github-acc/a3.store.git"
          target="_blank"
          rel="noopener noreferrer"
          className="font-mono text-[#FF6A3D] hover:underline"
        >
          View manifests →
        </a>
      </div>
    </div>
  );
}

function EksTopologySvg() {
  return (
    <svg viewBox="0 0 960 440" className="w-full h-auto" role="img" aria-label="a3.store EKS architecture diagram">
      {/* Cluster boundary */}
      <rect x="290" y="18" width="650" height="404" rx="16" fill="#09090B" fillOpacity="0.65" stroke="rgba(250,250,250,0.16)" strokeDasharray="6 5" />
      <text x="312" y="44" fill="rgba(250,250,250,0.55)" fontSize="12" fontFamily="JetBrains Mono">
        AMAZON EKS CLUSTER · PRIVATE SUBNET (10.0.0.0/24)
      </text>

      {/* Traffic Flow Lines */}
      <path d="M 118 96 L 160 96" stroke="#FF6A3D" strokeWidth="1.5" strokeDasharray="4 4" />
      <path d="M 270 96 L 325 96" stroke="#FF6A3D" strokeWidth="1.5" strokeDasharray="4 4" />
      <path d="M 405 128 L 405 166" stroke="rgba(250,250,250,0.3)" strokeWidth="1.4" />
      <path d="M 525 212 L 580 212" stroke="#FF6A3D" strokeWidth="1.6" />
      <path d="M 748 286 L 525 340" stroke="rgba(250,250,250,0.22)" strokeWidth="1.2" strokeDasharray="4 4" />

      {/* Animated Inbound Pulse */}
      <motion.circle
        r="4"
        fill="#FF6A3D"
        animate={{ cx: [118, 270, 405, 580], cy: [96, 96, 212, 212], opacity: [0, 1, 1, 0] }}
        transition={{ duration: 3.2, repeat: Infinity, ease: "easeInOut" }}
      />

      {/* Internet */}
      <g transform="translate(18, 66)">
        <rect width="100" height="60" rx="12" fill="#111114" stroke="rgba(250,250,250,0.18)" />
        <text x="50" y="28" textAnchor="middle" fill="#FAFAFA" fontSize="12" fontWeight="600" fontFamily="Bricolage Grotesque, Inter">
          Clients
        </text>
        <text x="50" y="45" textAnchor="middle" fill="rgba(250,250,250,0.5)" fontSize="10" fontFamily="JetBrains Mono">
          HTTP / gRPC
        </text>
      </g>

      {/* NLB */}
      <g transform="translate(160, 62)">
        <rect width="110" height="68" rx="12" fill="#111114" stroke="#FF6A3D" strokeWidth="1.4" />
        <text x="55" y="28" textAnchor="middle" fill="#FF6A3D" fontSize="11" fontWeight="600" fontFamily="JetBrains Mono">
          AWS NLB
        </text>
        <text x="55" y="45" textAnchor="middle" fill="rgba(250,250,250,0.65)" fontSize="10" fontFamily="JetBrains Mono">
          Public Subnet
        </text>
      </g>

      {/* Traefik Ingress */}
      <g transform="translate(325, 64)">
        <rect width="160" height="64" rx="12" fill="#111114" stroke="rgba(250,250,250,0.22)" />
        <text x="80" y="28" textAnchor="middle" fill="#FAFAFA" fontSize="12" fontWeight="600" fontFamily="Bricolage Grotesque, Inter">
          Traefik Ingress
        </text>
        <text x="80" y="46" textAnchor="middle" fill="rgba(250,250,250,0.55)" fontSize="10" fontFamily="JetBrains Mono">
          NodePort :30080/30443
        </text>
      </g>

      {/* API Pods */}
      <g transform="translate(325, 166)">
        <rect width="200" height="98" rx="12" fill="#111114" stroke="rgba(250,250,250,0.22)" />
        <text x="16" y="24" fill="#FAFAFA" fontSize="12" fontWeight="600" fontFamily="Bricolage Grotesque, Inter">
          API Gateway (Node.js)
        </text>
        <text x="16" y="42" fill="rgba(250,250,250,0.55)" fontSize="10" fontFamily="JetBrains Mono">
          Express + gRPC round_robin
        </text>
        <rect x="16" y="54" width="52" height="28" rx="6" fill="#09090B" stroke="rgba(255,106,61,0.45)" />
        <text x="42" y="72" textAnchor="middle" fill="#FF6A3D" fontSize="9.5" fontFamily="JetBrains Mono">
          api-0
        </text>
        <rect x="74" y="54" width="52" height="28" rx="6" fill="#09090B" stroke="rgba(255,106,61,0.45)" />
        <text x="100" y="72" textAnchor="middle" fill="#FF6A3D" fontSize="9.5" fontFamily="JetBrains Mono">
          api-1
        </text>
        <rect x="132" y="54" width="52" height="28" rx="6" fill="#09090B" stroke="rgba(250,250,250,0.2)" />
        <text x="158" y="72" textAnchor="middle" fill="rgba(250,250,250,0.7)" fontSize="9.5" fontFamily="JetBrains Mono">
          HPA
        </text>
      </g>

      {/* KV StatefulSet */}
      <g transform="translate(580, 96)">
        <rect width="336" height="190" rx="14" fill="#111114" stroke="#FF6A3D" strokeWidth="1.5" />
        <text x="18" y="28" fill="#FF6A3D" fontSize="12" fontWeight="600" fontFamily="JetBrains Mono">
          KV STATEFULSET (kv-headless :50051 / :8001)
        </text>

        {/* Gossip Mesh arcs */}
        <path d="M 65 88 Q 168 48 271 88" fill="none" stroke="rgba(255,106,61,0.45)" strokeWidth="1.2" strokeDasharray="3 3" />
        <path d="M 65 88 Q 116 66 168 88" fill="none" stroke="rgba(255,106,61,0.45)" strokeWidth="1.2" strokeDasharray="3 3" />
        <path d="M 168 88 Q 220 66 271 88" fill="none" stroke="rgba(255,106,61,0.45)" strokeWidth="1.2" strokeDasharray="3 3" />

        {["kv-0", "kv-1", "kv-2"].map((pod, idx) => (
          <g key={pod} transform={`translate(${22 + idx * 103}, 56)`}>
            <rect width="86" height="62" rx="10" fill="#09090B" stroke="rgba(250,250,250,0.22)" />
            <circle cx="72" cy="15" r="3.5" fill="#34D399" />
            <text x="12" y="20" fill="#FAFAFA" fontSize="11" fontWeight="600" fontFamily="JetBrains Mono">
              {pod}
            </text>
            <text x="12" y="38" fill="rgba(250,250,250,0.55)" fontSize="9" fontFamily="JetBrains Mono">
              Python + gRPC
            </text>
            <text x="12" y="52" fill="#34D399" fontSize="9" fontFamily="JetBrains Mono">
              WAL + Gossip
            </text>

            {/* PVC */}
            <rect y="74" width="86" height="32" rx="7" fill="#09090B" stroke="rgba(250,250,250,0.14)" />
            <text x="43" y="94" textAnchor="middle" fill="rgba(250,250,250,0.6)" fontSize="9.5" fontFamily="JetBrains Mono">
              EBS PVC
            </text>
          </g>
        ))}
      </g>

      {/* Observability Stack */}
      <g transform="translate(325, 294)">
        <rect width="320" height="104" rx="12" fill="#111114" stroke="rgba(250,250,250,0.2)" />
        <text x="18" y="26" fill="#FAFAFA" fontSize="12" fontWeight="600" fontFamily="Bricolage Grotesque, Inter">
          Observability & Telemetry
        </text>
        <rect x="18" y="42" width="88" height="44" rx="8" fill="#09090B" stroke="rgba(255,106,61,0.4)" />
        <text x="62" y="62" textAnchor="middle" fill="#FF6A3D" fontSize="10" fontFamily="JetBrains Mono">
          Prometheus
        </text>
        <text x="62" y="76" textAnchor="middle" fill="rgba(250,250,250,0.45)" fontSize="8.5" fontFamily="JetBrains Mono">
          /metrics
        </text>

        <rect x="116" y="42" width="88" height="44" rx="8" fill="#09090B" stroke="rgba(250,250,250,0.2)" />
        <text x="160" y="62" textAnchor="middle" fill="#FAFAFA" fontSize="10" fontFamily="JetBrains Mono">
          Grafana
        </text>
        <text x="160" y="76" textAnchor="middle" fill="rgba(250,250,250,0.45)" fontSize="8.5" fontFamily="JetBrains Mono">
          Dashboards
        </text>

        <rect x="214" y="42" width="88" height="44" rx="8" fill="#09090B" stroke="rgba(250,250,250,0.2)" />
        <text x="258" y="62" textAnchor="middle" fill="#FAFAFA" fontSize="10" fontFamily="JetBrains Mono">
          Loki
        </text>
        <text x="258" y="76" textAnchor="middle" fill="rgba(250,250,250,0.45)" fontSize="8.5" fontFamily="JetBrains Mono">
          AE JSON logs
        </text>
      </g>

      {/* NetworkPolicy badge */}
      <g transform="translate(670, 316)">
        <rect width="246" height="68" rx="12" fill="#111114" stroke="rgba(250,250,250,0.14)" />
        <text x="16" y="26" fill="#FAFAFA" fontSize="11" fontWeight="600" fontFamily="JetBrains Mono">
          Hardened K8s Controls
        </text>
        <text x="16" y="44" fill="rgba(250,250,250,0.55)" fontSize="9.5" fontFamily="JetBrains Mono">
          NetworkPolicies · PodDisruptionBudget
        </text>
        <text x="16" y="58" fill="rgba(250,250,250,0.55)" fontSize="9.5" fontFamily="JetBrains Mono">
          Readiness / Liveness probes (/healthz)
        </text>
      </g>
    </svg>
  );
}

function NodeThreadsSvg() {
  return (
    <svg viewBox="0 0 960 440" className="w-full h-auto" role="img" aria-label="kv-node internal thread architecture diagram">
      <rect x="24" y="18" width="912" height="404" rx="16" fill="#09090B" fillOpacity="0.65" stroke="rgba(250,250,250,0.18)" />
      <text x="48" y="46" fill="#FF6A3D" fontSize="12" fontFamily="JetBrains Mono">
        KV-NODE PYTHON PROCESS (kv-node/app/node.py)
      </text>

      {/* Top Row: 3 threads */}
      <g transform="translate(48, 72)">
        <rect width="256" height="106" rx="12" fill="#111114" stroke="rgba(250,250,250,0.2)" />
        <text x="18" y="28" fill="#FAFAFA" fontSize="13" fontWeight="600" fontFamily="Bricolage Grotesque, Inter">
          Main Thread
        </text>
        <text x="18" y="48" fill="rgba(250,250,250,0.6)" fontSize="10.5" fontFamily="JetBrains Mono">
          Orchestrates startup & env
        </text>
        <text x="18" y="68" fill="rgba(250,250,250,0.5)" fontSize="10" fontFamily="JetBrains Mono">
          NODE_NUM · REPLICATION_FACTOR
        </text>
        <text x="18" y="86" fill="#FF6A3D" fontSize="10" fontFamily="JetBrains Mono">
          node_up.labels(OWN_ID).set(1)
        </text>
      </g>

      <g transform="translate(332, 72)">
        <rect width="296" height="162" rx="12" fill="#111114" stroke="#FF6A3D" strokeWidth="1.4" />
        <text x="18" y="28" fill="#FF6A3D" fontSize="13" fontWeight="600" fontFamily="Bricolage Grotesque, Inter">
          gRPC ThreadPool (workers=20)
        </text>
        <text x="18" y="50" fill="rgba(250,250,250,0.75)" fontSize="10.5" fontFamily="JetBrains Mono">
          • Put / Get (client-facing RPCs)
        </text>
        <text x="18" y="70" fill="rgba(250,250,250,0.75)" fontSize="10.5" fontFamily="JetBrains Mono">
          • Replicate (async peer fan-out)
        </text>
        <text x="18" y="90" fill="rgba(250,250,250,0.75)" fontSize="10.5" fontFamily="JetBrains Mono">
          • GetChunkHash(chunk_id 0..15)
        </text>
        <text x="18" y="110" fill="rgba(250,250,250,0.75)" fontSize="10.5" fontFamily="JetBrains Mono">
          • FetchRange (stream KeyValuePair)
        </text>
        <text x="18" y="140" fill="#34D399" fontSize="10" fontFamily="JetBrains Mono">
          Port :50051 · proto/kv.proto
        </text>
      </g>

      <g transform="translate(656, 72)">
        <rect width="256" height="106" rx="12" fill="#111114" stroke="rgba(250,250,250,0.2)" />
        <text x="18" y="28" fill="#FAFAFA" fontSize="13" fontWeight="600" fontFamily="Bricolage Grotesque, Inter">
          Gossip HTTP (Uvicorn)
        </text>
        <text x="18" y="50" fill="rgba(250,250,250,0.7)" fontSize="10.5" fontFamily="JetBrains Mono">
          POST /gossip · GET /membership
        </text>
        <text x="18" y="70" fill="rgba(250,250,250,0.55)" fontSize="10" fontFamily="JetBrains Mono">
          GET /healthz · GET /metrics
        </text>
        <text x="18" y="88" fill="#FF6A3D" fontSize="10" fontFamily="JetBrains Mono">
          FastAPI on :8001
        </text>
      </g>

      {/* Bottom Worker Threads */}
      <g transform="translate(48, 200)">
        <rect width="256" height="96" rx="12" fill="#111114" stroke="rgba(250,250,250,0.2)" />
        <text x="18" y="28" fill="#FAFAFA" fontSize="13" fontWeight="600" fontFamily="Bricolage Grotesque, Inter">
          Gossip Loop Thread
        </text>
        <text x="18" y="50" fill="rgba(250,250,250,0.6)" fontSize="10.5" fontFamily="JetBrains Mono">
          Every 1.0s: increment hb
        </text>
        <text x="18" y="70" fill="#FF6A3D" fontSize="10" fontFamily="JetBrains Mono">
          Broadcast to GOSSIP_PEERS
        </text>
      </g>

      <g transform="translate(656, 200)">
        <rect width="256" height="96" rx="12" fill="#111114" stroke="rgba(250,250,250,0.2)" />
        <text x="18" y="28" fill="#FAFAFA" fontSize="13" fontWeight="600" fontFamily="Bricolage Grotesque, Inter">
          Anti-Entropy Loop Thread
        </text>
        <text x="18" y="50" fill="rgba(250,250,250,0.6)" fontSize="10.5" fontFamily="JetBrains Mono">
          Every 30s: SHA-256 chunk diff
        </text>
        <text x="18" y="70" fill="#FF6A3D" fontSize="10" fontFamily="JetBrains Mono">
          LWW merge via FetchRange
        </text>
      </g>

      {/* Arrows down to Storage */}
      <path d="M 480 234 L 480 318" stroke="#FF6A3D" strokeWidth="1.5" strokeDasharray="4 4" />
      <path d="M 784 296 L 784 318" stroke="#FF6A3D" strokeWidth="1.5" strokeDasharray="4 4" />
      <motion.circle
        r="4"
        fill="#FF6A3D"
        animate={{ cy: [236, 316], opacity: [0, 1, 0] }}
        transition={{ duration: 1.6, repeat: Infinity }}
        cx={480}
      />

      {/* SQLite WAL Base */}
      <g transform="translate(48, 320)">
        <rect width="864" height="78" rx="12" fill="#111114" stroke="#34D399" strokeWidth="1.3" />
        <text x="24" y="30" fill="#FAFAFA" fontSize="14" fontWeight="600" fontFamily="Bricolage Grotesque, Inter">
          SQLite Storage Engine (Thread-Local Connections)
        </text>
        <text x="24" y="52" fill="rgba(250,250,250,0.65)" fontSize="11" fontFamily="JetBrains Mono">
          PRAGMA journal_mode=WAL · PRAGMA synchronous=NORMAL · BEGIN IMMEDIATE + LWW (modified_at) guard
        </text>
      </g>
    </svg>
  );
}
