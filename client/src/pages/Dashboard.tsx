import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { AlertTriangle, Database, RefreshCw, Zap } from "lucide-react";
import { Link } from "react-router-dom";
import {
  getClusterHealth,
  getMetricsSummary,
  getAntiEntropyEvents,
  getNodeResources,
  getPodLifecycle,
  ClusterHealth,
  MetricsSummary,
  AntiEntropyEvent,
  NodeResources as NodeResourcesType,
  PodLifecycle as PodLifecycleType,
} from "@/api";
import { FeatureBento, type FeatureBentoFeature } from "@/components/dashboard/FeatureBento";
import { AntiEntropyTerminal } from "@/components/dashboard/AntiEntropyTerminal";
import { NodeResources } from "@/components/dashboard/NodeResources";
import { PodLifecycle } from "@/components/dashboard/PodLifecycle";
import { StatusBadge } from "@/components/ui/StatusBadge";

export default function Dashboard() {
  const [health, setHealth] = useState<ClusterHealth | null>(null);
  const [metrics, setMetrics] = useState<MetricsSummary | null>(null);
  const [antiEntropyEvents, setAntiEntropyEvents] = useState<AntiEntropyEvent[]>([]);
  const [nodeResources, setNodeResources] = useState<NodeResourcesType | null>(null);
  const [podLifecycle, setPodLifecycle] = useState<PodLifecycleType[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchData = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const [healthData, metricsData, eventsData, resourcesData, podsData] = await Promise.all([
        getClusterHealth(),
        getMetricsSummary(),
        getAntiEntropyEvents().catch(() => []),
        getNodeResources().catch(() => null),
        getPodLifecycle().catch(() => []),
      ]);
      setHealth(healthData);
      setMetrics(metricsData);
      setAntiEntropyEvents(eventsData);
      setNodeResources(resourcesData);
      setPodLifecycle(podsData);
    } catch (err) {
      setError("Cluster API unreachable — telemetry shows offline fallback values.");
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const statusMap: Record<string, "online" | "warning" | "error"> = {
    HEALTHY: "online",
    DEGRADED: "warning",
    UNKNOWN: "error",
  };

  const clusterStatus = health?.status ?? "UNKNOWN";
  const nodesUp = metrics?.nodes_up ?? health?.nodes ?? 0;
  const nodesTotal = metrics?.nodes_total ?? health?.nodes ?? 0;
  const rf = health?.replication_factor ?? 2;
  const putCount = metrics?.grpc_requests_by_method?.Put ?? 0;
  const getCount = metrics?.grpc_requests_by_method?.Get ?? 0;
  const totalRequests = metrics?.grpc_requests_total ?? 0;
  const latencyMs =
    metrics?.grpc_latency_avg != null && Number.isFinite(metrics.grpc_latency_avg)
      ? `${(metrics.grpc_latency_avg * 1000).toFixed(2)} ms`
      : "—";

  const bentoFeatures: FeatureBentoFeature[] = useMemo(
    () => [
      {
        title: "gRPC request throughput",
        description: `Put (${putCount.toLocaleString()}) and Get (${getCount.toLocaleString()}) RPCs served across the cluster with ${metrics?.grpc_errors_total ?? 0} errors recorded.`,
        visual: "chart",
        metricLabel: "Total gRPC requests",
        metricValue: totalRequests.toLocaleString(),
        metricBadge: `Avg ${latencyMs}`,
      },
      {
        title: "SQLite WAL & LWW guard",
        description: `Every node persists thread-locally in WAL mode with Last-Write-Wins timestamp checks and ${rf}x replication factor.`,
        visual: "security",
        securityTitle: "WAL + LWW",
        securityActive: clusterStatus !== "UNKNOWN",
        checks: [
          "PRAGMA journal_mode=WAL",
          `Replication factor: ${rf}x`,
          `gRPC errors: ${metrics?.grpc_errors_total ?? 0}`,
        ],
      },
      {
        title: "Leaderless key writes",
        description: "Any node coordinates Put/Get requests and fans out Replicate RPCs to deterministic hash-ring peers.",
        visual: "cursors",
        cursorNames: ["kv-0", "kv-1"],
      },
      {
        title: "Gossip membership ring",
        description: `${nodesUp}/${nodesTotal} nodes UP. Peers exchange 1.0s HTTP heartbeats on /gossip without a central coordinator.`,
        visual: "orbit",
      },
      {
        title: "16-chunk anti-entropy mesh",
        description: `SHA-256 GetChunkHash sweeps run every 30s over 16 CRC32 partitions (${metrics?.anti_entropy_runs_total ?? 0} runs, ${metrics?.anti_entropy_repaired_total ?? 0} keys repaired).`,
        visual: "network",
        nodeCodes: ["KV-0", "KV-1", "KV-2", "API", "AE", "WAL"],
        chipLabel: latencyMs !== "—" ? latencyMs : `${nodesUp}/${nodesTotal} UP`,
      },
      {
        title: "Write-to-repair pipeline",
        description: "Incoming Put writes locally, hashes onto R-1 successor peers, and reconciles missed writes on the 30s anti-entropy loop.",
        visual: "flow",
        flowSteps: ["Put RPC", "Hash Ring", "Replicate", "AE Repair"],
        logText: `Attempts ${metrics?.replication_attempts_total ?? 0} · Failures ${metrics?.replication_failures_total ?? 0}`,
      },
    ],
    [
      putCount,
      getCount,
      totalRequests,
      latencyMs,
      rf,
      clusterStatus,
      nodesUp,
      nodesTotal,
      metrics?.grpc_errors_total,
      metrics?.anti_entropy_runs_total,
      metrics?.anti_entropy_repaired_total,
      metrics?.replication_attempts_total,
      metrics?.replication_failures_total,
    ]
  );

  return (
    <div className="space-y-8">
      {/* Top Status Strip */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-5">
        <div className="flex flex-wrap items-center gap-3">
          <StatusBadge status={statusMap[clusterStatus] || "error"} label={clusterStatus} />
          <span className="rounded-full border border-white/15 bg-[#111114] px-3 py-1 font-mono text-xs text-[#FAFAFA]/80">
            Nodes {nodesUp}/{nodesTotal}
          </span>
          <span className="rounded-full border border-white/15 bg-[#111114] px-3 py-1 font-mono text-xs text-[#FAFAFA]/80">
            RF {rf}x
          </span>
          <span className="rounded-full border border-white/15 bg-[#111114] px-3 py-1 font-mono text-xs text-[#FAFAFA]/60">
            16 Chunks
          </span>
        </div>

        <div className="flex items-center gap-2.5">
          <Link
            to="/actions"
            className="rounded-full border border-white/15 bg-[#111114] px-3.5 py-1.5 text-xs font-medium text-[#FAFAFA] transition-colors hover:border-[#FF6A3D]/50 hover:text-[#FF6A3D]"
          >
            PUT / GET Key
          </Link>
          <button
            onClick={fetchData}
            disabled={isLoading}
            className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-[#111114] px-3.5 py-1.5 text-xs font-medium text-[#FAFAFA] transition-colors hover:border-[#FF6A3D]/50 hover:text-[#FF6A3D] disabled:opacity-60"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${isLoading ? "animate-spin text-[#FF6A3D]" : ""}`} />
            Refresh
          </button>
        </div>
      </div>

      {error && (
        <motion.div
          initial={{ opacity: 0, y: -6 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center gap-2.5 rounded-xl border border-[#FF6A3D]/30 bg-[#FF6A3D]/10 px-4 py-3 text-sm text-[#FAFAFA]"
        >
          <AlertTriangle className="h-4 w-4 shrink-0 text-[#FF6A3D]" />
          <span>{error}</span>
        </motion.div>
      )}

      {/* FeatureBento Cluster Overview */}
      <FeatureBento
        compact
        eyebrow="Cluster telemetry"
        headline="a3.store live cluster"
        description="Real-time gRPC throughput, gossip membership, replication fan-out, and 16-chunk anti-entropy convergence."
        features={bentoFeatures}
        accentColor="#FF6A3D"
        backgroundColor="#09090B"
        surfaceColor="#111114"
        textColor="#FAFAFA"
        googleFont="Bricolage Grotesque"
        headlineSize={44}
        headlineWeight={600}
        spotlight
      />

      {/* Detailed RPC & Replication Counters */}
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-[20px] border border-white/15 bg-[#111114] p-6">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="flex items-center gap-2 font-display text-base font-semibold tracking-tight text-[#FAFAFA]">
              <Zap className="h-4 w-4 text-[#FF6A3D]" />
              gRPC Breakdown
            </h3>
            <span className="font-mono text-[11px] uppercase tracking-wider text-[#FAFAFA]/45">
              proto/kv.proto
            </span>
          </div>
          <div className="divide-y divide-white/10">
            <InfoRow label="Total Requests" value={totalRequests.toLocaleString()} />
            <InfoRow label="PUT Requests" value={putCount.toLocaleString()} />
            <InfoRow label="GET Requests" value={getCount.toLocaleString()} />
            <InfoRow
              label="Replicate RPCs"
              value={(metrics?.grpc_requests_by_method?.Replicate ?? 0).toLocaleString()}
            />
            <InfoRow
              label="Total Errors"
              value={(metrics?.grpc_errors_total ?? 0).toLocaleString()}
              highlight={metrics?.grpc_errors_total ? "error" : undefined}
            />
            <InfoRow label="Avg Latency" value={latencyMs} />
          </div>
        </div>

        <div className="rounded-[20px] border border-white/15 bg-[#111114] p-6">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="flex items-center gap-2 font-display text-base font-semibold tracking-tight text-[#FAFAFA]">
              <Database className="h-4 w-4 text-[#FF6A3D]" />
              Replication & Anti-Entropy
            </h3>
            <span className="font-mono text-[11px] uppercase tracking-wider text-[#FAFAFA]/45">
              30s Sync Loop
            </span>
          </div>
          <div className="divide-y divide-white/10">
            <InfoRow
              label="Replication Attempts"
              value={(metrics?.replication_attempts_total ?? 0).toLocaleString()}
            />
            <InfoRow
              label="Replication Failures"
              value={(metrics?.replication_failures_total ?? 0).toLocaleString()}
              highlight={metrics?.replication_failures_total ? "warning" : undefined}
            />
            <InfoRow
              label="Anti-Entropy Runs"
              value={(metrics?.anti_entropy_runs_total ?? 0).toLocaleString()}
            />
            <InfoRow
              label="Keys Repaired"
              value={(metrics?.anti_entropy_repaired_total ?? 0).toLocaleString()}
            />
          </div>
        </div>
      </div>

      {/* Anti-Entropy Terminal & Node Resources */}
      <div className="grid gap-6 lg:grid-cols-2">
        <AntiEntropyTerminal events={antiEntropyEvents} isLoading={isLoading} />
        <NodeResources resources={nodeResources} isLoading={isLoading} />
      </div>

      {/* Pod Lifecycle */}
      <PodLifecycle pods={podLifecycle} isLoading={isLoading} />

      {health?.timestamp && (
        <p className="text-center font-mono text-xs text-[#FAFAFA]/45">
          Last updated: {new Date(health.timestamp).toLocaleString()}
        </p>
      )}
    </div>
  );
}

function InfoRow({
  label,
  value,
  highlight,
}: {
  label: string;
  value: string;
  highlight?: "error" | "warning";
}) {
  const highlightClass =
    highlight === "error"
      ? "text-red-400"
      : highlight === "warning"
      ? "text-amber-400"
      : "text-[#FAFAFA]";

  return (
    <div className="flex items-center justify-between py-2.5 text-sm">
      <span className="text-[#FAFAFA]/60">{label}</span>
      <span className={`font-mono font-medium tabular-nums ${highlightClass}`}>{value}</span>
    </div>
  );
}
