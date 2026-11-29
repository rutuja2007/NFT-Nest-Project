"use client";

import { useState, useEffect } from "react";
import { useAccount, usePublicClient, useReadContract, useSignMessage, useWriteContract } from "wagmi";
import { encodePacked, keccak256, parseGwei } from "viem";
import { uploadToIPFS } from "@/lib/pinata";
import { uploadMetadata } from "@/lib/metadata";
import { NFT_COLLECTION_ADDRESS } from "@/constants/contracts";
import NFTCollectionABI from "@/abi/NftCollection.json";
import { Upload, Loader2, CheckCircle2, AlertTriangle, Image as ImageIcon, Zap } from "lucide-react";
import toast from "react-hot-toast";
import { useAuth } from "@/context/AuthContext";

type MintStage = "idle" | "uploading" | "signing" | "submitting" | "confirming" | "confirmed" | "error";

export default function CreateNFT() {
  const { address } = useAccount();
  const { isAuthenticated, login } = useAuth();
  const publicClient = usePublicClient();
  const [isClient, setIsClient] = useState(false);
  useEffect(() => {
    setIsClient(true);
  }, []);
  const { writeContractAsync } = useWriteContract();


  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [createdNFTs, setCreatedNFTs] = useState<{ image: string; metadata: string }[]>([]);
  const [stage, setStage] = useState<MintStage>("idle");
  const [errorDetail, setErrorDetail] = useState("");

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0] || null;
    setFile(selectedFile);
    if (selectedFile) {
      setPreview(URL.createObjectURL(selectedFile));
    } else {
      setPreview(null);
    }
  };

  const handleCreate = async () => {
    if (!file || !address || !publicClient) return;

    if (!isAuthenticated) {
      toast("Please sign in to mint NFTs", { icon: "🔐" });
      const success = await login();
      if (!success) return;
    }

    setStage("uploading");
    setErrorDetail("");


    const toastId = toast.loading("Uploading media and metadata to IPFS...");

    try {
      const imageIpfs = await uploadToIPFS(file);
      const metadataUri = await uploadMetadata(
        "NFTNest Asset",
        "Created using NFTNest marketplace",
        imageIpfs
      );

      setStage("submitting");
      toast.loading("Minting NFT to the blockchain...", { id: toastId });

      const hash = await writeContractAsync({
        address: NFT_COLLECTION_ADDRESS as `0x${string}`,
        abi: NFTCollectionABI.abi,
        functionName: "mint",
        args: [address, metadataUri],
        gas: BigInt(500_000),
        maxPriorityFeePerGas: parseGwei("30"), // Meet and exceed the 25 Gwei minimum
        maxFeePerGas: parseGwei("60"),
      });

      setStage("confirming");
      toast.loading("Transaction submitted! Waiting for confirmation...", { id: toastId });

      await publicClient.waitForTransactionReceipt({ hash });

      setStage("confirmed");
      toast.success("Minting confirmed on blockchain!", { id: toastId });

      const ipfsGatewayUrl = imageIpfs.replace("ipfs://", "https://gateway.pinata.cloud/ipfs/");
      setCreatedNFTs((prev) => [...prev, { image: ipfsGatewayUrl, metadata: metadataUri }]);
      setFile(null);
      setPreview(null);
    } catch (error: unknown) {
      console.error(error);
      const msg = error instanceof Error ? error.message : "Unexpected error";
      setStage("error");
      setErrorDetail(msg);
      toast.error("An error occurred during minting.", { id: toastId });
    }
  };

  const isMinting = ["uploading", "signing", "submitting", "confirming"].includes(stage);
  const statusText: Record<MintStage, string> = {
    idle: "",
    uploading: "Uploading to IPFS...",
    signing: "Waiting for wallet signature...",
    submitting: "Submitting mint transaction...",
    confirming: "Waiting for confirmation...",
    confirmed: "Transaction confirmed!",
    error: "Minting failed",
  };

  return (
    <section id="create" className="section">
      <div className="container">
        <div style={{ textAlign: "center", marginBottom: "64px" }}>
          <span className="section-label">CREATE</span>
          <h2 className="section-title">
            Mint Your <span style={{ color: "var(--accent)" }}>Digital Art</span>
          </h2>
          <p className="section-subtitle" style={{ margin: "0 auto" }}>
            Upload your artwork and create a unique NFT on the Polygon blockchain.
          </p>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 400px), 1fr))", gap: "40px" }}>
          {/* Left: Creative Side */}
          <div className="glass-card" style={{ padding: "0", overflow: "hidden" }}>
            <label style={{
              display: "block",
              width: "100%",
              height: "clamp(300px, 50vh, 450px)",
              background: "rgba(255,255,255,0.01)",
              cursor: "pointer",
              position: "relative",
              overflow: "hidden"
            }}>
              <input type="file" accept="image/*" onChange={handleFileChange} style={{ display: "none" }} />
              
              {preview ? (
                <img src={preview} style={{ width: "100%", height: "100%", objectFit: "cover" }} alt="Preview" />
              ) : (
                <div style={{ 
                  height: "100%", 
                  display: "flex", 
                  flexDirection: "column", 
                  alignItems: "center", 
                  justifyContent: "center",
                  color: "var(--text-muted)",
                  border: "2px dashed var(--card-border)",
                  margin: "20px",
                  borderRadius: "var(--radius-md)"
                }}>
                  <Upload size={48} style={{ marginBottom: "20px", opacity: 0.5 }} />
                  <p style={{ fontWeight: 800, fontSize: "0.9rem", letterSpacing: "0.2em" }}>UPLOAD MEDIA ASSET</p>
                  <p style={{ fontSize: "0.75rem", marginTop: "8px" }}>Supports JPG, PNG, GIF</p>
                </div>
              )}
            </label>
            <div style={{ padding: "30px", borderTop: "1px solid var(--card-border)" }}>
               <h3 style={{ fontSize: "1.1rem", marginBottom: "8px" }}>Media Blueprint</h3>
               <p style={{ fontSize: "0.8rem", color: "var(--text-muted)" }}>
                 This asset will be permanently stored on IPFS. Ensure the dimensions and quality meet the collection standards.
               </p>
            </div>
          </div>

          {/* Right: Protocol Side */}
          <div style={{ display: "flex", flexDirection: "column", gap: "24px" }}>
            <div className="glass-card">
              <span className="section-label">PROTOCOL META</span>
              <div style={{ display: "flex", flexDirection: "column", gap: "16px", marginTop: "24px" }}>
                <div style={{ background: "rgba(0,0,0,0.3)", padding: "16px", border: "1px solid var(--card-border)" }}>
                   <p style={{ color: "var(--text-muted)", fontSize: "0.7rem", textTransform: "uppercase", marginBottom: "4px" }}>Smart Contract Address</p>
                   <p style={{ fontFamily: "monospace", fontSize: "0.85rem", color: "var(--accent)" }}>{NFT_COLLECTION_ADDRESS}</p>
                </div>
                <div style={{ display: "flex", gap: "16px" }}>
                   <div style={{ flex: 1, background: "rgba(0,0,0,0.3)", padding: "16px", border: "1px solid var(--card-border)" }}>
                      <p style={{ color: "var(--text-muted)", fontSize: "0.7rem", textTransform: "uppercase", marginBottom: "4px" }}>Network</p>
                      <p style={{ fontSize: "0.85rem", fontWeight: 700 }}>Polygon Amoy</p>
                   </div>
                   <div style={{ flex: 1, background: "rgba(0,0,0,0.3)", padding: "16px", border: "1px solid var(--card-border)" }}>
                      <p style={{ color: "var(--text-muted)", fontSize: "0.7rem", textTransform: "uppercase", marginBottom: "4px" }}>Gas Profile</p>
                      <p style={{ fontSize: "0.85rem", fontWeight: 700, color: "var(--success)" }}>Optimized</p>
                   </div>
                </div>
              </div>
            </div>

            <div className="glass-card" style={{ flexGrow: 1, display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
              <div>
                <span className="section-label">EXECUTION</span>
                <p style={{ fontSize: "0.9rem", color: "var(--text-muted)", marginTop: "16px", lineHeight: 1.6 }}>
                  By initiating the minting process, you will trigger a blockchain transaction. 
                  Metadata will be generated and linked to your wallet address permanently.
                </p>
              </div>

              <div style={{ marginTop: "32px" }}>
                <button
                  onClick={handleCreate}
                  disabled={!file || !address || isMinting}
                  className="btn-primary"
                  style={{ width: "100%", justifyContent: "center", padding: "20px", fontSize: "1rem" }}
                >
                  {isMinting ? (
                    <>
                      <Loader2 size={24} className="animate-spin" />
                      {statusText[stage].toUpperCase()}
                    </>
                  ) : (
                    <>
                      <Zap size={24} fill="currentColor" />
                      EXECUTE MINT
                    </>
                  )}
                </button>

                {stage === "error" && (
                   <div style={{ marginTop: "20px", color: "var(--error)", fontSize: "0.8rem", textAlign: "center", background: "rgba(255, 51, 102, 0.05)", padding: "12px", border: "1px solid var(--error)" }}>
                     {errorDetail || "Execution failed. Check wallet balance."}
                   </div>
                )}

                {stage === "confirmed" && (
                   <div style={{ marginTop: "20px", color: "var(--success)", fontSize: "0.8rem", textAlign: "center", background: "rgba(0, 255, 136, 0.05)", padding: "12px", border: "1px solid var(--success)" }}>
                     Asset successfully anchored to blockchain.
                     <button 
                        onClick={() => window.location.href = "/my-nfts"}
                        style={{ display: "block", margin: "8px auto 0", background: "transparent", color: "var(--accent)", textDecoration: "underline", fontWeight: 700, border: "none", cursor: "pointer", padding: 0 }}
                    >
                        VIEW IN COLLECTION &rarr;
                    </button>
                   </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Portfolio of Minted Assets */}
        {createdNFTs.length > 0 && (
          <div style={{ marginTop: "100px" }}>
            <div style={{ marginBottom: "48px" }}>
              <span className="section-label">RECENTLY CREATED</span>
              <h3 className="section-title" style={{ fontSize: "2rem" }}>Just <span style={{ color: "var(--accent)" }}>Minted</span></h3>
            </div>

            <div className="nft-grid">
              {createdNFTs.map((nft, i) => (
                <div key={i} className="nft-card">
                   <div className="nft-badge">NEW_ASSET</div>
                   <img src={nft.image} alt="Minted" className="nft-image" />
                    <div className="nft-info">
                       <h3 style={{ textTransform: "uppercase", fontSize: "0.9rem" }}>NFT #{i + 1}</h3>
                       <div style={{ 
                         marginTop: "16px", 
                         borderTop: "1px solid var(--card-border)", 
                         paddingTop: "16px",
                         display: "flex",
                         flexDirection: "column",
                         gap: "12px"
                       }}>
                          <a href="/my-nfts" className="btn-primary" style={{ padding: "8px", fontSize: "0.7rem", justifyContent: "center" }}>
                             List for Sale
                          </a>
                       </div>
                    </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
