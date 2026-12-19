import { motion } from "framer-motion";

/**
 * 2D Animated Diagram 1: Consistent Hashing & Async Replication (grpc_server.py)
 */
export function HashReplicationDiagram() {
  return (
    <div className="relative rounded-xl border border-white/10 bg-[#09090B] p-4 overflow-hidden dot-pattern">
      <svg viewBox="0 0 360 220" className="w-full h-auto" aria-hidden>
        {/* Hash Ring */}
        <circle cx="195" cy="110" r="76" fill="none" stroke="rgba(250,250,250,0.14)" strokeWidth="1.2" strokeDasharray="4 4" />
        <circle cx="195" cy="110" r="50" fill="none" stroke="rgba(255,106,61,0.18)" strokeWidth="1" />

        {/* Inbound Put arrow */}
        <path d="M 38 110 L 104 110" stroke="#FF6A3D" strokeWidth="1.5" strokeDasharray="4 3" />
        <motion.circle
          r="4"
          fill="#FF6A3D"
          animate={{ cx: [38, 108], opacity: [0, 1, 0] }}
          transition={{ duration: 2.2, repeat: Infinity, ease: "easeInOut" }}
          cy={110}
        />

        {/* Async fan-out arcs from kv-0 (118,110) to kv-1 (250,55) and kv-2 (250,165) */}
        <path d="M 134 98 Q 186 52 238 56" fill="none" stroke="#FF6A3D" strokeWidth="1.4" strokeDasharray="5 4" />
        <path d="M 134 122 Q 186 168 238 164" fill="none" stroke="rgba(250,250,250,0.28)" strokeWidth="1.2" strokeDasharray="5 4" />

        <motion.circle
          r="3.5"
          fill="#FF6A3D"
          animate={{ cx: [134, 186, 238], cy: [98, 60, 56], opacity: [0, 1, 0] }}
          transition={{ duration: 2.2, repeat: Infinity, delay: 0.7 }}
        />

        {/* Client box */}
        <g transform="translate(8, 86)">
          <rect width="62" height="48" rx="8" fill="#111114" stroke="rgba(250,250,250,0.18)" />
          <text x="31" y="21" textAnchor="middle" fill="#FF6A3D" fontSize="9.5" fontFamily="JetBrains Mono">
            Put()
          </text>
          <text x="31" y="36" textAnchor="middle" fill="rgba(250,250,250,0.65)" fontSize="8.5" fontFamily="JetBrains Mono">
            ts=LWW
          </text>
        </g>

        {/* kv-0 Primary */}
        <g transform="translate(96, 86)">
          <rect width="58" height="48" rx="10" fill="#111114" stroke="#FF6A3D" strokeWidth="1.4" />
          <text x="29" y="22" textAnchor="middle" fill="#FAFAFA" fontSize="10" fontWeight="600" fontFamily="JetBrains Mono">
            kv-0
          </text>
          <text x="29" y="36" textAnchor="middle" fill="#34D399" fontSize="8.5" fontFamily="JetBrains Mono">
            WAL OK
          </text>
        </g>

        {/* kv-1 Replica */}
        <g transform="translate(242, 32)">
          <rect width="84" height="46" rx="10" fill="#111114" stroke="rgba(255,106,61,0.55)" strokeWidth="1.2" />
          <text x="42" y="20" textAnchor="middle" fill="#FAFAFA" fontSize="10" fontWeight="600" fontFamily="JetBrains Mono">
            kv-1 (RF-1)
          </text>
          <text x="42" y="35" textAnchor="middle" fill="#FF6A3D" fontSize="8.5" fontFamily="JetBrains Mono">
            Replicate()
          </text>
        </g>

        {/* kv-2 Successor */}
        <g transform="translate(242, 142)">
          <rect width="84" height="46" rx="10" fill="#111114" stroke="rgba(250,250,250,0.2)" strokeWidth="1.2" />
          <text x="42" y="20" textAnchor="middle" fill="#FAFAFA" fontSize="10" fontWeight="600" fontFamily="JetBrains Mono">
            kv-2
          </text>
          <text x="42" y="35" textAnchor="middle" fill="rgba(250,250,250,0.5)" fontSize="8.5" fontFamily="JetBrains Mono">
            Ring peer
          </text>
        </g>

        <text x="195" y="114" textAnchor="middle" fill="rgba(250,250,250,0.5)" fontSize="9" fontFamily="JetBrains Mono">
          hash(k) % N
        </text>
      </svg>
    </div>
  );
}

