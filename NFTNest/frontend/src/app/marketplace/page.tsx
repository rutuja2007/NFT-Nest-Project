"use client";

import dynamic from "next/dynamic";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

const ExploreMarketplace = dynamic(() => import("@/components/ExploreMarketplace"), { ssr: false });

export default function MarketplacePage() {
  return (
    <>
      <Navbar />
      <main style={{ minHeight: "100vh", paddingTop: "120px", paddingBottom: "120px" }}>
        <ExploreMarketplace />
      </main>
      <Footer />
    </>
  );
}
