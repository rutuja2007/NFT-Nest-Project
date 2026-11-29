"use client";

import { useEffect, useState } from "react";
import { useAccount, usePublicClient, useWriteContract } from "wagmi";
import { formatEther, parseAbiItem, parseEther, parseGwei } from "viem";
import { MARKETPLACE_ADDRESS, NFT_COLLECTION_ADDRESS } from "@/constants/contracts";
import MarketplaceABI from "@/abi/Marketplace.json";
import NFTCollectionABI from "@/abi/NftCollection.json";
import { FALLBACK_NFT_IMAGE, readTokenMetadata } from "@/lib/nft";
import { getOwnedNftsFromAlchemy } from "@/lib/alchemy";
import { ListPlus, Loader2, Store, Wallet, X, Search, Trash2 } from "lucide-react";
import toast from "react-hot-toast";
import { useAuth } from "@/context/AuthContext";
import NFTDetailsModal from "./NFTDetailsModal";
import NFTCard from "./NFTCard";
import NFTCardSkeleton from "./NFTCardSkeleton";

const marketplaceAbi = (MarketplaceABI as any).abi || MarketplaceABI;
const nftCollectionAbi = (NFTCollectionABI as any).abi || NFTCollectionABI;

type OwnedNft = {
  tokenId: bigint;
  imageUrl: string;
  name: string;
};

type ActiveListing = {
  listingId: number;
  tokenId: bigint;
  price: bigint;
  imageUrl: string;
  name: string;
};

const transferEvent = parseAbiItem(
  "event Transfer(address indexed from, address indexed to, uint256 indexed tokenId)"
);
const LOG_QUERY_RANGE = 2000n;
const FALLBACK_LOOKBACK_BLOCKS = 5000n;

