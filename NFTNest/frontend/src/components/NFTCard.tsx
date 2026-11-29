"use client";

import { motion } from "framer-motion";
import { formatEther } from "viem";
import { LucideIcon } from "lucide-react";

interface NFTCardProps {
  name: string;
  imageUrl: string;
  tokenId?: bigint;
  price?: bigint;
  badge?: string;
  badgeColor?: string;
  onClick?: () => void;
  actionButton?: React.ReactNode;
  overlayContent?: React.ReactNode;
}

export default function NFTCard({
  name,
  imageUrl,
  tokenId,
  price,
  badge,
  badgeColor = "var(--accent)",
  onClick,
  actionButton,
  overlayContent
}: NFTCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -10 }}
      className="nft-card"
      onClick={onClick}
      style={{ cursor: onClick ? "pointer" : "default" }}
    >
      {badge && (
        <div className="nft-badge" style={{ color: badgeColor }}>
          {badge}
        </div>
      )}
      
      <div className="nft-image-container" style={{ position: "relative", overflow: "hidden", aspectRatio: "1" }}>
        <img src={imageUrl} alt={name} className="nft-image" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
        
        {/* Dynamic Overlay Content (e.g. Price for Marketplace) */}
        {overlayContent && (
          <div style={{
            position: "absolute",
            bottom: 0,
            left: 0,
            right: 0,
            padding: "20px",
            background: "linear-gradient(to top, rgba(0,0,0,0.9) 10%, transparent)",
            zIndex: 1
          }}>
            {overlayContent}
          </div>
        )}
      </div>

      <div style={{ padding: "clamp(10px, 2vw, 14px)", background: "rgba(255,255,255,0.02)", display: "flex", flexDirection: "column", gap: "12px" }}>
        {!overlayContent && (
          <div>
            <h3 style={{ margin: 0, fontSize: "clamp(0.75rem, 2vw, 0.85rem)", color: "#fff", textTransform: "uppercase", letterSpacing: "0.02em", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{name}</h3>
            {(tokenId !== undefined || price !== undefined) && (
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: "clamp(6px, 1.5vw, 10px)", paddingTop: "clamp(6px, 1.5vw, 10px)", borderTop: "1px solid var(--card-border)" }}>
                 {tokenId !== undefined && (
                   <div>
                      <p style={{ fontSize: "0.55rem", color: "var(--text-muted)", textTransform: "uppercase" }}>Asset ID</p>
                      <p style={{ fontSize: "0.75rem", color: "var(--accent)", fontWeight: 700 }}>#{tokenId.toString()}</p>
                   </div>
                 )}
                  {price !== undefined && (
                     <div style={{ textAlign: "right" }}>
                        <p style={{ fontSize: "0.55rem", color: "var(--text-muted)", textTransform: "uppercase" }}>Price POL</p>
                        <p style={{ fontSize: "clamp(0.75rem, 2vw, 0.9rem)", color: "#22c55e", fontWeight: 800 }}>{formatEther(price)}</p>
                     </div>
                  )}
              </div>
            )}
          </div>
        )}

        {actionButton && (
          <div onClick={(e) => e.stopPropagation()}>
            {actionButton}
          </div>
        )}
      </div>
    </motion.div>
  );
}
