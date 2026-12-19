import { NodeResources as NodeResourcesType } from "@/api";
import { motion } from "framer-motion";
import { Cpu, HardDrive } from "lucide-react";

interface NodeResourcesProps {
  resources: NodeResourcesType | null;
  isLoading?: boolean;
}

export function NodeResources({ resources, isLoading }: NodeResourcesProps) {
  const formatMemory = (bytes: number) => {
    const mb = bytes / (1024 * 1024);
    return `${mb.toFixed(1)} MB`;
  };

  const formatCpu = (value: number) => {
    return `${(value * 100).toFixed(2)}%`;
  };

  const getBarColor = (ratio: number) => {
    if (ratio > 0.8) return "bg-red-500";
    if (ratio > 0.5) return "bg-amber-500";
    return "bg-[#FF6A3D]";
  };

  const allPods = resources
    ? [...new Set([...resources.cpu.map((c) => c.pod), ...resources.memory.map((m) => m.pod)])]
    : [];

  return (
    <div className="rounded-[20px] border border-white/15 bg-[#111114] p-5 flex flex-col justify-between">
      <div>
        <div className="mb-4 flex items-center justify-between">
          <h3 className="flex items-center gap-2 font-display text-base font-semibold tracking-tight text-[#FAFAFA]">
            <HardDrive className="h-4 w-4 text-[#FF6A3D]" />
            Node Resources
          </h3>
          <span className="font-mono text-[11px] uppercase tracking-wider text-[#FAFAFA]/45">
            Prometheus
          </span>
        </div>

        {isLoading && !resources ? (
          <div className="flex items-center justify-center h-44">
            <motion.div
              className="h-5 w-5 rounded-full border-2 border-[#FF6A3D] border-t-transparent"
              animate={{ rotate: 360 }}
              transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
            />
          </div>
        ) : allPods.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-44 rounded-xl border border-dashed border-white/10 text-center text-[#FAFAFA]/50 space-y-1">
            <p className="font-mono text-xs">No pod resource telemetry available</p>
            <p className="text-[11px] text-[#FAFAFA]/35">
              Connect Prometheus /api/nodes/resources to stream CPU & memory
            </p>
          </div>
        ) : (
          <div className="space-y-3 max-h-[270px] overflow-y-auto pr-1 scrollbar-thin">
            {allPods.map((pod, idx) => {
              const cpuData = resources?.cpu.find((c) => c.pod === pod);
              const memData = resources?.memory.find((m) => m.pod === pod);
              const cpuRatio = cpuData ? Math.min(cpuData.value, 1) : 0;
              const memRatio = memData ? Math.min(memData.value / (256 * 1024 * 1024), 1) : 0;

              return (
                <motion.div
                  key={pod}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.06 }}
                  className="rounded-xl border border-white/10 bg-[#09090B]/60 p-3.5 space-y-2.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-xs font-medium text-[#FAFAFA] truncate">
                      {pod}
                    </span>
                    <span
                      className={`text-[10px] font-mono uppercase tracking-wider px-2 py-0.5 rounded-full border ${
                        pod.startsWith("kv-")
                          ? "border-[#FF6A3D]/35 bg-[#FF6A3D]/10 text-[#FF6A3D]"
                          : "border-white/15 bg-white/5 text-[#FAFAFA]/70"
                      }`}
                    >
                      {pod.startsWith("kv-") ? "KV Store" : "API"}
                    </span>
                  </div>

                  {/* CPU */}
                  <div className="space-y-1">
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="flex items-center gap-1 text-[#FAFAFA]/55">
                        <Cpu className="h-3 w-3" /> CPU
                      </span>
                      <span className="font-mono tabular-nums text-[#FAFAFA]">
                        {cpuData ? formatCpu(cpuData.value) : "—"}
                      </span>
                    </div>
                    <div className="h-1.5 rounded-full bg-white/10 overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${cpuRatio * 100}%` }}
                        transition={{ duration: 0.45, delay: idx * 0.05 }}
                        className={`h-full rounded-full ${cpuData ? getBarColor(cpuRatio) : "bg-transparent"}`}
                      />
                    </div>
                  </div>

                  {/* Memory */}
                  <div className="space-y-1">
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="flex items-center gap-1 text-[#FAFAFA]/55">
                        <HardDrive className="h-3 w-3" /> Memory
                      </span>
                      <span className="font-mono tabular-nums text-[#FAFAFA]">
                        {memData ? formatMemory(memData.value) : "—"}
                      </span>
                    </div>
                    <div className="h-1.5 rounded-full bg-white/10 overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${memRatio * 100}%` }}
                        transition={{ duration: 0.45, delay: idx * 0.05 + 0.05 }}
                        className={`h-full rounded-full ${memData ? getBarColor(memRatio) : "bg-transparent"}`}
                      />
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