export default function MyNFTs() {
  const { address } = useAccount();
  const { isAuthenticated, login } = useAuth();
  const [isClient, setIsClient] = useState(false);
  const [selectedNft, setSelectedNft] = useState<any>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  useEffect(() => {
    setIsClient(true);
  }, []);

  const handleNftClick = (nft: any) => {
    setSelectedNft(nft);
    setIsModalOpen(true);
  };

  const publicClient = usePublicClient();
  const [ownedNfts, setOwnedNfts] = useState<OwnedNft[]>([]);
  const [activeListings, setActiveListings] = useState<ActiveListing[]>([]);
  const [loadingTokens, setLoadingTokens] = useState(false);
  const [refreshCounter, setRefreshCounter] = useState(0);

  const [selectedToken, setSelectedToken] = useState<bigint | null>(null);
  const [listPrice, setListPrice] = useState("");

  const { writeContractAsync } = useWriteContract();

  // Search Logic
  const [searchQuery, setSearchQuery] = useState("");

  const filteredOwned = ownedNfts.filter(nft => 
    nft.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
    nft.tokenId.toString().includes(searchQuery)
  );

  const filteredListings = activeListings.filter(nft => 
    nft.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
    nft.tokenId.toString().includes(searchQuery)
  );

  useEffect(() => {
    const loadPortfolio = async () => {
      if (!address || !publicClient) return;
      setLoadingTokens(true);

      try {
        const ownerAddress = address as `0x${string}`;
        const rpcUrl = process.env.NEXT_PUBLIC_POLYGON_AMOY_RPC;
        const [alchemyOwned, totalListingsRaw] = await Promise.all([
          getOwnedNftsFromAlchemy(rpcUrl, ownerAddress, NFT_COLLECTION_ADDRESS),
          publicClient.readContract({
            address: MARKETPLACE_ADDRESS as `0x${string}`,
            abi: marketplaceAbi,
            functionName: "listingCount",
          }) as Promise<bigint>,
        ]);

        const tokenSet = new Set<bigint>((alchemyOwned || []).map((item) => item.tokenId));

        const listingCount = Number(totalListingsRaw);
        const listingResults = listingCount
          ? await Promise.allSettled(
            Array.from({ length: listingCount }, (_, index) =>
              publicClient.readContract({
                address: MARKETPLACE_ADDRESS as `0x${string}`,
                abi: marketplaceAbi,
                functionName: "listings",
                args: [BigInt(index + 1)],
              })
            )
          )
          : [];

        const myListings: ActiveListing[] = [];

        for (let i = 0; i < listingResults.length; i++) {
          const res = listingResults[i];
          if (res.status === "fulfilled" && res.value) {
            try {
              const [tokenId, seller, price, sold] = res.value as [bigint, string, bigint, boolean];
              if (!sold && seller.toLowerCase() === ownerAddress.toLowerCase()) {
                const uri = (await publicClient.readContract({
                  address: NFT_COLLECTION_ADDRESS as `0x${string}`,
                  abi: nftCollectionAbi,
                  functionName: "tokenURI",
                  args: [tokenId],
                })) as string;

                const metadata = await readTokenMetadata(uri);
                myListings.push({
                  listingId: i + 1,
                  tokenId,
                  price,
                  imageUrl: metadata?.image || FALLBACK_NFT_IMAGE,
                  name: metadata?.name || `NFT #${tokenId.toString()}`,
                });
              }
            } catch (innerErr) {
              console.warn(`Failed to load listing details for #${i + 1}:`, innerErr);
            }
          }
        }

        if (alchemyOwned === null) {
          const latestBlock = await publicClient.getBlockNumber();
          const startBlock = latestBlock > FALLBACK_LOOKBACK_BLOCKS ? latestBlock - FALLBACK_LOOKBACK_BLOCKS : 0n;

          const incomingLogs: any[] = [];
          const outgoingLogs: any[] = [];

          let cursor = startBlock;
          while (cursor <= latestBlock) {
            const toBlock = cursor + LOG_QUERY_RANGE - 1n > latestBlock ? latestBlock : cursor + LOG_QUERY_RANGE - 1n;
            const [incomingPart, outgoingPart] = await Promise.all([
              publicClient.getLogs({
                address: NFT_COLLECTION_ADDRESS as `0x${string}`,
                event: transferEvent,
                args: { to: ownerAddress },
                fromBlock: cursor,
                toBlock,
              }),
              publicClient.getLogs({
                address: NFT_COLLECTION_ADDRESS as `0x${string}`,
                event: transferEvent,
                args: { from: ownerAddress },
                fromBlock: cursor,
                toBlock,
              }),
            ]);
            incomingLogs.push(...incomingPart);
            outgoingLogs.push(...outgoingPart);
            cursor = toBlock + 1n;
          }

          const mergedLogs = [...incomingLogs, ...outgoingLogs].sort((a, b) =>
            Number((a.blockNumber ?? 0n) - (b.blockNumber ?? 0n))
          );

          for (const log of mergedLogs) {
            const from = log.args.from?.toLowerCase();
            const to = log.args.to?.toLowerCase();
            const tokenId = log.args.tokenId;
            if (tokenId === undefined) continue;

            if (to === ownerAddress.toLowerCase()) tokenSet.add(tokenId);
            if (from === ownerAddress.toLowerCase()) tokenSet.delete(tokenId);
          }
        }

        const owned: OwnedNft[] = (await Promise.all(
          Array.from(tokenSet).map(async (tid) => {
            try {
              const uri = (await publicClient.readContract({
                address: NFT_COLLECTION_ADDRESS as `0x${string}`,
                abi: nftCollectionAbi,
                functionName: "tokenURI",
                args: [tid],
              })) as string;

              if (!uri) return null;

              const metadata = await readTokenMetadata(uri);
              return {
                tokenId: tid,
                imageUrl: metadata?.image || FALLBACK_NFT_IMAGE,
                name: metadata?.name || `NFT #${tid.toString()}`,
              };
            } catch (innerErr) {
              console.warn(`Failed to load metadata for Token ID #${tid}:`, innerErr);
              return null;
            }
          })
        )).filter((n): n is OwnedNft => n !== null);

        setOwnedNfts(owned);
        setActiveListings(myListings);
      } catch (err) {
        console.error("Failed to load portfolio:", err);
      } finally {
        setLoadingTokens(false);
      }
    };

    if (address && publicClient) loadPortfolio();
  }, [address, publicClient, refreshCounter]);

  const handleList = async () => {
    if (selectedToken === null) return;

    if (!isAuthenticated) {
      toast.error("Please sign in to list NFTs");
      return;
    }

    if (!listPrice || parseFloat(listPrice) <= 0) {
      toast.error("Please enter a valid price greater than 0");
      return;
    }

    try {
      const toastId = toast.loading("Initializing listing...");
      
      const approveHash = await writeContractAsync({
        address: NFT_COLLECTION_ADDRESS as `0x${string}`,
        abi: nftCollectionAbi,
        functionName: "approve",
        args: [MARKETPLACE_ADDRESS as `0x${string}`, selectedToken],
        gas: 100_000n,
        maxPriorityFeePerGas: parseGwei("35"),
        maxFeePerGas: parseGwei("70"),
      });
      
      await publicClient?.waitForTransactionReceipt({ hash: approveHash });
      toast.loading("Submitting listing to marketplace...", { id: toastId });

      const listHash = await writeContractAsync({
        address: MARKETPLACE_ADDRESS as `0x${string}`,
        abi: marketplaceAbi,
        functionName: "listNFT",
        args: [selectedToken, parseEther(listPrice)],
        gas: 300_000n,
        maxPriorityFeePerGas: parseGwei("35"),
        maxFeePerGas: parseGwei("70"),
      });
      
      await publicClient?.waitForTransactionReceipt({ hash: listHash });

      toast.success("NFT Listed Successfully!", { id: toastId });
      setSelectedToken(null);
      setListPrice("");
      setRefreshCounter(prev => prev + 1);
    } catch (err: any) {
      console.error("Listing Error:", err);
      toast.error(err.shortMessage || err.message || "Failed to list NFT");
    }
  };

  const handleWithdraw = async (listingId: number) => {
    try {
      const toastId = toast.loading("Removing listing...");
      const hash = await writeContractAsync({
        address: MARKETPLACE_ADDRESS as `0x${string}`,
        abi: marketplaceAbi,
        functionName: "withdrawNFT",
        args: [BigInt(listingId)],
        maxPriorityFeePerGas: parseGwei("30"),
        maxFeePerGas: parseGwei("60"),
      });
      await publicClient?.waitForTransactionReceipt({ hash });
      toast.success("Listing Removed!", { id: toastId });
      setRefreshCounter(prev => prev + 1);
    } catch (err: any) {
      toast.error(err.message || "Failed to withdraw");
    }
  };

  const handleBurn = async (tokenId: bigint) => {
    if (!window.confirm("Are you sure? This will permanently delete your NFT.")) return;
    try {
      const toastId = toast.loading("Deleting NFT...");
      const hash = await writeContractAsync({
        address: NFT_COLLECTION_ADDRESS as `0x${string}`,
        abi: nftCollectionAbi,
        functionName: "burn",
        args: [tokenId],
        gas: 100000n,
        maxPriorityFeePerGas: parseGwei("30"),
        maxFeePerGas: parseGwei("60"),
      });
      await publicClient?.waitForTransactionReceipt({ hash });
      toast.success("NFT Deleted Permanently!", { id: toastId });
      setRefreshCounter(prev => prev + 1);
    } catch (err: any) {
      toast.error("Deletion failed. Check console for details.");
    }
  };

  if (!isClient) return null;

  return (
    <section id="my-nfts" className="section">
      <div className="container">
        <div style={{ textAlign: "center", marginBottom: "40px" }}>
          <span className="section-label">COLLECTION</span>
          <h2 className="section-title">Your <span style={{ color: "var(--accent)" }}>Collection</span></h2>
          <p className="section-subtitle" style={{ margin: "0 auto" }}>Manage your personal art gallery and active listings.</p>
        </div>

        {!address ? (
          <div className="glass-card" style={{ padding: "80px", textAlign: "center" }}>
            <p style={{ color: "var(--text-muted)", fontSize: "1.1rem" }}>Please connect your wallet to view your collection.</p>
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: "60px" }}>
            
            {/* Search Bar for Collection */}
            <div style={{ 
              maxWidth: "600px", 
              margin: "0 auto 40px", 
              width: "100%",
              position: "relative",
              padding: "0 10px"
            }}>
              <Search 
                size={18} 
                style={{ position: "absolute", left: "26px", top: "50%", transform: "translateY(-50%)", color: "var(--text-muted)" }} 
              />
              <input 
                type="text" 
                placeholder="Search collection..." 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                style={{ 
                  width: "100%", 
                  padding: "14px 14px 14px 48px", 
                  background: "rgba(20, 20, 20, 0.5)", 
                  border: "1px solid var(--card-border)", 
                  color: "#fff",
                  outline: "none",
                  fontSize: "0.9rem",
                  borderRadius: "0"
                }}
              />
            </div>

            {loadingTokens ? (
              <div className="nft-grid">
                {[1, 2, 3, 4].map((i) => (
                  <NFTCardSkeleton key={i} />
                ))}
              </div>
            ) : (
              <>
                {/* Owned Section */}
                {(filteredOwned.length > 0 || !searchQuery) && (
                  <div>
                    <div style={{ textAlign: "center", marginBottom: "40px" }}>
                      <span className="section-label" style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: "8px" }}>
                        <Wallet size={14} /> Safe
                      </span>
                      <h3 className="section-title" style={{ fontSize: "1.5rem", marginTop: "8px" }}>Collected <span style={{ color: "var(--accent)" }}>NFTs</span></h3>
                    </div>
                    {filteredOwned.length > 0 ? (
                      <div className="nft-grid">
                        {filteredOwned.map((nft) => (
                          <NFTCard
                            key={nft.tokenId.toString()}
                            name={nft.name}
                            imageUrl={nft.imageUrl}
                            tokenId={nft.tokenId}
                            badge="OWNED"
                            onClick={() => handleNftClick(nft)}
                            actionButton={
                              <button
                                className="btn-primary"
                                style={{ width: "100%", justifyContent: "center" }}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setSelectedToken(nft.tokenId);
                                }}
                              >
                                <ListPlus size={16} /> LIST FOR SALE
                              </button>
                            }
                          />
                        ))}
                      </div>
                    ) : (
                      <div className="glass-card" style={{ textAlign: "center", padding: "40px", color: "var(--text-muted)" }}>
                        No collected NFTs match your search.
                      </div>
                    )}
                  </div>
                )}

                {/* Listed Section */}
                {(filteredListings.length > 0 || !searchQuery) && (
                  <div style={{ marginTop: "60px" }}>
                    <div style={{ textAlign: "center", marginBottom: "40px" }}>
                      <span className="section-label" style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: "8px" }}>
                        <Store size={14} /> Storefront
                      </span>
                      <h3 className="section-title" style={{ fontSize: "1.5rem", marginTop: "8px" }}>For <span style={{ color: "var(--accent)" }}>Sale</span></h3>
                    </div>
                    {filteredListings.length > 0 ? (
                      <div className="nft-grid">
                        {filteredListings.map((listing) => (
                          <NFTCard
                            key={listing.listingId}
                            name={listing.name}
                            imageUrl={listing.imageUrl}
                            tokenId={listing.tokenId}
                            price={listing.price}
                            badge="LISTED"
                            onClick={() => handleNftClick(listing)}
                            actionButton={
                              <button
                                className="btn-primary"
                                style={{ width: "100%", justifyContent: "center", background: "rgba(239, 68, 68, 0.1)", border: "1px solid #ef4444", color: "#ef4444" }}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleWithdraw(listing.listingId);
                                }}
                              >
                                <X size={16} /> REMOVE LISTING
                              </button>
                            }
                          />
                        ))}
                      </div>
                    ) : (
                      <div className="glass-card" style={{ textAlign: "center", padding: "40px", color: "var(--text-muted)" }}>
                        No listed NFTs match your search.
                      </div>
                    )}
                  </div>
                )}

                {searchQuery && filteredOwned.length === 0 && filteredListings.length === 0 && (
                   <div style={{ textAlign: "center", padding: "100px 20px" }}>
                      <p style={{ fontSize: "1.2rem", color: "var(--text-muted)" }}>
                        NO RESULTS FOR "<span style={{ color: "var(--accent)" }}>{searchQuery.toUpperCase()}</span>"
                      </p>
                      <button onClick={() => setSearchQuery("")} style={{ marginTop: "20px", background: "transparent", border: "1px solid var(--accent)", color: "var(--accent)", padding: "10px 24px", cursor: "pointer", fontWeight: 700 }}>
                        CLEAR SEARCH
                      </button>
                   </div>
                )}
              </>
            )}
          </div>
        )}

        <NFTDetailsModal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          nft={selectedNft}
          actionButton={
            selectedNft && (
              ownedNfts.find(n => n.tokenId === selectedNft.tokenId) ? (
                <div style={{ display: "flex", gap: "12px", width: "100%" }}>
                  <button className="btn-primary" style={{ flex: 1, justifyContent: "center" }} onClick={() => { setIsModalOpen(false); setSelectedToken(selectedNft.tokenId); }}>
                    <ListPlus size={18} /> List NFT
                  </button>
                  <button className="btn-primary" style={{ background: "rgba(239, 68, 68, 0.1)", border: "1px solid #ef4444", color: "#ef4444", flex: 1, justifyContent: "center" }} onClick={() => { setIsModalOpen(false); handleBurn(selectedNft.tokenId); }}>
                    <Trash2 size={18} /> Delete
                  </button>
                </div>
              ) : activeListings.find(l => l.listingId === selectedNft.listingId) ? (
                <button className="btn-primary" style={{ background: "rgba(239, 68, 68, 0.1)", border: "1px solid #ef4444", color: "#ef4444", width: "100%", justifyContent: "center" }} onClick={() => { setIsModalOpen(false); handleWithdraw(selectedNft.listingId); }}>
                  Remove from Sale
                </button>
              ) : null
            )
          }
        />

        {/* List Price UI Modal Overlay */}
        {selectedToken !== null && (
          <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.85)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 3000, padding: "20px" }}>
            <div className="glass-card" style={{ width: "100%", maxWidth: "400px", padding: "clamp(20px, 5vw, 32px)" }}>
              <h3 style={{ marginBottom: "20px", textTransform: "uppercase", fontSize: "1.2rem" }}>Set Listing Price</h3>
              <p style={{ fontSize: "0.8rem", color: "var(--text-muted)", marginBottom: "16px" }}>Specify the amount in POL for this digital asset.</p>
              <input
                type="number"
                value={listPrice}
                onChange={(e) => setListPrice(e.target.value)}
                placeholder="0.00 POL"
                style={{ width: "100%", padding: "16px", background: "#0a0a0a", border: "1px solid var(--card-border)", color: "#fff", marginBottom: "20px", outline: "none", fontSize: "1rem" }}
              />
              <div style={{ display: "flex", gap: "12px", flexDirection: "column" }}>
                <button className="btn-primary" style={{ width: "100%", justifyContent: "center" }} onClick={handleList}>CONFIRM LISTING</button>
                <button className="btn-primary" style={{ width: "100%", justifyContent: "center", background: "transparent", border: "1px solid var(--card-border)", color: "#fff" }} onClick={() => setSelectedToken(null)}>CANCEL</button>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
