"use client";

import dynamic from "next/dynamic";
import Navbar from "@/components/Navbar";
import HeroSection from "@/components/HeroSection";
import HowItWorks from "@/components/HowItWorks";
import Footer from "@/components/Footer";
import RecentActivity from "@/components/RecentActivity";
import TrendingCollections from "@/components/TrendingCollections";

// Load components with dynamic import
const CreateNFT = dynamic(() => import("@/components/CreateNFT"), { ssr: false });
const ExploreMarketplace = dynamic(() => import("@/components/ExploreMarketplace"), { ssr: false });
const MyNFTs = dynamic(() => import("@/components/MyNFTs"), { ssr: false });

export default function Home() {
  return (
    <>
      <Navbar />

      <main style={{ position: "relative" }}>
        {/* HERO SECTION */}
        <HeroSection />

        {/* LIVE ACTIVITY FEED */}
        <div className="container" style={{ marginBottom: "80px", marginTop: "-40px", position: "relative", zIndex: 10 }}>
           <div style={{ maxWidth: "1200px", margin: "0 auto" }}>
              <RecentActivity />
           </div>
        </div>

        {/* TRENDING COLLECTIONS */}
        <TrendingCollections />

        {/* MARKETPLACE SECTION - Central Hub */}
        <div style={{ background: "rgba(255,255,255,0.01)", borderTop: "1px solid var(--card-border)", borderBottom: "1px solid var(--card-border)" }}>
           <ExploreMarketplace />
        </div>

        {/* HOW IT WORKS - Value Prop */}
        <HowItWorks />

        {/* CREATE SECTION - CTA Page */}
        <div style={{ position: "relative", overflow: "hidden" }}>
            <div style={{ 
                position: "absolute", 
                top: "50%", 
                left: "50%", 
                transform: "translate(-50%, -50%)", 
                width: "800px", 
                height: "800px", 
                background: "var(--accent-glow)", 
                filter: "blur(150px)", 
                opacity: 0.05, 
                zIndex: -1 
            }} />
            <CreateNFT />
        </div>

        {/* USER COLLECTION - Profile Focus */}
        <div id="my-nfts" style={{ background: "rgba(0, 242, 255, 0.01)", borderTop: "1px solid var(--card-border)" }}>
            <MyNFTs />
        </div>
      </main>

      <Footer />
    </>
  );
}