/**
 * 2D Animated Diagram 2: Decentralized Gossip Membership (gossip.py)
 */
export function GossipMeshDiagram() {
  return (
    <div className="relative rounded-xl border border-white/10 bg-[#09090B] p-4 overflow-hidden dot-pattern">
      <svg viewBox="0 0 360 220" className="w-full h-auto" aria-hidden>
        {/* Peer mesh connections */}
        <line x1="180" y1="54" x2="86" y2="164" stroke="rgba(250,250,250,0.18)" strokeWidth="1.2" strokeDasharray="4 4" />
        <line x1="180" y1="54" x2="274" y2="164" stroke="rgba(250,250,250,0.18)" strokeWidth="1.2" strokeDasharray="4 4" />
        <line x1="86" y1="164" x2="274" y2="164" stroke="rgba(250,250,250,0.18)" strokeWidth="1.2" strokeDasharray="4 4" />

        {/* Epidemic heartbeat pulses */}
        <motion.circle
          r="4"
          fill="#FF6A3D"
          animate={{ cx: [180, 86], cy: [54, 164], opacity: [0, 1, 0] }}
          transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}
        />
        <motion.circle
          r="4"
          fill="#FF6A3D"
          animate={{ cx: [86, 274], cy: [164, 164], opacity: [0, 1, 0] }}
          transition={{ duration: 1.8, repeat: Infinity, delay: 0.6, ease: "easeInOut" }}
        />
        <motion.circle
          r="4"
          fill="#34D399"
          animate={{ cx: [274, 180], cy: [164, 54], opacity: [0, 1, 0] }}
          transition={{ duration: 1.8, repeat: Infinity, delay: 1.2, ease: "easeInOut" }}
        />

        {/* Center label */}
        <rect x="132" y="108" width="96" height="24" rx="12" fill="#111114" stroke="rgba(255,106,61,0.35)" />
        <text x="180" y="124" textAnchor="middle" fill="#FF6A3D" fontSize="9.5" fontFamily="JetBrains Mono">
          1.0s /gossip
        </text>

        {/* node-1 */}
        <g transform="translate(128, 22)">
          <rect width="104" height="44" rx="10" fill="#111114" stroke="#FF6A3D" strokeWidth="1.3" />
          <circle cx="90" cy="14" r="3.5" fill="#34D399" />
          <text x="14" y="19" fill="#FAFAFA" fontSize="10" fontWeight="600" fontFamily="JetBrains Mono">
            node-1
          </text>
          <text x="14" y="34" fill="rgba(250,250,250,0.55)" fontSize="9" fontFamily="JetBrains Mono">
            :8001 · hb=48
          </text>
        </g>

        {/* node-2 */}
        <g transform="translate(26, 148)">
          <rect width="104" height="44" rx="10" fill="#111114" stroke="rgba(250,250,250,0.22)" strokeWidth="1.2" />
          <circle cx="90" cy="14" r="3.5" fill="#34D399" />
          <text x="14" y="19" fill="#FAFAFA" fontSize="10" fontWeight="600" fontFamily="JetBrains Mono">
            node-2
          </text>
          <text x="14" y="34" fill="rgba(250,250,250,0.55)" fontSize="9" fontFamily="JetBrains Mono">
            :8002 · hb=48
          </text>
        </g>

        {/* node-3 */}
        <g transform="translate(230, 148)">
          <rect width="104" height="44" rx="10" fill="#111114" stroke="rgba(250,250,250,0.22)" strokeWidth="1.2" />
          <circle cx="90" cy="14" r="3.5" fill="#34D399" />
          <text x="14" y="19" fill="#FAFAFA" fontSize="10" fontWeight="600" fontFamily="JetBrains Mono">
            node-3
          </text>
          <text x="14" y="34" fill="rgba(250,250,250,0.55)" fontSize="9" fontFamily="JetBrains Mono">
            :8003 · hb=47
          </text>
        </g>
      </svg>
    </div>
  );
}

