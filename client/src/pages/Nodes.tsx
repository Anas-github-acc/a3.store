import { StatusBadge } from "@/components/ui/StatusBadge";
import { getNodes, NodeData } from "@/api";
import { motion } from "framer-motion";
import { Activity, Clock, Network, RefreshCw, Server } from "lucide-react";
import { useEffect, useState } from "react";

export default function Nodes() {
  const [nodes, setNodes] = useState<NodeData[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchData = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await getNodes();
      setNodes(data);
    } catch (err) {
      setError("Failed to fetch gossip membership from cluster API.");
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  if (isLoading && nodes.length === 0) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <motion.div
          className="h-7 w-7 rounded-full border-2 border-[#FF6A3D] border-t-transparent"
          animate={{ rotate: 360 }}
          transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
        />
      </div>
    );
  }

  const upCount = nodes.filter((n) => n.status === "UP").length;
  const downCount = nodes.filter((n) => n.status === "DOWN").length;

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-5">
        <div>
          <span className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-[#FAFAFA]/55">
            <span className="h-1.5 w-1.5 rounded-full bg-[#FF6A3D]" />
            Gossip Membership
          </span>
          <h1 className="mt-1 font-display text-3xl font-semibold tracking-tight text-[#FAFAFA]">
            Cluster Nodes
          </h1>
          <p className="mt-1 text-sm text-[#FAFAFA]/60">
            Live peer discovery table from <code className="font-mono text-xs text-[#FF6A3D]">GET /membership</code>
          </p>
        </div>
        <button
          onClick={fetchData}
          disabled={isLoading}
          className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-[#111114] px-4 py-2 text-xs font-medium text-[#FAFAFA] transition-colors hover:border-[#FF6A3D]/50 hover:text-[#FF6A3D]"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${isLoading ? "animate-spin text-[#FF6A3D]" : ""}`} />
          Refresh
        </button>
      </div>

      {error && (
        <div className="rounded-xl border border-[#FF6A3D]/30 bg-[#FF6A3D]/10 px-4 py-3 text-sm text-[#FAFAFA]">
          {error}
        </div>
      )}

      {/* Summary Row */}
      <div className="grid gap-4 sm:grid-cols-3">
        <SummaryCard icon={Server} label="Total Nodes" value={nodes.length.toString()} />
        <SummaryCard icon={Network} label="UP" value={upCount.toString()} accent="success" />
        <SummaryCard
          icon={Activity}
          label="DOWN"
          value={downCount.toString()}
          accent={downCount > 0 ? "danger" : "muted"}
        />
      </div>

      {/* Nodes Grid */}
      {nodes.length === 0 ? (
        <div className="rounded-[20px] border border-dashed border-white/15 bg-[#111114] p-10 text-center">
          <Server className="mx-auto h-10 w-10 text-[#FAFAFA]/30" />
          <p className="mt-3 text-sm text-[#FAFAFA]/60">No nodes discovered</p>
          <p className="mt-1 font-mono text-xs text-[#FAFAFA]/40">
            Start a local cluster with ./scripts/docker.sh or connect the API gateway
          </p>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {nodes.map((node, idx) => (
            <motion.div
              key={node.node_id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.05 }}
            >
              <NodeCard node={node} />
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}

function SummaryCard({
  icon: Icon,
  label,
  value,
  accent,
}: {
  icon: typeof Server;
  label: string;
  value: string;
  accent?: "success" | "danger" | "muted";
}) {
  const valueClass =
    accent === "success"
      ? "text-emerald-400"
      : accent === "danger"
      ? "text-red-400"
      : accent === "muted"
      ? "text-[#FAFAFA]/60"
      : "text-[#FAFAFA]";

  return (
    <div className="rounded-[20px] border border-white/15 bg-[#111114] p-5 flex items-center justify-between">
      <div>
        <p className="font-mono text-xs uppercase tracking-wider text-[#FAFAFA]/55">{label}</p>
        <p className={`mt-1.5 font-display text-3xl font-semibold tabular-nums ${valueClass}`}>
          {value}
        </p>
      </div>
      <div className="rounded-xl border border-white/10 bg-[#09090B] p-3">
        <Icon className="h-5 w-5 text-[#FF6A3D]" />
      </div>
    </div>
  );
}

function NodeCard({ node }: { node: NodeData }) {
  const statusMap: Record<string, "online" | "offline"> = {
    UP: "online",
    DOWN: "offline",
  };

  return (
    <div className="rounded-[20px] border border-white/15 bg-[#111114] p-5 hover:border-[#FF6A3D]/45 transition-colors space-y-4">
      <div className="flex items-start justify-between gap-2">
        <div>
          <h3 className="font-mono text-base font-semibold text-[#FAFAFA]">{node.node_id}</h3>
          <p className="mt-0.5 font-mono text-xs text-[#FAFAFA]/55">{node.addr}</p>
        </div>
        <StatusBadge status={statusMap[node.status] || "offline"} label={node.status} />
      </div>

      <div className="flex items-center justify-between border-t border-white/10 pt-3 text-xs text-[#FAFAFA]/60">
        <span className="inline-flex items-center gap-1.5">
          <Clock className="h-3.5 w-3.5 text-[#FF6A3D]" />
          Heartbeat counter
        </span>
        <span className="font-mono font-semibold tabular-nums text-[#FAFAFA]">{node.heartbeat}</span>
      </div>
    </div>
  );
}
