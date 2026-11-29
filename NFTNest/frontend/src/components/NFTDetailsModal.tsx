"use client";

import React from "react";
import { X, ExternalLink, ShieldCheck, Tag, Trash2, ShoppingCart } from "lucide-react";
import { formatEther } from "viem";

interface NFTDetailsModalProps {
  isOpen: boolean;
  onClose: () => void;
  nft: any;
  actionButton?: React.ReactNode;
}

const NFTDetailsModal: React.FC<NFTDetailsModalProps> = ({ isOpen, onClose, nft, actionButton }) => {
  if (!isOpen || !nft) return null;

  return (
    <div 
      className="modal-overlay"
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: "rgba(0,0,0,0.85)",
        backdropFilter: "blur(8px)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        zIndex: 2000,
        padding: "20px"
      }}
      onClick={onClose}
    >
      <div 
        className="glass-card"
        style={{
          width: "100%",
          maxWidth: "1000px",
          maxHeight: "90vh",
          overflowY: "auto",
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 350px), 1fr))",
          gap: "0",
          position: "relative",
          padding: "0"
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <button 
          onClick={onClose}
          style={{
            position: "absolute",
            top: "16px",
            right: "16px",
            background: "rgba(0,0,0,0.5)",
            border: "1px solid rgba(255,255,255,0.1)",
            color: "white",
            padding: "8px",
            cursor: "pointer",
            zIndex: 10
          }}
        >
          <X size={20} />
        </button>

        {/* Left Side: Image */}
        <div style={{ background: "#111", display: "flex", alignItems: "center", justifyContent: "center", borderRight: "1px solid var(--card-border)" }}>
          <img 
            src={nft.imageUrl} 
            alt={nft.name} 
            style={{ width: "100%", height: "auto", maxHeight: "100%", objectFit: "contain" }} 
          />
        </div>

        {/* Right Side: Info */}
        <div style={{ padding: "clamp(20px, 5vw, 40px)", display: "flex", flexDirection: "column", gap: "24px" }}>
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: "8px", color: "var(--accent)", fontSize: "0.7rem", fontWeight: 800, textTransform: "uppercase", marginBottom: "8px" }}>
              <ShieldCheck size={14} /> Verified Asset
            </div>
            <h2 style={{ fontSize: "2rem", marginBottom: "8px", fontFamily: "'Space Grotesk', sans-serif" }}>{nft.name}</h2>
            <p style={{ color: "var(--text-muted)", fontSize: "0.9rem", lineHeight: 1.6 }}>
              This unique digital asset is officially registered on the Polygon blockchain. 
              Ownership is legally transferable and permanently immutable.
            </p>
          </div>

          <div style={{ padding: "20px", background: "rgba(255,255,255,0.02)", border: "1px solid var(--card-border)" }}>
            <p style={{ fontSize: "0.7rem", color: "var(--text-muted)", textTransform: "uppercase", marginBottom: "8px" }}>Market Price</p>
            <div style={{ display: "flex", alignItems: "baseline", gap: "8px" }}>
              <span style={{ fontSize: "2rem", fontWeight: 800, color: "var(--accent)" }}>
                {nft.price ? formatEther(nft.price) : "0"}
              </span>
              <span style={{ color: "var(--text-muted)", fontWeight: 700 }}>POL</span>
            </div>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
            <div style={{ display: "flex", justifyContent: "space-between", padding: "12px 0", borderBottom: "1px solid rgba(255,255,255,0.05)" }}>
              <span style={{ color: "var(--text-muted)", fontSize: "0.85rem" }}>Token ID</span>
              <span style={{ fontFamily: "monospace", color: "white", fontSize: "0.85rem" }}>{nft.tokenId?.toString().slice(0, 10)}...</span>
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", padding: "12px 0", borderBottom: "1px solid rgba(255,255,255,0.05)" }}>
              <span style={{ color: "var(--text-muted)", fontSize: "0.85rem" }}>Blockchain</span>
              <span style={{ color: "white", fontSize: "0.85rem" }}>Polygon Amoy</span>
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", padding: "12px 0" }}>
              <span style={{ color: "var(--text-muted)", fontSize: "0.85rem" }}>Standard</span>
              <span style={{ color: "white", fontSize: "0.85rem" }}>ERC-721</span>
            </div>
          </div>

          <div style={{ marginTop: "auto", display: "flex", gap: "12px", flexWrap: "wrap" }}>
            {actionButton}
            <button 
              className="btn-primary" 
              style={{ background: "transparent", border: "1px solid var(--card-border)", color: "white", flex: 1, justifyContent: "center", minWidth: "160px" }}
              onClick={() => window.open(`https://amoy.polygonscan.com/token/${process.env.NEXT_PUBLIC_NFT_COLLECTION_ADDRESS}`, '_blank')}
            >
              <ExternalLink size={18} /> Explorer
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default NFTDetailsModal;
