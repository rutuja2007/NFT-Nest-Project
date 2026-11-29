"use client";

import { useState, useEffect } from "react";
import { useEnsureNetwork } from "@/hooks/useEnsureNetwork";
import { AlertTriangle } from "lucide-react";

export default function NetworkGuard() {
  const [isClient, setIsClient] = useState(false);
  useEffect(() => {
    setIsClient(true);
  }, []);
  const { isCorrectNetwork, switchToAmoy } = useEnsureNetwork();

  if (!isClient || isCorrectNetwork) return null;

  return (
    <div
      style={{
        maxWidth: "600px",
        margin: "0 auto",
        padding: "16px 24px",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        gap: "16px",
        borderRadius: "12px",
        background: "rgba(239, 68, 68, 0.06)",
        border: "1px solid rgba(239, 68, 68, 0.15)",
        marginTop: "12px",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
        <AlertTriangle size={18} style={{ color: "#f87171" }} />
        <span style={{ fontSize: "0.85rem", fontWeight: 500, color: "#fca5a5" }}>
          Wrong network detected
        </span>
      </div>
      <button
        onClick={switchToAmoy}
        className="btn-primary"
        style={{ fontSize: "0.8rem", padding: "8px 18px" }}
      >
        Switch to Polygon Amoy
      </button>
    </div>
  );
}
