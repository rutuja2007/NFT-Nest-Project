"use client";

import { useEffect, useState } from "react";
import { useAccount, usePublicClient, useWriteContract } from "wagmi";
import { formatEther, parseGwei } from "viem";
import { MARKETPLACE_ADDRESS, NFT_COLLECTION_ADDRESS } from "@/constants/contracts";
import MarketplaceABI from "@/abi/Marketplace.json";
import NFTCollectionABI from "@/abi/NftCollection.json";
import { FALLBACK_NFT_IMAGE, readTokenMetadata } from "@/lib/nft";
import { ShoppingCart, Loader2, Search, ArrowUpDown } from "lucide-react";
import toast from "react-hot-toast";
import { useAuth } from "@/context/AuthContext";
import NFTDetailsModal from "./NFTDetailsModal";
import NFTCard from "./NFTCard";
import NFTCardSkeleton from "./NFTCardSkeleton";

const marketplaceAbi = (MarketplaceABI as any).abi || MarketplaceABI;
const nftCollectionAbi = (NFTCollectionABI as any).abi || NFTCollectionABI;

type Listing = {
  listingId: number;
  tokenId: bigint;
  seller: `0x${string}`;
  price: bigint;
  imageUrl: string;
  name: string;
};

export default function ExploreMarketplace() {
  const { address } = useAccount();
  const { isAuthenticated } = useAuth();
  const [isClient, setIsClient] = useState(false);
  const publicClient = usePublicClient();
  const [loading, setLoading] = useState(false);
  const [listings, setListings] = useState<Listing[]>([]);
  const [refreshKey, setRefreshKey] = useState(0);
  const [buyingId, setBuyingId] = useState<number | null>(null);
  const [status, setStatus] = useState("");
  const [selectedNft, setSelectedNft] = useState<any>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const { writeContractAsync } = useWriteContract();

  // Search & Filter State
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState<"newest" | "price-low" | "price-high">("newest");

  // Pagination State
  const [currentPage, setCurrentPage] = useState(1);
  const [showAll, setShowAll] = useState(false);
  const itemsPerPage = 10;

  useEffect(() => {
    setIsClient(true);
  }, []);

  const handleNftClick = (nft: any) => {
    setSelectedNft(nft);
    setIsModalOpen(true);
  };

  useEffect(() => {
    const loadListings = async () => {
      if (!publicClient) return;

      try {
        setLoading(true);
        const totalListings = (await publicClient.readContract({
          address: MARKETPLACE_ADDRESS as `0x${string}`,
          abi: marketplaceAbi,
          functionName: "listingCount",
        })) as bigint;

        const results = await publicClient.multicall({
          contracts: Array.from({ length: Number(totalListings) }).map((_, i) => ({
            address: MARKETPLACE_ADDRESS as `0x${string}`,
            abi: marketplaceAbi,
            functionName: "listings",
            args: [BigInt(i + 1)],
          })),
          allowFailure: true,
        });

        const activeListings: Listing[] = [];

        for (let i = 0; i < results.length; i++) {
          const res = results[i];
          if (res.status === "success" && res.result) {
            try {
              const [tokenId, seller, price, sold] = res.result as [bigint, `0x${string}`, bigint, boolean];
              if (!sold) {
                const uri = (await publicClient.readContract({
                  address: NFT_COLLECTION_ADDRESS as `0x${string}`,
                  abi: nftCollectionAbi,
                  functionName: "tokenURI",
                  args: [tokenId],
                })) as string;

                const metadata = await readTokenMetadata(uri);
                activeListings.push({
                  listingId: i + 1,
                  tokenId,
                  seller,
                  price,
                  imageUrl: metadata?.image || FALLBACK_NFT_IMAGE,
                  name: metadata?.name || `NFT #${tokenId.toString()}`,
                });
              }
            } catch (innerErr) {
              console.warn(`Failed to process listing #${i + 1}:`, innerErr);
            }
          }
        }

        setListings(activeListings);
      } catch (err) {
        console.error("Failed to load listings:", err);
      } finally {
        setLoading(false);
      }
    };

    loadListings();
  }, [publicClient, refreshKey]);

  // Apply Search, Sort & Pagination
  const filteredListings = listings
    .filter((nft) => 
      nft.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      nft.tokenId.toString().includes(searchQuery)
    )
    .sort((a, b) => {
      if (sortBy === "price-low") return Number(a.price - b.price);
      if (sortBy === "price-high") return Number(b.price - a.price);
      return b.listingId - a.listingId;
    });

  const totalPages = Math.ceil(filteredListings.length / itemsPerPage);
  const currentItems = showAll 
    ? filteredListings 
    : filteredListings.slice(
      (currentPage - 1) * itemsPerPage,
      currentPage * itemsPerPage
    );

  useEffect(() => {
    setCurrentPage(1); // Reset to page 1 when search/sort changes
  }, [searchQuery, sortBy]);

  const handleBuy = async (listingId: number, price: bigint) => {
    if (!isAuthenticated) {
      toast.error("Please sign in to purchase NFTs");
      return;
    }

    try {
      setBuyingId(listingId);
      setStatus("Confirming in Wallet...");

      const hash = await writeContractAsync({
        address: MARKETPLACE_ADDRESS as `0x${string}`,
        abi: marketplaceAbi,
        functionName: "buyNFT",
        args: [BigInt(listingId)],
        value: price,
        maxPriorityFeePerGas: parseGwei("30"),
        maxFeePerGas: parseGwei("60"),
      });

      setStatus("Processing Transaction...");
      await publicClient?.waitForTransactionReceipt({ hash });

      toast.success("NFT Purchased Successfully!");
      setRefreshKey(prev => prev + 1);
    } catch (error: any) {
      console.error(error);
      toast.error(error.message || "Purchase failed");
    } finally {
      setBuyingId(null);
      setStatus("");
    }
  };

  if (!isClient) return null;

  return (
    <section id="marketplace" className="section">
      <div className="container">
        <div style={{ textAlign: "center", marginBottom: "40px" }}>
          <span className="section-label">LIVE AUCTIONS</span>
          <h2 className="section-title">Explore <span style={{ color: "var(--accent)" }}>Marketplace</span></h2>
          <p className="section-subtitle" style={{ margin: "0 auto" }}>Discover unique digital assets minted by creators across the network.</p>
        </div>

        {/* Search & Filter Bar */}
        <div style={{ 
          marginBottom: "16px", 
          display: "flex", 
          flexWrap: "wrap", 
          gap: "16px", 
          alignItems: "center",
          justifyContent: "space-between",
          background: "rgba(20, 20, 20, 0.5)",
          padding: "clamp(12px, 3vw, 20px)",
          border: "1px solid var(--card-border)",
          backdropFilter: "blur(10px)"
        }}>
          <div style={{ flex: 1, minWidth: "260px", position: "relative" }}>
            <Search 
              size={18} 
              style={{ position: "absolute", left: "16px", top: "50%", transform: "translateY(-50%)", color: "var(--text-muted)" }} 
            />
            <input 
              type="text" 
              placeholder="Search assets..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              style={{ 
                width: "100%", 
                padding: "14px 14px 14px 48px", 
                background: "#0d0d0d", 
                border: "1px solid var(--card-border)", 
                color: "#fff",
                outline: "none",
                fontSize: "0.9rem",
                fontFamily: "'Inter', sans-serif"
              }}
            />
          </div>

          <div style={{ display: "flex", gap: "12px", alignItems: "center" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "8px", color: "var(--text-muted)", fontSize: "0.85rem", fontWeight: 600 }}>
              <ArrowUpDown size={16} /> SORT BY
            </div>
            <select 
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              style={{ 
                background: "#0d0d0d", 
                border: "1px solid var(--card-border)", 
                color: "#fff", 
                padding: "12px 16px",
                outline: "none",
                cursor: "pointer",
                fontSize: "0.85rem",
                fontWeight: 700,
                textTransform: "uppercase"
              }}
            >
              <option value="newest">Latest Listings</option>
              <option value="price-low">Price: Low to High</option>
              <option value="price-high">Price: High to Low</option>
            </select>
          </div>
        </div>

        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "32px", padding: "0 4px" }}>
          <p style={{ fontSize: "0.8rem", color: "var(--text-muted)", fontWeight: 600, letterSpacing: "0.05em" }}>
            SHOWING <span style={{ color: "var(--accent)" }}>{filteredListings.length}</span> {filteredListings.length === 1 ? "RESULT" : "RESULTS"}
            {totalPages > 1 && ` • PAGE ${currentPage} OF ${totalPages}`}
          </p>
          {(searchQuery || sortBy !== "newest") && (
            <button 
              onClick={() => { setSearchQuery(""); setSortBy("newest"); }}
              style={{ background: "transparent", border: "none", color: "var(--accent)", fontSize: "0.75rem", fontWeight: 800, cursor: "pointer", textDecoration: "underline" }}
            >
              RESET FILTERS
            </button>
          )}
        </div>

        {loading ? (
          <div className="nft-grid">
            {[1, 2, 3, 4].map((i) => (
              <NFTCardSkeleton key={i} />
            ))}
          </div>
        ) : currentItems.length > 0 ? (
          <>
            <div className="nft-grid">
              {currentItems.map((nft) => (
                <NFTCard
                  key={nft.listingId}
                  name={nft.name}
                  imageUrl={nft.imageUrl}
                  tokenId={nft.tokenId}
                  price={nft.price}
                  badge={address?.toLowerCase() === nft.seller.toLowerCase() ? "YOURS" : "AVAILABLE"}
                  onClick={() => handleNftClick({
                    name: nft.name,
                    imageUrl: nft.imageUrl,
                    price: nft.price,
                    tokenId: nft.tokenId,
                    seller: nft.seller,
                    id: nft.listingId
                  })}
                  actionButton={
                    <div style={{ position: "relative" }}>
                      <button
                        className="btn-primary"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleBuy(nft.listingId, nft.price);
                        }}
                        disabled={buyingId === nft.listingId || !address || (address?.toLowerCase() === nft.seller.toLowerCase())}
                        style={{ width: "100%", justifyContent: "center" }}
                      >
                        {buyingId === nft.listingId ? (
                          <Loader2 className="animate-spin" size={16} />
                        ) : address?.toLowerCase() === nft.seller.toLowerCase() ? (
                          "IN WALLET"
                        ) : (
                          <>
                            <ShoppingCart size={18} /> BUY NFT
                          </>
                        )}
                      </button>
                    </div>
                  }
                />
              ))}
            </div>

            {/* Pagination or View All Controls */}
            {!showAll && totalPages > 1 && (
              <div style={{ marginTop: "60px", display: "flex", flexDirection: "column", alignItems: "center", gap: "24px" }}>
                <div style={{ display: "flex", justifyContent: "center", gap: "10px" }}>
                  <button 
                    onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                    disabled={currentPage === 1}
                    className="btn-primary"
                    style={{ background: "transparent", border: "1px solid var(--card-border)", opacity: currentPage === 1 ? 0.5 : 1 }}
                  >
                    PREVIOUS
                  </button>
                  <div style={{ display: "flex", gap: "8px", alignItems: "center", margin: "0 15px" }}>
                    {Array.from({ length: totalPages }).map((_, i) => (
                      <button 
                          key={i} 
                          onClick={() => setCurrentPage(i + 1)}
                          style={{ 
                            width: "40px", 
                            height: "40px", 
                            background: currentPage === i + 1 ? "var(--accent)" : "rgba(255,255,255,0.05)",
                            border: "none",
                            color: currentPage === i + 1 ? "#000" : "#fff",
                            fontWeight: 800,
                            cursor: "pointer",
                            fontSize: "0.8rem"
                          }}
                        >
                        {i + 1}
                      </button>
                    ))}
                  </div>
                  <button 
                    onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                    disabled={currentPage === totalPages}
                    className="btn-primary"
                    style={{ background: "transparent", border: "1px solid var(--card-border)", opacity: currentPage === totalPages ? 0.5 : 1 }}
                  >
                    NEXT
                  </button>
                </div>

                <button 
                  onClick={() => setShowAll(true)}
                  className="btn-primary"
                  style={{ background: "rgba(255,255,255,0.05)", border: "1px solid var(--card-border)", color: "#fff" }}
                >
                  VIEW ALL LISTED NFTS
                </button>
              </div>
            )}

            {showAll && filteredListings.length > itemsPerPage && (
              <div style={{ marginTop: "60px", display: "flex", justifyContent: "center" }}>
                <button 
                  onClick={() => setShowAll(false)}
                  className="btn-primary"
                  style={{ background: "transparent", border: "1px solid var(--card-border)", color: "var(--accent)" }}
                >
                  SHOW LESS
                </button>
              </div>
            )}
          </>
        ) : (
          <div className="glass-card" style={{ padding: "100px", textAlign: "center" }}>
            <p style={{ color: "var(--text-muted)", fontSize: "1.1rem" }}>
              {searchQuery ? `NO RESULTS FOR "${searchQuery.toUpperCase()}"` : "NO LISTINGS AVAILABLE"}
            </p>
          </div>
        )}

        <NFTDetailsModal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          nft={selectedNft}
          actionButton={
            selectedNft && address?.toLowerCase() !== selectedNft.seller.toLowerCase() && (
              <button
                className="btn-primary"
                style={{ flex: 1, justifyContent: "center" }}
                onClick={(e) => {
                  e.stopPropagation();
                  handleBuy(selectedNft.id, selectedNft.price);
                  setIsModalOpen(false);
                }}
              >
                <ShoppingCart size={18} /> Buy Now
              </button>
            )
          }
        />
      </div>
    </section>
  );
}
