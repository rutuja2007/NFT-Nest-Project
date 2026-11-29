"use client";

import { useEffect, useState } from "react";
import { usePublicClient } from "wagmi";
import { formatEther, parseAbiItem, Address } from "viem";
import { MARKETPLACE_ADDRESS, NFT_COLLECTION_ADDRESS } from "@/constants/contracts";
import { Activity, ArrowRight, ExternalLink, PlusCircle, ShoppingCart, User } from "lucide-react";

type ActivityItem = {
  type: "MINT" | "LIST" | "SALE" | "TRANSFER";
  from: string;
  to?: string;
  tokenId: string;
  price?: string;
  timestamp: number;
  txHash: string;
};

export default function RecentActivity() {
  const publicClient = usePublicClient();
  const [activities, setActivities] = useState<ActivityItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 6;

  useEffect(() => {
    const fetchActivity = async () => {
      if (!publicClient) return;
      try {
        const latestBlock = await publicClient.getBlockNumber();
        const fromBlock = latestBlock - 1000n; // Reduced range to 1000 blocks for stability

        const fetchLogs = async (params: any, label: string) => {
          try {
            return await publicClient.getLogs(params);
          } catch (e) {
            console.warn(`Failed to fetch ${label}:`, e);
            return [];
          }
        };

        const [mintLogs, listLogs, saleLogs] = await Promise.all([
          fetchLogs({
            address: NFT_COLLECTION_ADDRESS as Address,
            event: parseAbiItem("event Transfer(address indexed from, address indexed to, uint256 indexed tokenId)"),
            args: { from: "0x0000000000000000000000000000000000000000" },
            fromBlock,
          }, "Mint Logs"),
          fetchLogs({
            address: MARKETPLACE_ADDRESS as Address,
            event: parseAbiItem("event NFTListed(uint256 indexed listingId, uint256 tokenId, address seller, uint256 price)"),
            fromBlock,
          }, "List Logs"),
          fetchLogs({
            address: MARKETPLACE_ADDRESS as Address,
            event: parseAbiItem("event NFTSold(uint256 indexed listingId, address buyer, uint256 price)"),
            fromBlock,
          }, "Sale Logs"),
        ]);

        const merged: ActivityItem[] = [
          ...(mintLogs as any[]).map(log => ({
            type: "MINT" as const,
            from: log.args.to as string,
            tokenId: log.args.tokenId?.toString() || "0",
            timestamp: Number(log.blockNumber || 0n),
            txHash: log.transactionHash,
          })),
          ...(listLogs as any[]).map(log => ({
            type: "LIST" as const,
            from: log.args.seller as string,
            tokenId: log.args.tokenId?.toString() || "0",
            price: formatEther(log.args.price || 0n),
            timestamp: Number(log.blockNumber || 0n),
            txHash: log.transactionHash,
          })),
          ...(saleLogs as any[]).map(log => ({
            type: "SALE" as const,
            from: log.args.buyer as string,
            tokenId: "Listed Item #" + log.args.listingId?.toString(),
            price: formatEther(log.args.price || 0n),
            timestamp: Number(log.blockNumber || 0n),
            txHash: log.transactionHash,
          })),
        ].sort((a, b) => b.timestamp - a.timestamp);

        setActivities(merged);
      } catch (err) {
        console.error("Failed to fetch activity:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchActivity();
    const interval = setInterval(fetchActivity, 120000); // Refresh every 2m
    return () => clearInterval(interval);
  }, [publicClient]);

  const shortenAddress = (addr: string) => `${addr.slice(0, 6)}...${addr.slice(-4)}`;

  // Pagination Logic
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentItems = activities.slice(indexOfFirstItem, indexOfLastItem);
  const totalPages = Math.ceil(activities.length / itemsPerPage);

  const nextPage = () => setCurrentPage((p) => Math.min(p + 1, totalPages));
  const prevPage = () => setCurrentPage((p) => Math.max(p - 1, 1));

  return (
    <div className="glass-card" style={{ padding: "0", overflow: "hidden" }}>
      <div style={{ padding: "16px 20px", borderBottom: "1px solid var(--card-border)", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
          <Activity size={18} className="text-accent" />
          <h3 style={{ margin: 0, fontSize: "1rem", fontWeight: 700, letterSpacing: "-0.02em" }}>PLATFORM <span className="text-accent">ACTIVITY</span></h3>
        </div>
        {activities.length > itemsPerPage && (
          <div style={{ display: "flex", gap: "6px" }}>
            <button 
              onClick={prevPage} 
              disabled={currentPage === 1}
              style={{ padding: "4px 8px", background: "rgba(255,255,255,0.05)", border: "1px solid var(--card-border)", color: "#fff", fontSize: "0.65rem", cursor: currentPage === 1 ? "not-allowed" : "pointer", fontWeight: 700 }}
            >
              PREV
            </button>
            <button 
              onClick={nextPage} 
              disabled={currentPage === totalPages}
              style={{ padding: "4px 8px", background: "rgba(255,255,255,0.05)", border: "1px solid var(--card-border)", color: "#fff", fontSize: "0.65rem", cursor: currentPage === totalPages ? "not-allowed" : "pointer", fontWeight: 700 }}
            >
              NEXT
            </button>
          </div>
        )}
      </div>
      
      <div style={{ minHeight: "280px" }}>
        {loading ? (
          <div style={{ padding: "80px 20px", textAlign: "center", color: "var(--text-muted)" }}>
            <Activity className="animate-pulse" style={{ margin: "0 auto 12px" }} />
            <p style={{ fontSize: "0.8rem" }}>Polling blockchain events...</p>
          </div>
        ) : currentItems.length > 0 ? (
          currentItems.map((item, i) => (
            <div 
              key={item.txHash + i} 
              style={{ 
                padding: "12px 20px", 
                borderBottom: i === currentItems.length - 1 ? "none" : "1px solid var(--card-border)",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                background: "rgba(255,255,255,0.01)"
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
                <div style={{ 
                  width: "40px", 
                  height: "40px", 
                  borderRadius: "50%", 
                  background: item.type === "SALE" ? "rgba(34, 197, 94, 0.1)" : item.type === "LIST" ? "rgba(59, 130, 246, 0.1)" : "rgba(168, 85, 247, 0.1)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  color: item.type === "SALE" ? "#22c55e" : item.type === "LIST" ? "#3b82f6" : "#a855f7"
                }}>
                  {item.type === "SALE" ? <ShoppingCart size={18} /> : item.type === "LIST" ? <PlusCircle size={18} /> : <Activity size={18} />}
                </div>
                <div>
                  <div style={{ fontSize: "0.9rem", fontWeight: 700, color: "#fff" }}>
                    {item.type === "MINT" ? "New Mint" : item.type === "LIST" ? "NFT Listed" : "Item Purchased"}
                  </div>
                  <div style={{ fontSize: "0.75rem", color: "var(--text-muted)", display: "flex", alignItems: "center", gap: "4px", marginTop: "2px" }}>
                    <User size={12} /> {shortenAddress(item.from)}
                    <ArrowRight size={10} /> 
                    <span style={{ color: "var(--text-muted)" }}>Token #{item.tokenId.length > 10 ? item.tokenId.slice(0, 4) + '...' : item.tokenId}</span>
                  </div>
                </div>
              </div>
              
              <div style={{ textAlign: "right" }}>
                {item.price && (
                  <div style={{ fontSize: "0.9rem", fontWeight: 800, color: "var(--accent)" }}>
                    {item.price} POL
                  </div>
                )}
                <a 
                  href={`https://amoy.polygonscan.com/tx/${item.txHash}`} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  style={{ fontSize: "0.7rem", color: "var(--text-muted)", textDecoration: "none", display: "flex", alignItems: "center", justifyContent: "flex-end", gap: "2px", marginTop: "4px" }}
                >
                  View <ExternalLink size={10} />
                </a>
              </div>
            </div>
          ))
        ) : (
          <div style={{ padding: "100px 20px", textAlign: "center", color: "var(--text-muted)" }}>
            <p style={{ fontSize: "0.9rem" }}>No activity found.</p>
          </div>
        )}
      </div>

      {!loading && activities.length > itemsPerPage && (
        <div style={{ padding: "12px 24px", background: "rgba(0,0,0,0.2)", borderTop: "1px solid var(--card-border)", display: "flex", justifyContent: "center", fontSize: "0.7rem", color: "var(--text-muted)", fontWeight: 700 }}>
          PAGE {currentPage} OF {totalPages}
        </div>
      )}
    </div>
  );
}
