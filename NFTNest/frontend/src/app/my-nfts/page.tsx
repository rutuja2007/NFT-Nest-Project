"use client";

import dynamic from "next/dynamic";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

const MyNFTs = dynamic(() => import("@/components/MyNFTs"), { ssr: false });

export default function ProfilePage() {
  return (
    <>
      <Navbar />
      <main style={{ minHeight: "100vh", paddingTop: "120px", paddingBottom: "120px" }}>
        <MyNFTs />
      </main>
      <Footer />
    </>
  );
}
