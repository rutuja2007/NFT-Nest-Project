"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import NetworkGuard from "./NetworkGuard";
import { LogOut, Menu, X } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { useState } from "react";

const ConnectWallet = dynamic(() => import("./ConnectWallet"), {
    ssr: false,
    loading: () => (
        <div
            style={{
                width: "160px",
                height: "44px",
                border: "1px solid var(--card-border)",
                background: "rgba(255,255,255,0.02)",
            }}
        />
    ),
});

export default function Navbar() {
    const { isAuthenticated, login, logout, user, isLoading } = useAuth();
    const [isMenuOpen, setIsMenuOpen] = useState(false);

    const toggleMenu = () => setIsMenuOpen(!isMenuOpen);

    const navLinks = [
        { name: "Home", path: "/" },
        { name: "Marketplace", path: "/marketplace" },
        { name: "How It Works", path: "/#how-it-works" },
        { name: "Create", path: "/create" },
        { name: "My NFTs", path: "/my-nfts" }
    ];

    return (
        <>
            <nav className="navbar">
                <div className="container"
                    style={{
                        height: "100px",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                    }}
                >
                    {/* Brand */}
                    <Link href="/" style={{ display: "flex", alignItems: "center", gap: "12px", textDecoration: "none" }}>
                        <img
                            src="/logo.png"
                            alt="NFTNest Logo"
                            style={{
                                height: "140px",
                                width: "auto",
                                objectFit: "contain"
                            }}
                        />
                    </Link>

                    {/* Desktop Nav Links */}
                    <div
                        className="nav-links desktop-only"
                        style={{
                            display: "flex",
                            alignItems: "center",
                            gap: "40px",
                        }}
                    >
                        {navLinks.map((link) => (
                            <Link
                                key={link.name}
                                href={link.path}
                                className="nav-link"
                                style={{
                                    fontSize: "0.75rem",
                                    fontWeight: 700,
                                    textTransform: "uppercase",
                                    letterSpacing: "0.15em",
                                    cursor: "pointer",
                                    color: "var(--text-muted)",
                                    transition: "color 0.2s",
                                    textDecoration: "none"
                                }}
                            >
                                {link.name}
                            </Link>
                        ))}
                    </div>

                    {/* Wallet & Auth Section (Desktop) */}
                    <div className="desktop-only" style={{ display: "flex", alignItems: "center", gap: "24px" }}>
                        {!isAuthenticated ? (
                            <ConnectWallet />
                        ) : (
                            <div style={{ display: "flex", alignItems: "center", gap: "20px" }}>
                                <div style={{ textAlign: "right", borderRight: "1px solid var(--card-border)", paddingRight: "20px" }}>
                                    <p style={{ fontSize: "0.75rem", fontWeight: 800, color: "#fff", fontFamily: "'Space Grotesk', sans-serif" }}>
                                        {user?.walletAddress.slice(0, 6)}...{user?.walletAddress.slice(-4)}
                                    </p>
                                    <p style={{ fontSize: "0.6rem", color: "var(--accent)", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.1em" }}>
                                        {user?.role === 'admin' ? 'LVL_ADMIN_ACCESS' : 'LVL_VERIFIED_USER'}
                                    </p>
                                </div>
                                <button
                                    onClick={logout}
                                    style={{
                                        background: "transparent",
                                        color: "#ef4444",
                                        border: "1px solid rgba(239, 68, 68, 0.2)",
                                        padding: "10px",
                                        display: "flex",
                                        alignItems: "center",
                                        justifyContent: "center",
                                        cursor: "pointer",
                                        transition: "all 0.2s"
                                    }}
                                    title="Revoke Access"
                                >
                                    <LogOut size={16} />
                                </button>
                            </div>
                        )}
                    </div>

                    {/* Mobile Menu Toggle */}
                    <button 
                        className="mobile-only"
                        onClick={toggleMenu}
                        style={{
                            background: "transparent",
                            border: "none",
                            color: "#fff",
                            cursor: "pointer",
                            padding: "8px"
                        }}
                    >
                        {isMenuOpen ? <X size={28} /> : <Menu size={28} />}
                    </button>
                </div>

                {/* Mobile Menu Overlay */}
                {isMenuOpen && (
                    <div 
                        style={{
                            position: "fixed",
                            top: "100px",
                            left: 0,
                            right: 0,
                            bottom: 0,
                            background: "var(--background)",
                            zIndex: 999,
                            padding: "24px",
                            display: "flex",
                            flexDirection: "column",
                            gap: "32px",
                            borderTop: "1px solid var(--card-border)"
                        }}
                    >
                        {navLinks.map((link) => (
                            <Link
                                key={link.name}
                                href={link.path}
                                onClick={() => setIsMenuOpen(false)}
                                style={{
                                    fontSize: "1.2rem",
                                    fontWeight: 700,
                                    textTransform: "uppercase",
                                    letterSpacing: "0.1em",
                                    color: "#fff",
                                    textDecoration: "none",
                                    borderBottom: "1px solid var(--card-border)",
                                    paddingBottom: "12px"
                                }}
                            >
                                {link.name}
                            </Link>
                        ))}
                        <div style={{ marginTop: "auto", paddingBottom: "40px" }}>
                            {!isAuthenticated ? (
                                <ConnectWallet />
                            ) : (
                                <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
                                    <div style={{ borderLeft: "2px solid var(--accent)", paddingLeft: "16px" }}>
                                        <p style={{ fontSize: "1rem", fontWeight: 800, color: "#fff" }}>
                                            {user?.walletAddress.slice(0, 8)}...{user?.walletAddress.slice(-6)}
                                        </p>
                                        <p style={{ fontSize: "0.75rem", color: "var(--accent)", fontWeight: 700 }}>
                                            {user?.role === 'admin' ? 'ADMIN_ACCESS' : 'VERIFIED_USER'}
                                        </p>
                                    </div>
                                    <button
                                        onClick={logout}
                                        style={{
                                            background: "rgba(239, 68, 68, 0.1)",
                                            color: "#ef4444",
                                            border: "1px solid #ef4444",
                                            padding: "16px",
                                            width: "100%",
                                            fontWeight: 700,
                                            cursor: "pointer"
                                        }}
                                    >
                                        LOGOUT SESSION
                                    </button>
                                </div>
                            )}
                        </div>
                    </div>
                )}
            </nav>

            {/* Network warning */}
            <div style={{ paddingTop: "100px" }}>
                <NetworkGuard />
            </div>
        </>
    );
}
