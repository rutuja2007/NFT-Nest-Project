"use client";

import { useAccount, useConnect, useDisconnect } from "wagmi";
import { injected } from "wagmi/connectors";
import { Wallet, LogOut } from "lucide-react";

export default function ConnectWallet() {
  const { isConnected, address } = useAccount();
  const { connect } = useConnect();
  const { disconnect } = useDisconnect();

  if (isConnected && address) {
    return (
      <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "10px",
            padding: "8px 16px",
            background: "rgba(226, 232, 0, 0.05)",
            border: "1px solid var(--accent-muted)",
            fontSize: "0.75rem",
            fontWeight: 800,
            color: "var(--accent)",
            fontFamily: "'Space Grotesk', sans-serif",
            letterSpacing: "0.05em"
          }}
        >
          <div
            style={{
              width: 6,
              height: 6,
              background: "var(--accent)",
              boxShadow: "0 0 10px var(--accent)",
            }}
          />
          {address.slice(0, 6)}...{address.slice(-4)}
        </div>

        <button
          onClick={() => disconnect()}
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            width: "36px",
            height: "36px",
            background: "rgba(239, 68, 68, 0.1)",
            border: "1px solid rgba(239, 68, 68, 0.2)",
            color: "#ef4444",
            cursor: "pointer",
            transition: "all 0.2s"
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.background = "rgba(239, 68, 68, 0.2)";
            e.currentTarget.style.borderColor = "rgba(239, 68, 68, 0.4)";
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.background = "rgba(239, 68, 68, 0.1)";
            e.currentTarget.style.borderColor = "rgba(239, 68, 68, 0.2)";
          }}
          title="Disconnect System"
        >
          <LogOut size={16} />
        </button>
      </div>
    );
  }

  return (
    <button
      onClick={() => connect({ connector: injected() })}
      className="btn-primary"
      style={{
        display: "flex",
        alignItems: "center",
        gap: "10px",
        padding: "12px 24px",
        fontSize: "0.8rem",
        letterSpacing: "0.1em"
      }}
    >
      <Wallet size={16} fill="currentColor" />
      CONNECT_SYSTEM
    </button>
  );
}
