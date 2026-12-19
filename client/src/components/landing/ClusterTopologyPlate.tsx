import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Play, Power, RefreshCw, Database, Radio, ShieldCheck } from "lucide-react";

type SimPhase = "idle" | "writing" | "replicating" | "repaired";

export function ClusterTopologyPlate() {
  const [phase, setPhase] = useState<SimPhase>("idle");
  const [kv2Down, setKv2Down] = useState(false);
  const [kv2Stale, setKv2Stale] = useState(false);
  const [writeCount, setWriteCount] = useState(1);
  const [lastKey, setLastKey] = useState("user:101");
  const [logs, setLogs] = useState<string[]>([
    "[GOSSIP] membership converged: node-1, node-2, node-3 (hb=48)",
    "[WRITE] kv-0 | key=user:101 | ts=1766558611 | WAL commit OK",
    "[REPLICATE✓] kv-0 → kv-1 | key=user:101 | RF=2 satisfied",
  ]);

  const appendLog = (line: string) => {
    setLogs((prev) => [line, ...prev].slice(0, 4));
  };

  const triggerPut = () => {
    const nextNum = 101 + writeCount;
    const key = `user:${nextNum}`;
    setLastKey(key);
    setWriteCount((c) => c + 1);
    setPhase("writing");
    appendLog(`[WRITE] kv-0 | key=${key} | PRAGMA WAL commit OK`);

    setTimeout(() => {
      setPhase("replicating");
      if (kv2Down) {
        setKv2Stale(true);
        appendLog(`[REPLICATE✓] kv-0 → kv-1 OK | [REPLICATE✗] kv-2 unreachable (chunk=07 stale)`);
      } else {
        appendLog(`[REPLICATE✓] kv-0 → kv-1 & kv-2 | key=${key} replicated`);
      }
    }, 650);

    setTimeout(() => {
      setPhase("idle");
    }, 1600);
  };

  const toggleKv2 = () => {
    if (!kv2Down) {
      setKv2Down(true);
      appendLog("[GOSSIP] kv-2 missed heartbeats — marked unreachable");
    } else {
      setKv2Down(false);
      appendLog("[GOSSIP] kv-2 rejoined mesh — anti-entropy check queued");
    }
  };

  const triggerAntiEntropy = () => {
    if (kv2Down) {
      appendLog("[ANTI-ENTROPY] kv-2 offline — waiting for node recovery");
      return;
    }
    setPhase("repaired");
    setKv2Stale(false);
    appendLog("[ANTI-ENTROPY] GetChunkHash(0..15) mismatch @ chunk=07 → FetchRange repaired");
    setTimeout(() => setPhase("idle"), 1600);
  };

  // Gentle periodic heartbeat pulse log effect is purely visual; no fake metric drift
  useEffect(() => {
    return undefined;
  }, []);

  return (
    <div className="corner-ticks rounded-[20px] border border-white/15 bg-[#111114] overflow-hidden">
      {/* Control Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 bg-white/[0.02] px-5 py-3.5">
        <div className="flex items-center gap-3">
          <span className="inline-flex items-center gap-2 font-mono text-xs text-[#FAFAFA]/85">
            <span className="h-2 w-2 rounded-full bg-[#FF6A3D] shadow-[0_0_8px_#FF6A3D]" />
            Interactive Cluster Topology
          </span>
          <span className="hidden sm:inline-block font-mono text-[11px] text-[#FAFAFA]/45">
            RF=2 · 16 Chunks · LWW
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={triggerPut}
            className="inline-flex items-center gap-1.5 rounded-full bg-[#FF6A3D] px-3.5 py-1.5 text-xs font-semibold text-[#09090B] transition-opacity hover:opacity-90 active:scale-[0.98]"
          >
            <Play className="h-3 w-3 fill-current" />
            Simulate PUT
          </button>
          <button
            type="button"
            onClick={toggleKv2}
            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition-colors ${
              kv2Down
                ? "border-red-500/40 bg-red-500/10 text-red-300"
                : "border-white/15 bg-[#09090B] text-[#FAFAFA]/80 hover:border-white/30"
            }`}
          >
            <Power className="h-3 w-3" />
            {kv2Down ? "Bring kv-2 Up" : "Kill kv-2"}
          </button>
          <button
            type="button"
            onClick={triggerAntiEntropy}
            className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-[#09090B] px-3 py-1.5 text-xs font-medium text-[#FAFAFA]/80 transition-colors hover:border-[#FF6A3D]/50 hover:text-[#FF6A3D]"
          >
            <RefreshCw className={`h-3 w-3 ${phase === "repaired" ? "animate-spin text-[#FF6A3D]" : ""}`} />
            Anti-Entropy Sync
          </button>
        </div>
      </div>

      {/* 2D Animated Diagram Canvas */}
      <div className="relative dot-pattern px-4 py-6 sm:px-8 sm:py-8">
        <svg
          viewBox="0 0 880 340"
          className="w-full h-auto overflow-visible"
          role="img"
          aria-label="a3.store 2D animated cluster topology showing client PUT routing, gRPC replication, gossip mesh, and 16-chunk anti-entropy"
        >
          <defs>
            <marker id="arrowEmber" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse">
              <path d="M 0 1 L 10 5 L 0 9 z" fill="#FF6A3D" />
            </marker>
            <marker id="arrowMuted" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse">
              <path d="M 0 1 L 10 5 L 0 9 z" fill="rgba(250,250,250,0.35)" />
            </marker>
          </defs>

          {/* Connection Lines: Client -> API Gateway -> Hash Ring -> kv-0 */}
          <path
            d="M 150 170 L 235 170"
            stroke={phase === "writing" ? "#FF6A3D" : "rgba(250,250,250,0.2)"}
            strokeWidth="1.5"
            strokeDasharray="4 4"
            markerEnd={phase === "writing" ? "url(#arrowEmber)" : "url(#arrowMuted)"}
          />
          <path
            d="M 395 170 L 490 170"
            stroke={phase === "writing" ? "#FF6A3D" : "rgba(250,250,250,0.2)"}
            strokeWidth="1.5"
            markerEnd={phase === "writing" ? "url(#arrowEmber)" : "url(#arrowMuted)"}
          />

          {/* Hash Ring Circle */}
          <circle
            cx="655"
            cy="170"
            r="116"
            fill="none"
            stroke="rgba(250,250,250,0.10)"
            strokeWidth="1"
            strokeDasharray="4 6"
          />
          <circle
            cx="655"
            cy="170"
            r="74"
            fill="none"
            stroke="rgba(255,106,61,0.16)"
            strokeWidth="1"
          />
          <text x="655" y="165" textAnchor="middle" fill="rgba(250,250,250,0.45)" fontSize="10" fontFamily="JetBrains Mono">
            HASH RING
          </text>
          <text x="655" y="180" textAnchor="middle" fill="#FF6A3D" fontSize="10" fontFamily="JetBrains Mono">
            crc32(k) % 16
          </text>

          {/* Replication & Gossip Arcs between kv-0 (545,170), kv-1 (730,78), kv-2 (730,262) */}
          <path
            d="M 595 148 Q 645 95 695 88"
            fill="none"
            stroke={phase === "replicating" ? "#FF6A3D" : "rgba(250,250,250,0.22)"}
            strokeWidth={phase === "replicating" ? "2" : "1.2"}
            strokeDasharray="5 4"
          />
          <path
            d="M 595 192 Q 645 245 695 252"
            fill="none"
            stroke={
              kv2Down
                ? "rgba(239,68,68,0.45)"
                : phase === "replicating" || phase === "repaired"
                ? "#FF6A3D"
                : "rgba(250,250,250,0.22)"
            }
            strokeWidth={phase === "replicating" || phase === "repaired" ? "2" : "1.2"}
            strokeDasharray="5 4"
          />
          <path
            d="M 742 118 L 742 222"
            fill="none"
            stroke={kv2Down ? "rgba(239,68,68,0.3)" : "rgba(250,250,250,0.16)"}
            strokeWidth="1.2"
            strokeDasharray="3 4"
          />

          {/* Animated data packets */}
          {phase === "writing" && (
            <motion.circle
              r="5"
              fill="#FF6A3D"
              initial={{ cx: 150, cy: 170 }}
              animate={{ cx: 490, cy: 170 }}
              transition={{ duration: 0.55, ease: "easeInOut" }}
            />
          )}
          {phase === "replicating" && (
            <>
              <motion.circle
                r="4.5"
                fill="#FF6A3D"
                initial={{ cx: 590, cy: 145 }}
                animate={{ cx: 698, cy: 88 }}
                transition={{ duration: 0.6, ease: "easeOut" }}
              />
              {!kv2Down && (
                <motion.circle
                  r="4.5"
                  fill="#FF6A3D"
                  initial={{ cx: 590, cy: 195 }}
                  animate={{ cx: 698, cy: 252 }}
                  transition={{ duration: 0.6, ease: "easeOut" }}
                />
              )}
            </>
          )}
          {phase === "repaired" && !kv2Down && (
            <motion.circle
              r="5"
              fill="#34D399"
              initial={{ cx: 590, cy: 195 }}
              animate={{ cx: 698, cy: 252 }}
              transition={{ duration: 0.7, ease: "easeInOut" }}
            />
          )}

          {/* Node: Client */}
          <g transform="translate(24, 126)">
            <rect width="126" height="88" rx="14" fill="#09090B" stroke="rgba(250,250,250,0.18)" strokeWidth="1.2" />
            <text x="16" y="28" fill="rgba(250,250,250,0.5)" fontSize="10" fontFamily="JetBrains Mono">
              CLIENT / SDK
            </text>
            <text x="16" y="50" fill="#FAFAFA" fontSize="13" fontWeight="600" fontFamily="Bricolage Grotesque, Inter">
              PUT / GET
            </text>
            <rect x="16" y="60" width="94" height="18" rx="5" fill="rgba(255,106,61,0.12)" />
            <text x="63" y="73" textAnchor="middle" fill="#FF6A3D" fontSize="10" fontFamily="JetBrains Mono">
              {lastKey}
            </text>
          </g>

          {/* Node: API Gateway */}
          <g transform="translate(235, 118)">
            <rect width="160" height="104" rx="14" fill="#09090B" stroke={phase === "writing" ? "#FF6A3D" : "rgba(250,250,250,0.18)"} strokeWidth="1.3" />
            <text x="16" y="28" fill="rgba(250,250,250,0.5)" fontSize="10" fontFamily="JetBrains Mono">
              API GATEWAY
            </text>
            <text x="16" y="50" fill="#FAFAFA" fontSize="14" fontWeight="600" fontFamily="Bricolage Grotesque, Inter">
              Express → gRPC
            </text>
            <text x="16" y="70" fill="rgba(250,250,250,0.6)" fontSize="10.5" fontFamily="JetBrains Mono">
              round_robin LB
            </text>
            <text x="16" y="88" fill="#FF6A3D" fontSize="10" fontFamily="JetBrains Mono">
              /api/kv/:key
            </text>
          </g>

          {/* KV Node 0 (Primary Coordinator) */}
          <g transform="translate(490, 118)">
            <rect width="124" height="104" rx="14" fill="#09090B" stroke="#FF6A3D" strokeWidth="1.5" />
            <circle cx="106" cy="20" r="4" fill="#34D399" />
            <text x="14" y="24" fill="#FF6A3D" fontSize="11" fontWeight="600" fontFamily="JetBrains Mono">
              kv-0 (node-1)
            </text>
            <text x="14" y="45" fill="#FAFAFA" fontSize="12" fontWeight="600" fontFamily="Bricolage Grotesque, Inter">
              Coordinator
            </text>
            <text x="14" y="64" fill="rgba(250,250,250,0.55)" fontSize="10" fontFamily="JetBrains Mono">
              gRPC :50051
            </text>
            <text x="14" y="79" fill="rgba(250,250,250,0.55)" fontSize="10" fontFamily="JetBrains Mono">
              Gossip :8001
            </text>
            <text x="14" y="94" fill="#34D399" fontSize="9.5" fontFamily="JetBrains Mono">
              SQLite WAL · OK
            </text>
          </g>

          {/* KV Node 1 (Replica) */}
          <g transform="translate(698, 36)">
            <rect width="146" height="86" rx="14" fill="#09090B" stroke={phase === "replicating" ? "#FF6A3D" : "rgba(250,250,250,0.22)"} strokeWidth="1.3" />
            <circle cx="128" cy="20" r="4" fill="#34D399" />
            <text x="14" y="24" fill="#FAFAFA" fontSize="11" fontWeight="600" fontFamily="JetBrains Mono">
              kv-1 (node-2)
            </text>
            <text x="14" y="44" fill="rgba(250,250,250,0.65)" fontSize="10.5" fontFamily="JetBrains Mono">
              Replicate RPC
            </text>
            <text x="14" y="62" fill="rgba(250,250,250,0.45)" fontSize="10" fontFamily="JetBrains Mono">
              :50052 / :8002
            </text>
            <text x="14" y="77" fill="#34D399" fontSize="9.5" fontFamily="JetBrains Mono">
              SQLite WAL · SYNC
            </text>
          </g>

          {/* KV Node 2 (Replica / Fault Testable) */}
          <g transform="translate(698, 218)">
            <rect
              width="146"
              height="86"
              rx="14"
              fill="#09090B"
              stroke={
                kv2Down
                  ? "#EF4444"
                  : kv2Stale
                  ? "#F59E0B"
                  : phase === "repaired"
                  ? "#34D399"
                  : "rgba(250,250,250,0.22)"
              }
              strokeWidth="1.4"
            />
            <circle
              cx="128"
              cy="20"
              r="4"
              fill={kv2Down ? "#EF4444" : kv2Stale ? "#F59E0B" : "#34D399"}
            />
            <text x="14" y="24" fill="#FAFAFA" fontSize="11" fontWeight="600" fontFamily="JetBrains Mono">
              kv-2 (node-3)
            </text>
            <text x="14" y="44" fill="rgba(250,250,250,0.65)" fontSize="10.5" fontFamily="JetBrains Mono">
              {kv2Down ? "NODE OFFLINE" : kv2Stale ? "CHUNK 07 STALE" : "Anti-Entropy Peer"}
            </text>
            <text x="14" y="62" fill="rgba(250,250,250,0.45)" fontSize="10" fontFamily="JetBrains Mono">
              :50053 / :8003
            </text>
            <text
              x="14"
              y="77"
              fill={kv2Down ? "#EF4444" : kv2Stale ? "#F59E0B" : "#34D399"}
              fontSize="9.5"
              fontFamily="JetBrains Mono"
            >
              {kv2Down ? "Heartbeat missed" : kv2Stale ? "Needs FetchRange" : "SQLite WAL · SYNC"}
            </text>
          </g>
        </svg>

        {/* Live Protocol Trace Mini-Feed */}
        <div className="mt-4 rounded-xl border border-white/10 bg-[#09090B]/90 px-4 py-3 font-mono text-[11px] space-y-1">
          <AnimatePresence initial={false}>
            {logs.map((line, i) => (
              <motion.div
                key={`${line}-${i}`}
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: i === 0 ? 1 : 0.65 - i * 0.12, y: 0 }}
                className="truncate text-[#FAFAFA]"
              >
                <span className="text-[#FF6A3D] mr-2">›</span>
                {line}
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      </div>

      {/* Bottom Pipeline Strip (ferrow .flow style) */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-t border-white/10 bg-white/[0.02] px-5 py-4">
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-[#09090B] px-3 py-1 text-[#FAFAFA]/80">
            <Database className="h-3 w-3 text-[#FF6A3D]" />
            SQLite WAL
          </span>
          <span className="text-[#FAFAFA]/30">→</span>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-[#09090B] px-3 py-1 text-[#FAFAFA]/80">
            <Radio className="h-3 w-3 text-[#FF6A3D]" />
            1s Gossip Heartbeat
          </span>
          <span className="text-[#FAFAFA]/30">→</span>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#FF6A3D]/40 bg-[#FF6A3D]/10 px-3 py-1 text-[#FF6A3D] font-medium">
            <ShieldCheck className="h-3 w-3" />
            30s 16-Chunk Anti-Entropy
          </span>
        </div>

        <span className="font-mono text-[11px] text-[#FAFAFA]/45">
          proto/kv.proto · Put / Get / Replicate / GetChunkHash / FetchRange
        </span>
      </div>
    </div>
  );
}
