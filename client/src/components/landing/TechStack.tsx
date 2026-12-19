import { motion } from "framer-motion";

const technologies = [
  { name: "Python 3.10+", category: "Node Runtime", detail: "kv-node/app/node.py" },
  { name: "gRPC & Protobuf", category: "Inter-Node RPC", detail: "proto/kv.proto" },
  { name: "FastAPI + Uvicorn", category: "Gossip & Metrics", detail: ":8001 /gossip /metrics" },
  { name: "SQLite (WAL Mode)", category: "Local Persistence", detail: "PRAGMA journal_mode=WAL" },
  { name: "Node.js + Express", category: "REST-to-gRPC API", detail: "api/index.js" },
  { name: "Kubernetes StatefulSet", category: "Orchestration", detail: "k8s/manifests/" },
  { name: "Amazon EKS + Traefik", category: "Cloud Ingress", detail: "infra/terraform/" },
  { name: "Prometheus + Loki", category: "Observability", detail: "Metrics & AE Logs" },
];

export function TechStack() {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
      {technologies.map((tech, index) => (
        <motion.div
          key={tech.name}
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: index * 0.04, duration: 0.4 }}
          className="rounded-2xl border border-white/15 bg-[#111114] p-5 hover:border-[#FF6A3D]/45 transition-colors"
        >
          <div className="flex items-center justify-between mb-3">
            <span className="font-mono text-[11px] uppercase tracking-wider text-[#FAFAFA]/50">
              {tech.category}
            </span>
            <span className="h-2 w-2 rounded-full bg-[#FF6A3D]" />
          </div>
          <h3 className="font-display text-base font-semibold text-[#FAFAFA] mb-1">
            {tech.name}
          </h3>
          <p className="font-mono text-xs text-[#FAFAFA]/55">{tech.detail}</p>
        </motion.div>
      ))}
    </div>
  );
}
