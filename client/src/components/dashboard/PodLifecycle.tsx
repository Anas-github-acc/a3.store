import { PodLifecycle as PodLifecycleType } from "@/api";
import { motion } from "framer-motion";
import { CheckCircle2, AlertCircle, Clock, RefreshCw, Box, Activity, Cpu } from "lucide-react";
import { cn } from "@/lib/utils";

interface PodLifecycleProps {
  pods: PodLifecycleType[];
  isLoading?: boolean;
}

export function PodLifecycle({ pods, isLoading }: PodLifecycleProps) {
  const getStatusConfig = (phase: string, running: boolean) => {
    if (running && phase === "Running") {
      return {
        icon: <CheckCircle2 className="h-4 w-4" />,
        colorClass: "text-emerald-400",
        bgClass: "bg-emerald-500/10 border-emerald-500/25",
      };
    }
    switch (phase) {
      case "Pending":
        return {
          icon: <Clock className="h-4 w-4" />,
          colorClass: "text-amber-400",
          bgClass: "bg-amber-500/10 border-amber-500/25",
        };
      case "Succeeded":
        return {
          icon: <CheckCircle2 className="h-4 w-4" />,
          colorClass: "text-[#FF6A3D]",
          bgClass: "bg-[#FF6A3D]/10 border-[#FF6A3D]/25",
        };
      case "Failed":
        return {
          icon: <AlertCircle className="h-4 w-4" />,
          colorClass: "text-red-400",
          bgClass: "bg-red-500/10 border-red-500/25",
        };
      default:
        return {
          icon: <AlertCircle className="h-4 w-4" />,
          colorClass: "text-[#FAFAFA]/55",
          bgClass: "bg-white/5 border-white/10",
        };
    }
  };

  if (isLoading && pods.length === 0) {
    return (
      <div className="rounded-[20px] border border-white/15 bg-[#111114] p-6">
        <div className="flex items-center gap-3 mb-5">
          <div className="h-7 w-7 rounded bg-white/10 animate-pulse" />
          <div className="h-5 w-32 rounded bg-white/10 animate-pulse" />
        </div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-28 rounded-xl bg-white/[0.03] border border-white/10 animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-[20px] border border-white/15 bg-[#111114] p-6">
      <div className="flex items-center justify-between mb-5">
        <h3 className="flex items-center gap-2.5 font-display text-base font-semibold tracking-tight text-[#FAFAFA]">
          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#FF6A3D]/15 text-[#FF6A3D]">
            <Box className="h-4 w-4" />
          </span>
          Pod Lifecycle
        </h3>

        <div className="flex items-center gap-2 px-3 py-1 rounded-full border border-white/15 bg-[#09090B]">
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#FF6A3D] opacity-75" />
            <span className="relative inline-flex rounded-full h-2 w-2 bg-[#FF6A3D]" />
          </span>
          <span className="text-[11px] font-mono uppercase tracking-wider text-[#FAFAFA]/60">
            EKS StatefulSet
          </span>
        </div>
      </div>

      {pods.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-10 text-[#FAFAFA]/50 border border-dashed border-white/10 rounded-xl bg-[#09090B]/40">
          <Activity className="h-7 w-7 mb-2.5 opacity-30" />
          <p className="text-xs font-mono">NO_ACTIVE_PODS_DETECTED</p>
        </div>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {pods.map((pod, idx) => {
            const config = getStatusConfig(pod.phase, pod.running);
            return (
              <motion.div
                key={pod.pod}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.05 }}
                className="flex flex-col p-4 rounded-xl border border-white/10 bg-[#09090B]/60 hover:border-[#FF6A3D]/40 transition-colors"
              >
                <div className="flex items-center justify-between mb-3">
                  <span
                    className={cn(
                      "inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full border text-[10px] font-mono uppercase font-semibold tracking-wider",
                      config.bgClass,
                      config.colorClass
                    )}
                  >
                    {pod.phase}
                  </span>
                  <span className={config.colorClass}>{config.icon}</span>
                </div>

                <div className="mb-3">
                  <span className="text-[10px] text-[#FAFAFA]/45 font-mono uppercase tracking-wider">
                    Pod Instance
                  </span>
                  <p className="font-mono text-sm text-[#FAFAFA] truncate mt-0.5" title={pod.pod}>
                    {pod.pod}
                  </p>
                </div>

                <div className="mt-auto pt-3 border-t border-white/10 flex items-center justify-between text-xs">
                  <span className="flex items-center gap-1.5 text-[#FAFAFA]/55 font-mono">
                    <Cpu className="h-3 w-3" />
                    {pod.pod.startsWith("kv-") ? "kv-headless" : "api-service"}
                  </span>
                  <span className="flex items-center gap-1.5 font-mono">
                    <span className="text-[#FAFAFA]/45">Restarts:</span>
                    <span className={pod.restarts > 0 ? "text-amber-400" : "text-[#FAFAFA]"}>
                      {pod.restarts > 0 && <RefreshCw className="inline h-3 w-3 mr-1" />}
                      {pod.restarts}
                    </span>
                  </span>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}
    </div>
  );
}