/**
 * 2D Animated Diagram 3: 16-Chunk Anti-Entropy Repair (anti_entropy.py)
 */
export function AntiEntropyChunkDiagram() {
  const chunks = Array.from({ length: 16 }, (_, i) => i);

  return (
    <div className="relative rounded-xl border border-white/10 bg-[#09090B] p-4 overflow-hidden dot-pattern">
      <svg viewBox="0 0 360 220" className="w-full h-auto" aria-hidden>
        {/* Left Peer Grid: kv-0 */}
        <text x="20" y="28" fill="#FAFAFA" fontSize="10" fontWeight="600" fontFamily="JetBrains Mono">
          kv-0 (16 chunks)
        </text>
        {chunks.map((c) => {
          const col = c % 4;
          const row = Math.floor(c / 4);
          const isMismatch = c === 7;
          return (
            <rect
              key={`l-${c}`}
              x={20 + col * 24}
              y={40 + row * 24}
              width="19"
              height="19"
              rx="4"
              fill={isMismatch ? "rgba(255,106,61,0.24)" : "rgba(250,250,250,0.06)"}
              stroke={isMismatch ? "#FF6A3D" : "rgba(250,250,250,0.16)"}
              strokeWidth="1.1"
            />
          );
        })}

        {/* Right Peer Grid: kv-2 */}
        <text x="244" y="28" fill="#FAFAFA" fontSize="10" fontWeight="600" fontFamily="JetBrains Mono">
          kv-2 (16 chunks)
        </text>
        {chunks.map((c) => {
          const col = c % 4;
          const row = Math.floor(c / 4);
          const isMismatch = c === 7;
          return (
            <rect
              key={`r-${c}`}
              x={244 + col * 24}
              y={40 + row * 24}
              width="19"
              height="19"
              rx="4"
              fill={isMismatch ? "rgba(255,106,61,0.24)" : "rgba(250,250,250,0.06)"}
              stroke={isMismatch ? "#FF6A3D" : "rgba(250,250,250,0.16)"}
              strokeWidth="1.1"
            />
          );
        })}

        {/* Comparison & Repair Stream between chunk 7 */}
        <path
          d="M 118 74 L 242 74"
          stroke="#FF6A3D"
          strokeWidth="1.5"
          strokeDasharray="4 4"
        />
        <motion.circle
          r="4"
          fill="#FF6A3D"
          animate={{ cx: [120, 240], opacity: [0, 1, 0] }}
          transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
          cy={74}
        />

        {/* Labels */}
        <rect x="132" y="48" width="96" height="20" rx="6" fill="#111114" stroke="rgba(255,106,61,0.45)" />
        <text x="180" y="61" textAnchor="middle" fill="#FF6A3D" fontSize="8.5" fontFamily="JetBrains Mono">
          FetchRange(7)
        </text>

        <rect x="20" y="152" width="320" height="46" rx="10" fill="#111114" stroke="rgba(250,250,250,0.14)" />
        <text x="34" y="172" fill="#FF6A3D" fontSize="9.5" fontFamily="JetBrains Mono">
          chunk=07 SHA-256 mismatch (a94f ≠ 3c12)
        </text>
        <text x="34" y="188" fill="rgba(250,250,250,0.58)" fontSize="9" fontFamily="JetBrains Mono">
          Only 1/16th of keyspace streamed · LWW merge
        </text>
      </svg>
    </div>
  );
}
