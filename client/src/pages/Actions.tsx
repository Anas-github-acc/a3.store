import { getKey, KeyValueResult, putKey } from "@/api";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowDown, ArrowUp, CheckCircle2, Key, Loader2, XCircle } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

export default function Actions() {
  const [key, setKey] = useState("");
  const [value, setValue] = useState("");
  const [result, setResult] = useState<KeyValueResult | null>(null);
  const [searchedKey, setSearchedKey] = useState<string>("");
  const [isPutLoading, setIsPutLoading] = useState(false);
  const [isGetLoading, setIsGetLoading] = useState(false);

  const handlePut = async () => {
    if (!key.trim()) {
      toast.error("Please enter a key");
      return;
    }
    if (!value.trim()) {
      toast.error("Please enter a value");
      return;
    }

    setIsPutLoading(true);
    try {
      await putKey(key, value);
      toast.success(`Key "${key}" stored and replicated`);
      setResult(null);
    } catch {
      toast.error("Failed to store key");
    } finally {
      setIsPutLoading(false);
    }
  };

  const handleGet = async () => {
    if (!key.trim()) {
      toast.error("Please enter a key to retrieve");
      return;
    }

    setIsGetLoading(true);
    try {
      const res = await getKey(key);
      setResult(res);
      setSearchedKey(key);
      if (!res.found) {
        toast.error(`Key "${key}" not found`);
      }
    } catch {
      toast.error("Failed to retrieve key");
    } finally {
      setIsGetLoading(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="border-b border-white/10 pb-5">
        <span className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-[#FAFAFA]/55">
          <span className="h-1.5 w-1.5 rounded-full bg-[#FF6A3D]" />
          gRPC + REST Gateway
        </span>
        <h1 className="mt-1 font-display text-3xl font-semibold tracking-tight text-[#FAFAFA]">
          KV Actions
        </h1>
        <p className="mt-1 text-sm text-[#FAFAFA]/60">
          Store and retrieve keys across the replicated ring
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Input Form */}
        <div className="rounded-[20px] border border-white/15 bg-[#111114] p-6 space-y-6">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-[#FF6A3D]/15 p-2.5 text-[#FF6A3D]">
              <Key className="h-4 w-4" />
            </div>
            <h2 className="font-display text-lg font-semibold text-[#FAFAFA]">
              Key-Value Operations
            </h2>
          </div>

          <div className="space-y-4">
            <div className="space-y-1.5">
              <label className="block font-mono text-xs uppercase tracking-wider text-[#FAFAFA]/60">
                Key
              </label>
              <input
                type="text"
                placeholder="e.g., user:1001"
                value={key}
                onChange={(e) => setKey(e.target.value)}
                className="w-full rounded-xl border border-white/15 bg-[#09090B] px-3.5 py-2.5 font-mono text-sm text-[#FAFAFA] placeholder:text-[#FAFAFA]/30 focus:border-[#FF6A3D] focus:outline-none"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block font-mono text-xs uppercase tracking-wider text-[#FAFAFA]/60">
                Value
              </label>
              <input
                type="text"
                placeholder='e.g., {"name": "Alice"}'
                value={value}
                onChange={(e) => setValue(e.target.value)}
                className="w-full rounded-xl border border-white/15 bg-[#09090B] px-3.5 py-2.5 font-mono text-sm text-[#FAFAFA] placeholder:text-[#FAFAFA]/30 focus:border-[#FF6A3D] focus:outline-none"
              />
            </div>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row">
            <button
              type="button"
              onClick={handlePut}
              disabled={isPutLoading}
              className="flex-1 inline-flex h-11 items-center justify-center gap-2 rounded-full bg-[#FF6A3D] px-5 text-sm font-semibold text-[#09090B] hover:opacity-90 disabled:opacity-60 transition-opacity"
            >
              {isPutLoading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <ArrowUp className="h-4 w-4" />
              )}
              PUT Key
            </button>
            <button
              type="button"
              onClick={handleGet}
              disabled={isGetLoading}
              className="flex-1 inline-flex h-11 items-center justify-center gap-2 rounded-full border border-white/15 bg-[#09090B] px-5 text-sm font-medium text-[#FAFAFA] hover:border-[#FF6A3D]/50 hover:text-[#FF6A3D] disabled:opacity-60 transition-colors"
            >
              {isGetLoading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <ArrowDown className="h-4 w-4" />
              )}
              GET Key
            </button>
          </div>

          <div className="rounded-xl border border-white/10 bg-[#09090B] p-4 font-mono text-xs space-y-1.5">
            <p className="text-[#FAFAFA]/50 uppercase tracking-wider text-[10px]">API Endpoints</p>
            <p className="text-[#FAFAFA]/85">
              <span className="text-[#FF6A3D] mr-2">PUT</span>/api/kv/:key
            </p>
            <p className="text-[#FAFAFA]/85">
              <span className="text-[#FF6A3D] mr-2">GET</span>/api/kv/:key
            </p>
          </div>
        </div>

        {/* Result Panel */}
        <div className="rounded-[20px] border border-white/15 bg-[#111114] p-6 flex flex-col">
          <h2 className="mb-4 font-display text-lg font-semibold text-[#FAFAFA]">Result</h2>

          <AnimatePresence mode="wait">
            {result ? (
              <motion.div
                key="result"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                className="flex-1 space-y-4"
              >
                <div className="flex items-center gap-2">
                  {result.found ? (
                    <>
                      <CheckCircle2 className="h-5 w-5 text-emerald-400" />
                      <span className="text-sm font-medium text-emerald-400">Key Found</span>
                    </>
                  ) : (
                    <>
                      <XCircle className="h-5 w-5 text-red-400" />
                      <span className="text-sm font-medium text-red-400">Key Not Found</span>
                    </>
                  )}
                </div>

                <div>
                  <p className="font-mono text-[10px] uppercase tracking-wider text-[#FAFAFA]/45">
                    Key
                  </p>
                  <p className="mt-1 font-mono text-sm text-[#FAFAFA]">{searchedKey}</p>
                </div>

                {result.found && result.value && (
                  <div>
                    <p className="font-mono text-[10px] uppercase tracking-wider text-[#FAFAFA]/45">
                      Value
                    </p>
                    <pre className="mt-1.5 max-h-60 overflow-auto rounded-xl border border-white/10 bg-[#09090B] p-3.5 font-mono text-xs text-[#FAFAFA] scrollbar-thin">
                      {formatValue(result.value)}
                    </pre>
                  </div>
                )}

                <div className="pt-2 border-t border-white/10 space-y-1 font-mono text-xs text-[#FAFAFA]/55">
                  {result.modified_at && (
                    <p>Modified at: {new Date(Number(result.modified_at)).toLocaleString()}</p>
                  )}
                  {result.own_id && <p>Responding node: {result.own_id}</p>}
                </div>
              </motion.div>
            ) : (
              <motion.div
                key="empty"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="flex flex-1 items-center justify-center py-12"
              >
                <div className="text-center">
                  <div className="mx-auto mb-3 flex h-11 w-11 items-center justify-center rounded-full border border-white/10 bg-[#09090B]">
                    <ArrowDown className="h-5 w-5 text-[#FAFAFA]/45" />
                  </div>
                  <p className="text-sm text-[#FAFAFA]/55">
                    Execute a GET operation to inspect value &amp; owner metadata
                  </p>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}

function formatValue(value: string): string {
  try {
    const parsed = JSON.parse(value);
    return JSON.stringify(parsed, null, 2);
  } catch {
    return value;
  }
}
