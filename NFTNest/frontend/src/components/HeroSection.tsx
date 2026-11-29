"use client";

import { Zap, ShoppingCart, PlusCircle } from "lucide-react";
import { motion } from "framer-motion";

export default function HeroSection() {
    const scrollTo = (id: string) => {
        const element = document.getElementById(id);
        if (element) {
            element.scrollIntoView({ behavior: "smooth" });
        }
    };

    return (
        <section
            id="hero"
            style={{
                minHeight: "85vh",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                padding: "clamp(120px, 15vh, 160px) 24px 60px",
                position: "relative",
                zIndex: 1,
                overflow: "hidden",
            }}
        >
            <div className="container" style={{ maxWidth: "900px", textAlign: "center" }}>
                <motion.div
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6 }}
                >

                    <h1 className="section-title hero-title" style={{ fontSize: "clamp(2.5rem, 8vw, 5rem)", marginBottom: "32px", lineHeight: 1.1 }}>
                        Discover & Collect <br />
                        <span className="gradient-text">Exceptional</span> <br />
                        Digital Assets
                    </h1>

                    <p className="section-subtitle" style={{ fontSize: "1.2rem", marginBottom: "48px", margin: "0 auto 48px", maxWidth: "700px" }}>
                        NFTNest is the premier decentralized marketplace for creators and collectors on Polygon.
                        Experience ultra-low fees, lightning-fast transactions, and true asset sovereignty.
                    </p>

                    <div style={{ display: "flex", gap: "20px", flexWrap: "wrap", justifyContent: "center" }}>
                        <button
                            className="btn-primary"
                            onClick={() => scrollTo("explore")}
                            style={{ padding: "18px 44px", fontSize: "1rem" }}
                        >
                            <ShoppingCart size={20} />
                            START EXPLORING
                        </button>
                        <button
                            onClick={() => scrollTo("create")}
                            style={{
                                display: "flex",
                                alignItems: "center",
                                gap: "10px",
                                background: "rgba(255,255,255,0.03)",
                                border: "1px solid var(--card-border)",
                                borderRadius: "var(--radius-md)",
                                color: "#fff",
                                padding: "18px 44px",
                                fontSize: "1rem",
                                fontWeight: 700,
                                cursor: "pointer",
                                fontFamily: "'Outfit', sans-serif",
                                textTransform: "uppercase",
                                transition: "var(--transition-smooth)"
                            }}
                            onMouseEnter={(e) => {
                                e.currentTarget.style.borderColor = "var(--accent)";
                                e.currentTarget.style.background = "rgba(212, 255, 0, 0.05)";
                            }}
                            onMouseLeave={(e) => {
                                e.currentTarget.style.borderColor = "var(--card-border)";
                                e.currentTarget.style.background = "rgba(255,255,255,0.03)";
                            }}
                        >
                            <PlusCircle size={20} />
                            CREATE NFT
                        </button>
                    </div>

                    {/* Quick Stats */}
                    <div style={{
                        marginTop: "80px",
                        display: "flex",
                        gap: "40px",
                        paddingTop: "60px",
                        borderTop: "1px solid var(--card-border)",
                        justifyContent: "center",
                        flexWrap: "wrap"
                    }}>
                        <div style={{ minWidth: "120px" }}>
                            <p style={{ fontSize: "clamp(1.5rem, 4vw, 2rem)", fontWeight: 800, color: "#fff" }}>24K+</p>
                            <p style={{ fontSize: "0.75rem", color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.15em" }}>Artworks</p>
                        </div>
                        <div style={{ minWidth: "120px" }}>
                            <p style={{ fontSize: "clamp(1.5rem, 4vw, 2rem)", fontWeight: 800, color: "#fff" }}>12K+</p>
                            <p style={{ fontSize: "0.75rem", color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.15em" }}>Auction Won</p>
                        </div>
                        <div style={{ minWidth: "120px" }}>
                            <p style={{ fontSize: "clamp(1.5rem, 4vw, 2rem)", fontWeight: 800, color: "#fff" }}>1.5K+</p>
                            <p style={{ fontSize: "0.75rem", color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.15em" }}>Artists</p>
                        </div>
                    </div>
                </motion.div>
            </div>

            {/* Background Accent Gradients */}
            <div style={{
                position: "absolute",
                top: "10%",
                left: "10%",
                width: "400px",
                height: "400px",
                background: "var(--accent)",
                filter: "blur(150px)",
                opacity: 0.05,
                zIndex: -1,
                pointerEvents: "none"
            }} />
            <div style={{
                position: "absolute",
                bottom: "10%",
                right: "10%",
                width: "400px",
                height: "400px",
                background: "var(--secondary)",
                filter: "blur(150px)",
                opacity: 0.05,
                zIndex: -1,
                pointerEvents: "none"
            }} />
        </section>
    );
}
