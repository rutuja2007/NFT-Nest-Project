"use client";

import { motion } from "framer-motion";

export default function NFTCardSkeleton() {
  return (
    <div className="nft-card" style={{ borderStyle: "dashed", opacity: 0.5 }}>
      <div style={{ aspectRatio: "1", background: "rgba(255,255,255,0.03)", position: "relative", overflow: "hidden" }}>
        <motion.div
          animate={{ x: ["-100%", "100%"] }}
          transition={{ repeat: Infinity, duration: 1.5, ease: "linear" }}
          style={{
            position: "absolute",
            inset: 0,
            background: "linear-gradient(90deg, transparent, rgba(226, 232, 0, 0.05), transparent)",
            width: "50%"
          }}
        />
      </div>
      <div style={{ padding: "16px", background: "rgba(0,0,0,0.5)" }}>
        <div style={{ height: "16px", background: "rgba(255,255,255,0.05)", width: "60%", marginBottom: "12px" }} />
        <div style={{ height: "40px", background: "rgba(255,255,255,0.02)", width: "100%" }} />
      </div>
    </div>
  );
}
