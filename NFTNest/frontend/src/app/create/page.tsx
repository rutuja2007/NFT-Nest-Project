"use client";

import dynamic from "next/dynamic";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

const CreateNFT = dynamic(() => import("@/components/CreateNFT"), { ssr: false });

export default function CreatePage() {
  return (
    <>
      <Navbar />
      <main style={{ minHeight: "100vh", paddingTop: "120px", paddingBottom: "120px" }}>
        <CreateNFT />
      </main>
      <Footer />
    </>
  );
}
