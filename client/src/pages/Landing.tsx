import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Github, Terminal } from "lucide-react";
import { ClusterTopologyPlate } from "@/components/landing/ClusterTopologyPlate";
import {
  HashReplicationDiagram,
  GossipMeshDiagram,
  AntiEntropyChunkDiagram,
} from "@/components/landing/MechanicsDiagrams";
import { ArchitectureDiagram } from "@/components/landing/ArchitectureDiagram";
import { TechStack } from "@/components/landing/TechStack";
import { InfoTabs } from "@/components/landing/InfoTabs";

interface RpcDoc {
  id: string;
  label: string;
  signature: string;
  source: string;
  summary: string;
}

const RPC_SOURCES: RpcDoc[] = [
  {
    id: "put",
    label: "Put",
    signature: "rpc Put(PutRequest) returns (PutResponse)",
    source: "kv-node/app/grpc_server.py → KeyValueServicer.Put",
    summary:
      "Persists (key, value, modified_at) atomically in local SQLite WAL, selects R replicas via deterministic ring hashing, and spawns async Replicate threads.",
  },
  {
    id: "get",
    label: "Get",
    signature: "rpc Get(GetRequest) returns (GetResponse)",
    source: "kv-node/app/grpc_server.py → KeyValueServicer.Get",
    summary:
      "Reads (value, modified_at) from the node's thread-local SQLite connection and returns found status alongside responding node own_id.",
  },
  {
    id: "replicate",
    label: "Replicate",
    signature: "rpc Replicate(PutRequest) returns (PutResponse)",
    source: "kv-node/app/grpc_server.py → KeyValueServicer.Replicate",
    summary:
      "Internal peer-to-peer RPC. Enforces Last-Write-Wins in SQLite (BEGIN IMMEDIATE): ignores stale writes when existing modified_at >= incoming timestamp.",
  },
  {
    id: "chunkhash",
    label: "GetChunkHash",
    signature: "rpc GetChunkHash(ChunkRequest) returns (ChunkHashResponse)",
    source: "kv-node/app/anti_entropy.py → compute_chunk_hash",
    summary:
      "Computes a deterministic SHA-256 digest over sorted (key, value, modified_at) pairs belonging to chunk_id (crc32(key) % 16).",
  },
  {
    id: "fetchrange",
    label: "FetchRange",
    signature: "rpc FetchRange(RangeRequest) returns (stream KeyValuePair)",
    source: "kv-node/app/anti_entropy.py → repair_chunk_from_peer",
    summary:
      "Streams all key-value pairs for a mismatched chunk so the lagging node merges newer records without transferring the entire database.",
  },
  {
    id: "gossip",
    label: "POST /gossip",
    signature: "POST /gossip { node_id, addr, heartbeat }",
    source: "kv-node/app/gossip.py → start_gossip_loop",
    summary:
      "Broadcast every 1.0s over FastAPI HTTP. Peers merge higher heartbeat counters into the local membership map with zero central coordinator.",
  },
];

const CHUNK_ROWS = [
  { chunk: "chunk-02 · user:*", naive: "Stale until manual copy", baseAge: 2 },
  { chunk: "chunk-07 · session:*", naive: "Missed during restart", baseAge: 6 },
  { chunk: "chunk-11 · order:*", naive: "Diverged on partition", baseAge: 11 },
  { chunk: "chunk-14 · config:*", naive: "No hash verification", baseAge: 17 },
  { chunk: "chunk-15 · token:*", naive: "Manual reconciliation", baseAge: 23 },
];

