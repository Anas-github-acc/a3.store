import { AntiEntropyEvent } from "@/api";
import { motion } from "framer-motion";
import { Terminal } from "lucide-react";

interface AntiEntropyTerminalProps {
  events: AntiEntropyEvent[];
  isLoading?: boolean;
}

export function AntiEntropyTerminal({ events, isLoading }: AntiEntropyTerminalProps) {
  const formatTimestamp = (ts: number) => {
    const date = new Date(ts);
    return date.toLocaleTimeString("en-US", {
      hour12: false,
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    });
  };

  const getNodeShort = (node: string) => {
    const match = node.match(/kv-(\d+)/);
    return match ? `kv-${match[1]}` : node.split(".")[0];
  };

  const getEventColor = (event: string) => {
    switch (event) {
      case "sync_start":
        return "text-[#FAFAFA]";
      case "sync_complete":
        return "text-emerald-400";
      case "repair_start":
      case "repair_complete":
      case "repair":
      case "chunk_mismatch":
        return "text-[#FF6A3D]";
      case "error":
      case "compare_error":
        return "text-red-400";
      default:
        return "text-[#FAFAFA]/60";
    }
  };

  const sortedEvents = [...events].sort((a, b) => b.timestamp - a.timestamp).slice(0, 20);

  return (
    <div className="rounded-[20px] border border-white/15 bg-[#111114] flex flex-col justify-between overflow-hidden">
      {/* Terminal Header */}
      <div className="flex items-center justify-between border-b border-white/10 bg-white/[0.02] px-5 py-3.5">
        <div className="flex items-center gap-3">
          <div className="flex gap-1.5">
            <div className="h-2.5 w-2.5 rounded-full bg-white/15" />
            <div className="h-2.5 w-2.5 rounded-full bg-white/15" />
            <div className="h-2.5 w-2.5 rounded-full bg-[#FF6A3D]" />
          </div>
          <div className="flex items-center gap-2">
            <Terminal className="h-4 w-4 text-[#FF6A3D]" />
            <span className="font-display text-sm font-semibold tracking-tight text-[#FAFAFA]">
              Anti-Entropy Events
            </span>
          </div>
        </div>
        <span className="font-mono text-[11px] uppercase tracking-wider text-[#FAFAFA]/50">
          16-Chunk SHA-256
        </span>
      </div>

      {/* Terminal Body */}
      <div className="min-h-[220px] max-h-[300px] overflow-y-auto p-4 font-mono text-xs scrollbar-thin">
        {isLoading && events.length === 0 ? (
          <div className="flex items-center justify-center h-44">
            <motion.div
              className="h-5 w-5 rounded-full border-2 border-[#FF6A3D] border-t-transparent"
              animate={{ rotate: 360 }}
              transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
            />
          </div>
        ) : events.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-44 text-center text-[#FAFAFA]/50 space-y-1.5">
            <p className="text-xs font-mono">No anti-entropy events recorded</p>
            <p className="text-[11px] text-[#FAFAFA]/35">
              Sync rounds run every 30s across peer chunks 0–15
            </p>
          </div>
        ) : (
          <div className="space-y-1.5">
            {sortedEvents.map((event, idx) => (
              <motion.div
                key={`${event.timestamp}-${event.node}-${event.event}-${idx}`}
                initial={{ opacity: 0, x: -8 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: idx * 0.02 }}
                className="flex flex-wrap items-baseline gap-2 leading-relaxed border-b border-white/[0.04] pb-1 last:border-0"
              >
                <span className="text-[#FAFAFA]/40 tabular-nums">[{formatTimestamp(event.timestamp)}]</span>
                <span className="text-[#FAFAFA]/85 font-medium">{getNodeShort(event.node)}</span>
                <span className={getEventColor(event.event)}>{event.event}</span>
                {event.chunk >= 0 && (
                  <span className="text-[#FAFAFA]/45">chunk={event.chunk}</span>
                )}
                {event.keys > 0 && (
                  <span className="text-[#FAFAFA]/60">
                    keys: <span className="text-[#FF6A3D]">{event.keys}</span>
                  </span>
                )}
              </motion.div>
            ))}
          </div>
        )}
      </div>

      {/* Terminal Footer */}
      <div className="border-t border-white/10 bg-white/[0.02] px-5 py-2.5 flex items-center justify-between">
        <span className="font-mono text-[11px] text-[#FAFAFA]/50">
          Showing {Math.min(sortedEvents.length, 20)} of {events.length} events
        </span>
        <span className="inline-flex items-center gap-1.5 font-mono text-[11px] text-[#FF6A3D]">
          <span className="h-1.5 w-1.5 rounded-full bg-[#FF6A3D]" />
          Loki Stream
        </span>
      </div>
    </div>
  );
}
