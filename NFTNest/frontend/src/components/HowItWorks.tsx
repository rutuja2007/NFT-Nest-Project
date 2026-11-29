"use client";

import { Wallet, Upload, Zap } from "lucide-react";

const steps = [
    {
        icon: <Wallet size={28} />,
        title: "Connect Wallet",
        desc: "Connect your MetaMask wallet to get started. We support Polygon Amoy testnet for gas-efficient minting.",
    },
    {
        icon: <Upload size={28} />,
        title: "Upload Artwork",
        desc: "Upload your digital artwork — PNG, JPG, GIF, or SVG. It gets stored permanently on IPFS via Pinata.",
    },
    {
        icon: <Zap size={28} />,
        title: "Mint NFT",
        desc: "Sign a voucher and mint your NFT on-chain. Your artwork becomes a unique ERC-721 token on the blockchain.",
    },
];

export default function HowItWorks() {
  return (
    <section id="how-it-works" className="section">
      <div className="container">
        <div style={{ textAlign: "center", marginBottom: "40px" }}>
          <span className="section-label">GET STARTED</span>
          <h2 className="section-title">How it <span style={{ color: "var(--accent)" }}>Works</span></h2>
          <p className="section-subtitle" style={{ margin: "0 auto" }}>A simple three-step process to start your NFT journey.</p>
        </div>

        <div className="nft-grid" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))" }}>
          {steps.map((step, i) => (
            <div key={i} className="glass-card" style={{ padding: "24px", position: "relative" }}>
              <div style={{
                position: "absolute",
                top: "12px",
                right: "12px",
                fontSize: "2rem",
                fontWeight: 900,
                color: "rgba(255,255,255,0.03)",
                fontFamily: "'Space Grotesk', sans-serif",
                lineHeight: 1
              }}>
                0{i + 1}
              </div>
              
              <div style={{
                width: "40px",
                height: "40px",
                background: "var(--accent)",
                color: "#000",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                marginBottom: "20px",
                clipPath: "polygon(10% 0, 100% 0, 100% 90%, 90% 100%, 0 100%, 0 10%)"
              }}>
                {step.icon}
              </div>

              <h3 style={{ 
                fontSize: "1.1rem", 
                fontWeight: 700, 
                marginBottom: "12px",
                fontFamily: "'Space Grotesk', sans-serif",
                textTransform: "uppercase"
              }}>
                {step.title}
              </h3>
              
              <p style={{ 
                fontSize: "0.9rem", 
                color: "var(--text-muted)", 
                lineHeight: 1.7,
                fontWeight: 500
              }}>
                {step.desc}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