export default function Landing() {
  const [selectedRpc, setSelectedRpc] = useState<RpcDoc>(RPC_SOURCES[0]);
  const [tickSec, setTickSec] = useState(0);

  useEffect(() => {
    const id = window.setInterval(() => {
      setTickSec((s) => (s + 1) % 30);
    }, 1000);
    return () => window.clearInterval(id);
  }, []);

  return (
    <div className="min-h-screen bg-[#09090B] text-[#FAFAFA]">
      {/* Sticky Minimal Navigation */}
      <header className="sticky top-0 z-50 border-b border-white/10 bg-[#09090B]/90 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-[1200px] items-center justify-between gap-4 px-4 sm:px-6">
          <Link to="/" className="inline-flex items-center gap-2.5">
            <img src="/a3store-icon.svg" alt="a3.store icon" className="h-7 w-7" />
            <span className="font-display text-lg font-semibold tracking-tight text-[#FAFAFA]">
              a3.store
            </span>
          </Link>

          <nav className="hidden md:flex items-center gap-6 text-sm text-[#FAFAFA]/65">
            <a href="#mechanics" className="hover:text-[#FAFAFA] transition-colors">
              Core mechanics
            </a>
            <a href="#how" className="hover:text-[#FAFAFA] transition-colors">
              How state converges
            </a>
            <a href="#architecture" className="hover:text-[#FAFAFA] transition-colors">
              Architecture
            </a>
            <a href="#stack" className="hover:text-[#FAFAFA] transition-colors">
              Stack
            </a>
          </nav>

          <div className="flex items-center gap-2.5">
            <a
              href="https://github.com/Anas-github-acc/a3.store.git"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="a3.store on GitHub"
              className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/15 text-[#FAFAFA]/75 hover:border-white/35 hover:text-[#FAFAFA] transition-colors"
            >
              <Github className="h-4 w-4" />
            </a>
            <Link
              to="/dashboard"
              className="inline-flex h-9 items-center gap-1.5 rounded-full bg-[#FF6A3D] px-4 text-xs sm:text-sm font-semibold text-[#09090B] hover:opacity-90 transition-opacity"
            >
              Dashboard
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </header>

      <main>
        {/* Hero Section */}
        <section className="mx-auto max-w-[1200px] px-4 sm:px-6 pt-8 pb-14 sm:pt-12">
          <div className="inline-flex items-center gap-2.5 rounded-full border border-white/15 bg-[#111114] px-3.5 py-1.5 font-mono text-xs uppercase tracking-wider text-[#FAFAFA]/75">
            <span className="h-2 w-2 rounded-full bg-[#FF6A3D] shadow-[0_0_8px_#FF6A3D]" />
            Leaderless Distributed Key-Value Store
          </div>

          <h1 className="mt-6 font-display text-4xl sm:text-6xl lg:text-[76px] font-semibold tracking-[-0.04em] leading-[0.98] text-balance">
            Every write replicates.{" "}
            <span className="text-[#FAFAFA]/45">Every partition heals.</span>
          </h1>

          <div className="mt-8 flex flex-wrap items-end justify-between gap-6">
            <p className="max-w-[580px] text-base sm:text-lg leading-relaxed text-[#FAFAFA]/65">
              a3.store is a minimal Dynamo-inspired distributed database built in Python with gRPC replication, 1-second gossip membership, 16-chunk SHA-256 anti-entropy repair, and SQLite WAL persistence.
            </p>
            <div className="flex flex-wrap gap-3">
              <Link
                to="/dashboard"
                className="inline-flex h-11 items-center gap-2 rounded-full bg-[#FF6A3D] px-6 text-sm font-semibold text-[#09090B] hover:opacity-90 transition-opacity"
              >
                Open Dashboard
                <ArrowRight className="h-4 w-4" />
              </Link>
              <a
                href="#how"
                className="inline-flex h-11 items-center gap-2 rounded-full border border-white/15 bg-[#111114] px-6 text-sm font-medium text-[#FAFAFA] hover:border-white/30 transition-colors"
              >
                See how state converges
              </a>
            </div>
          </div>

          {/* Interactive 2D Cluster Topology Plate */}
          <div className="mt-10">
            <ClusterTopologyPlate />
          </div>
        </section>

        {/* Chapter 01: Core Mechanics (ferrow sticky left + stacked 2D animated entries) */}
        <section id="mechanics" className="mx-auto max-w-[1200px] px-4 sm:px-6 pt-20 sm:pt-28">
          <div className="grid lg:grid-cols-12 gap-10 lg:gap-12 items-start">
            <header className="lg:col-span-4 lg:sticky lg:top-24 space-y-4">
              <p className="inline-flex items-center gap-2.5 font-mono text-xs uppercase tracking-wider text-[#FAFAFA]/65">
                <span className="inline-grid place-items-center min-w-[28px] h-5 px-1.5 rounded border border-white/15 text-[#FF6A3D]">
                  01
                </span>
                Core mechanics
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-semibold tracking-[-0.035em] leading-[1.06]">
                Three loops.{" "}
                <span className="text-[#FAFAFA]/45">Zero central coordinators.</span>
              </h2>
              <p className="text-sm sm:text-base text-[#FAFAFA]/60 leading-relaxed">
                Every kv-node process runs identical subsystems. Client requests land on any node, replicate across hash-ring peers, and converge automatically in the background.
              </p>
            </header>

            <div className="lg:col-span-8 space-y-4">
              <article className="grid md:grid-cols-11 gap-5 items-center rounded-[20px] border border-white/15 bg-[#111114] p-4 sm:p-5">
                <div className="md:col-span-6">
                  <HashReplicationDiagram />
                </div>
                <div className="md:col-span-5 space-y-3 pr-2">
                  <p className="inline-flex items-center gap-2 font-mono text-xs text-[#FAFAFA]/60">
                    <span className="inline-grid place-items-center w-5 h-5 rounded-full bg-[#FF6A3D]/15 text-[#FF6A3D] text-[11px]">
                      01
                    </span>
                    Deterministic fan-out
                  </p>
                  <h3 className="font-display text-xl font-semibold tracking-tight">
                    Hash-ring writes & async replication.
                  </h3>
                  <p className="text-sm text-[#FAFAFA]/60 leading-relaxed">
                    Incoming Put requests commit locally to SQLite WAL first, then replicate on background threads to R-1 successor peers selected via sorted ring hashing.
                  </p>
                  <ul className="flex flex-wrap gap-1.5 pt-1">
                    {["grpc_server.py", "RF=2", "Last-Write-Wins"].map((tag) => (
                      <li
                        key={tag}
                        className="rounded-full border border-white/10 bg-[#09090B] px-2.5 py-0.5 font-mono text-[11px] text-[#FAFAFA]/65"
                      >
                        {tag}
                      </li>
                    ))}
                  </ul>
                </div>
              </article>

              <article className="grid md:grid-cols-11 gap-5 items-center rounded-[20px] border border-white/15 bg-[#111114] p-4 sm:p-5">
                <div className="md:col-span-6">
                  <GossipMeshDiagram />
                </div>
                <div className="md:col-span-5 space-y-3 pr-2">
                  <p className="inline-flex items-center gap-2 font-mono text-xs text-[#FAFAFA]/60">
                    <span className="inline-grid place-items-center w-5 h-5 rounded-full bg-[#FF6A3D]/15 text-[#FF6A3D] text-[11px]">
                      02
                    </span>
                    Decentralized membership
                  </p>
                  <h3 className="font-display text-xl font-semibold tracking-tight">
                    1-second epidemic gossip mesh.
                  </h3>
                  <p className="text-sm text-[#FAFAFA]/60 leading-relaxed">
                    Every node increments its heartbeat counter every second and pushes it via HTTP POST /gossip to peers. Membership converges without etcd or ZooKeeper.
                  </p>
                  <ul className="flex flex-wrap gap-1.5 pt-1">
                    {["gossip.py", "FastAPI :8001", "1.0s interval"].map((tag) => (
                      <li
                        key={tag}
                        className="rounded-full border border-white/10 bg-[#09090B] px-2.5 py-0.5 font-mono text-[11px] text-[#FAFAFA]/65"
                      >
                        {tag}
                      </li>
                    ))}
                  </ul>
                </div>
              </article>

              <article className="grid md:grid-cols-11 gap-5 items-center rounded-[20px] border border-white/15 bg-[#111114] p-4 sm:p-5">
                <div className="md:col-span-6">
                  <AntiEntropyChunkDiagram />
                </div>
                <div className="md:col-span-5 space-y-3 pr-2">
                  <p className="inline-flex items-center gap-2 font-mono text-xs text-[#FAFAFA]/60">
                    <span className="inline-grid place-items-center w-5 h-5 rounded-full bg-[#FF6A3D]/15 text-[#FF6A3D] text-[11px]">
                      03
                    </span>
                    16-chunk SHA-256 repair
                  </p>
                  <h3 className="font-display text-xl font-semibold tracking-tight">
                    Only divergent chunks ever stream.
                  </h3>
                  <p className="text-sm text-[#FAFAFA]/60 leading-relaxed">
                    The keyspace is split into 16 CRC32 partitions. Every 30s, nodes compare SHA-256 digests via GetChunkHash and stream only mismatched ranges with FetchRange.
                  </p>
                  <ul className="flex flex-wrap gap-1.5 pt-1">
                    {["anti_entropy.py", "CRC32 % 16", "SHA-256"].map((tag) => (
                      <li
                        key={tag}
                        className="rounded-full border border-white/10 bg-[#09090B] px-2.5 py-0.5 font-mono text-[11px] text-[#FAFAFA]/65"
                      >
                        {tag}
                      </li>
                    ))}
                  </ul>
                </div>
              </article>
            </div>
          </div>
        </section>

        {/* Chapter 02: How State Converges (ferrow #how reference) */}
        <section id="how" className="mx-auto max-w-[1200px] px-4 sm:px-6 pt-20 sm:pt-28">
          <div className="grid lg:grid-cols-12 gap-10 lg:gap-12 items-start">
            <header className="lg:col-span-4 lg:sticky lg:top-24 space-y-4">
              <p className="inline-flex items-center gap-2.5 font-mono text-xs uppercase tracking-wider text-[#FAFAFA]/65">
                <span className="inline-grid place-items-center min-w-[28px] h-5 px-1.5 rounded border border-white/15 text-[#FF6A3D]">
                  02
                </span>
                How state converges
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-semibold tracking-[-0.035em] leading-[1.06]">
                Divergence heals every 30s.{" "}
                <span className="text-[#FAFAFA]/45">Not when someone pages you.</span>
              </h2>
              <p className="text-sm sm:text-base text-[#FAFAFA]/60 leading-relaxed">
                When a replica drops offline during a write, its chunk hash drifts. As soon as it rejoins gossip, the next anti-entropy sweep detects the exact 1/16th partition and repairs it using Last-Write-Wins timestamps.
              </p>
            </header>

            <div className="lg:col-span-8 space-y-6">
              {/* Ferrow-style Live Comparison Table */}
              <div className="rounded-[20px] border border-white/15 bg-[#111114] overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full border-collapse text-left">
                    <thead>
                      <tr className="border-b border-white/10">
                        <th className="p-4 sm:p-5 font-mono text-[11px] uppercase tracking-wider text-[#FAFAFA]/45 w-[38%]">
                          Keyspace Partition
                        </th>
                        <th className="p-4 sm:p-5 font-normal">
                          <span className="block text-sm font-medium text-[#FAFAFA]">
                            Unrepaired Node
                          </span>
                          <span className="inline-flex items-center gap-1.5 mt-1.5 rounded-full border border-white/15 px-2.5 py-0.5 text-[11px] text-[#FAFAFA]/65">
                            <span className="h-1.5 w-1.5 rounded-full bg-amber-400" />
                            Drifted
                          </span>
                        </th>
                        <th className="p-4 sm:p-5 font-normal bg-[#FF6A3D]/[0.06]">
                          <span className="block text-sm font-medium text-[#FAFAFA]">
                            a3.store Anti-Entropy
                          </span>
                          <span className="inline-flex items-center gap-1.5 mt-1.5 rounded-full border border-[#FF6A3D]/40 bg-[#FF6A3D]/15 px-2.5 py-0.5 text-[11px] text-[#FF6A3D]">
                            <span className="h-1.5 w-1.5 rounded-full bg-[#FF6A3D]" />
                            SHA-256 Verified
                          </span>
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/[0.06] font-mono text-xs">
                      {CHUNK_ROWS.map((row) => {
                        const age = (row.baseAge + tickSec) % 30;
                        const justSynced = age <= 2;
                        return (
                          <tr key={row.chunk}>
                            <td className="p-4 sm:px-5 text-[#FAFAFA]/90">{row.chunk}</td>
                            <td className="p-4 sm:px-5 text-[#FAFAFA]/45">{row.naive}</td>
                            <td className="p-4 sm:px-5 bg-[#FF6A3D]/[0.04] tabular-nums">
                              <span
                                className={`inline-block rounded px-2 py-0.5 transition-colors ${
                                  justSynced
                                    ? "bg-[#FF6A3D]/20 text-[#FF6A3D]"
                                    : "text-[#FAFAFA]/85"
                                }`}
                              >
                                verified {age}s ago
                              </span>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                    <tfoot>
                      <tr className="border-t border-white/10">
                        <th className="p-4 sm:p-5 text-sm font-medium text-[#FAFAFA]">
                          Replica Convergence
                        </th>
                        <td className="p-4 sm:p-5">
                          <span className="font-display text-2xl font-semibold text-[#FAFAFA]/60">
                            50%
                          </span>
                          <div className="mt-2 h-1 rounded-full bg-white/10 overflow-hidden">
                            <div className="h-full w-1/2 bg-white/35" />
                          </div>
                        </td>
                        <td className="p-4 sm:p-5 bg-[#FF6A3D]/[0.06]">
                          <span className="font-display text-2xl font-semibold text-[#FF6A3D]">
                            100%
                          </span>
                          <div className="mt-2 h-1 rounded-full bg-white/10 overflow-hidden">
                            <div className="h-full w-full bg-[#FF6A3D]" />
                          </div>
                        </td>
                      </tr>
                    </tfoot>
                  </table>
                </div>
              </div>

              {/* Ferrow-style Interactive RPC Source Inspector */}
              <div className="rounded-[20px] border border-white/15 bg-[#111114] p-5 sm:p-6 space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3.5">
                  <span className="font-mono text-xs text-[#FAFAFA]/65">
                    proto/kv.proto &amp; HTTP contracts
                  </span>
                  <span className="font-mono text-[11px] text-[#FF6A3D]">
                    Click an RPC to inspect handler
                  </span>
                </div>

                <div className="flex flex-wrap gap-2" role="group" aria-label="Protocol RPCs">
                  {RPC_SOURCES.map((rpc) => {
                    const active = selectedRpc.id === rpc.id;
                    return (
                      <button
                        key={rpc.id}
                        type="button"
                        aria-pressed={active}
                        onClick={() => setSelectedRpc(rpc)}
                        className={`rounded-full border px-3.5 py-1.5 font-mono text-xs transition-colors ${
                          active
                            ? "border-[#FF6A3D] bg-[#FF6A3D]/15 text-[#FF6A3D]"
                            : "border-white/15 bg-[#09090B] text-[#FAFAFA]/70 hover:border-white/30 hover:text-[#FAFAFA]"
                        }`}
                      >
                        {rpc.label}
                      </button>
                    );
                  })}
                </div>

                <div className="rounded-xl border border-white/10 bg-[#09090B] p-4 sm:p-5 space-y-3">
                  <code className="block font-mono text-xs sm:text-sm text-[#FF6A3D]">
                    {selectedRpc.signature}
                  </code>
                  <p className="text-sm text-[#FAFAFA]/80 leading-relaxed">{selectedRpc.summary}</p>
                  <p className="font-mono text-[11px] text-[#FAFAFA]/45 pt-1 border-t border-white/[0.06]">
                    Source: {selectedRpc.source}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Chapter 03: Cloud & Node Architecture */}
        <section id="architecture" className="mt-20 sm:mt-28 border-y border-white/10 bg-[#111114]/40 py-20 sm:py-24">
          <div className="mx-auto max-w-[1200px] px-4 sm:px-6 space-y-10">
            <div className="grid lg:grid-cols-12 gap-6 items-end">
              <div className="lg:col-span-7 space-y-3">
                <p className="inline-flex items-center gap-2.5 font-mono text-xs uppercase tracking-wider text-[#FAFAFA]/65">
                  <span className="inline-grid place-items-center min-w-[28px] h-5 px-1.5 rounded border border-white/15 text-[#FF6A3D]">
                    03
                  </span>
                  System architecture
                </p>
                <h2 className="font-display text-3xl sm:text-5xl font-semibold tracking-[-0.035em] leading-[1.04]">
                  Local in 3 minutes.{" "}
                  <span className="text-[#FAFAFA]/45">Production-ready on EKS.</span>
                </h2>
              </div>
              <p className="lg:col-span-5 text-sm sm:text-base text-[#FAFAFA]/60 leading-relaxed">
                Switch between the Amazon EKS cluster topology and the internal multi-threaded Python node architecture below.
              </p>
            </div>

            <ArchitectureDiagram />

            <ul className="grid md:grid-cols-3 gap-6 pt-2">
              <li className="border-t border-white/15 pt-4">
                <h3 className="font-display text-base font-semibold text-[#FAFAFA]">
                  StatefulSets &amp; EBS PVCs
                </h3>
                <p className="mt-1.5 text-sm text-[#FAFAFA]/60">
                  Each KV pod (`kv-0`, `kv-1`, `kv-2`) mounts dedicated persistent storage for its SQLite WAL database and survives pod restarts.
                </p>
              </li>
              <li className="border-t border-white/15 pt-4">
                <h3 className="font-display text-base font-semibold text-[#FAFAFA]">
                  Prometheus, Grafana &amp; Loki
                </h3>
                <p className="mt-1.5 text-sm text-[#FAFAFA]/60">
                  Every node exposes `/metrics` for gRPC latency histograms, replication counters, and structured JSON anti-entropy logs.
                </p>
              </li>
              <li className="border-t border-white/15 pt-4">
                <h3 className="font-display text-base font-semibold text-[#FAFAFA]">
                  One-Command Local Cluster
                </h3>
                <p className="mt-1.5 text-sm text-[#FAFAFA]/60">
                  Run `./scripts/docker.sh` or `./kvrun.sh` locally on ports 50051–50053 and 8001–8003 to test failover and repair immediately.
                </p>
              </li>
            </ul>
          </div>
        </section>

        {/* Chapter 04: Tech Stack & Quick Start */}
        <section id="stack" className="mx-auto max-w-[1200px] px-4 sm:px-6 pt-20 sm:pt-28 space-y-10">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div className="space-y-3">
              <p className="inline-flex items-center gap-2.5 font-mono text-xs uppercase tracking-wider text-[#FAFAFA]/65">
                <span className="inline-grid place-items-center min-w-[28px] h-5 px-1.5 rounded border border-white/15 text-[#FF6A3D]">
                  04
                </span>
                Technology foundation
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-semibold tracking-[-0.035em]">
                Minimal dependencies. <span className="text-[#FAFAFA]/45">Maximum clarity.</span>
              </h2>
            </div>

            <div className="inline-flex items-center gap-2.5 rounded-full border border-white/15 bg-[#111114] px-4 py-2 font-mono text-xs text-[#FAFAFA]/80">
              <Terminal className="h-3.5 w-3.5 text-[#FF6A3D]" />
              <code>./scripts/docker.sh</code>
            </div>
          </div>

          <TechStack />
        </section>

        {/* Chapter 05: Project & Developer */}
        <section id="about" className="mx-auto max-w-[1200px] px-4 sm:px-6 pt-20 sm:pt-28 space-y-8">
          <div className="space-y-3">
            <p className="inline-flex items-center gap-2.5 font-mono text-xs uppercase tracking-wider text-[#FAFAFA]/65">
              <span className="inline-grid place-items-center min-w-[28px] h-5 px-1.5 rounded border border-white/15 text-[#FF6A3D]">
                05
              </span>
              Project &amp; builder
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold tracking-[-0.035em]">
              Built in the open by Anas.
            </h2>
          </div>

          <InfoTabs />
        </section>

        {/* Final CTA Box (ferrow .cta-box style in obsidian + ember accent) */}
        <section className="mx-auto max-w-[1200px] px-4 sm:px-6 py-20 sm:py-28">
          <div className="corner-ticks rounded-[24px] border border-[#FF6A3D]/35 bg-[#111114] p-8 sm:p-12 flex flex-wrap items-end justify-between gap-8">
            <div className="space-y-3 max-w-[640px]">
              <span className="inline-block font-mono text-xs uppercase tracking-wider text-[#FF6A3D]">
                Live Cluster Console
              </span>
              <h2 className="font-display text-3xl sm:text-5xl font-semibold tracking-[-0.035em] leading-[1.04]">
                Inspect nodes, gRPC throughput, and anti-entropy repairs live.
              </h2>
            </div>

            <div className="flex flex-wrap gap-3">
              <Link
                to="/dashboard"
                className="inline-flex h-12 items-center gap-2 rounded-full bg-[#FF6A3D] px-6 text-sm font-semibold text-[#09090B] hover:opacity-90 transition-opacity"
              >
                Open Dashboard
                <ArrowRight className="h-4 w-4" />
              </Link>
              <a
                href="https://github.com/Anas-github-acc/a3.store.git"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-12 items-center gap-2 rounded-full border border-white/15 bg-[#09090B] px-6 text-sm font-medium text-[#FAFAFA] hover:border-white/30 transition-colors"
              >
                <Github className="h-4 w-4" />
                Star on GitHub
              </a>
            </div>
          </div>
        </section>
      </main>

      {/* Minimal Footer */}
      <footer className="border-t border-white/10 py-10">
        <div className="mx-auto flex max-w-[1200px] flex-wrap items-center justify-between gap-4 px-4 sm:px-6 text-xs text-[#FAFAFA]/55">
          <div className="flex items-center gap-3">
            <img src="/a3store-icon.svg" alt="a3.store icon" className="h-5 w-5" />
            <span className="font-display text-sm font-medium text-[#FAFAFA]">a3.store</span>
            <span>· Distributed Key-Value Store</span>
          </div>

          <div className="flex items-center gap-5">
            <Link to="/dashboard" className="hover:text-[#FAFAFA] transition-colors">
              Dashboard
            </Link>
            <Link to="/nodes" className="hover:text-[#FAFAFA] transition-colors">
              Nodes
            </Link>
            <Link to="/actions" className="hover:text-[#FAFAFA] transition-colors">
              KV Actions
            </Link>
            <a
              href="https://github.com/Anas-github-acc/a3.store.git"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-[#FAFAFA] transition-colors"
            >
              GitHub
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
