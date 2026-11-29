"use client";

import React, { useState } from 'react';
import { ArrowUpRight, ArrowDownRight } from 'lucide-react';

interface Collection {
  id: number;
  name: string;
  image: string;
  floorPrice: number;
  volume: number;
  floorChange: number;
  chart: number[];
}

const MOCK_COLLECTIONS: Collection[] = [
  { id: 1, name: "Collector Crypt", image: "https://api.dicebear.com/7.x/identicon/svg?seed=crypt", floorPrice: 0.02, volume: 312.12, floorChange: 12.5, chart: [10, 15, 8, 12, 20, 18, 25] },
  { id: 2, name: "DeGods", image: "https://api.dicebear.com/7.x/identicon/svg?seed=degods", floorPrice: 5.30, volume: 211.14, floorChange: 5.2, chart: [5, 10, 15, 12, 18, 22, 30] },
  { id: 3, name: "SMB Gen2", image: "https://api.dicebear.com/7.x/identicon/svg?seed=smb", floorPrice: 14.34, volume: 196.77, floorChange: -1.3, chart: [30, 25, 28, 20, 15, 12, 10] },
  { id: 4, name: "Mad Lads", image: "https://api.dicebear.com/7.x/identicon/svg?seed=mad", floorPrice: 7.91, volume: 171.49, floorChange: 0.5, chart: [12, 14, 13, 15, 14, 16, 15] },
  { id: 5, name: "Cyber Frogs", image: "https://api.dicebear.com/7.x/identicon/svg?seed=frogs", floorPrice: 1.25, volume: 89.45, floorChange: 45.2, chart: [5, 5, 10, 20, 15, 30, 45] },
  { id: 6, name: "Neo Tokyo", image: "https://api.dicebear.com/7.x/identicon/svg?seed=tokyo", floorPrice: 8.42, volume: 154.20, floorChange: -8.4, chart: [40, 35, 38, 30, 25, 20, 18] }
];

export default function TrendingCollections() {
  const [filter, setFilter] = useState<'trending' | 'top'>('trending');

  const renderSparkline = (data: number[], color: string) => {
    const min = Math.min(...data);
    const max = Math.max(...data);
    const range = max - min || 1;
    const points = data.map((val, i) => `${(i / (data.length - 1)) * 100},${25 - ((val - min) / range) * 25}`).join(" ");
    return (
      <svg width="100" height="25" style={{ overflow: 'visible' }}>
        <polyline 
          fill="none" 
          stroke={color} 
          strokeWidth="1.5" 
          strokeLinecap="round" 
          strokeLinejoin="round" 
          points={points} 
        />
      </svg>
    );
  };

  return (
    <section className="section" style={{ background: 'var(--background)' }}>
      <div className="container">
        <div style={{ 
          display: 'flex', 
          justifyContent: 'space-between', 
          alignItems: 'center', 
          marginBottom: '32px',
          paddingBottom: '16px'
        }}>
          <div style={{ display: 'flex', gap: '24px' }}>
            <button 
              onClick={() => setFilter('trending')}
              style={{ 
                background: 'none', 
                border: 'none', 
                color: filter === 'trending' ? 'var(--foreground)' : 'var(--text-muted)', 
                fontSize: '1.2rem', 
                fontWeight: 800, 
                cursor: 'pointer',
                fontFamily: 'Space Grotesk, sans-serif',
                padding: '0 0 8px 0',
                borderBottom: filter === 'trending' ? '2px solid var(--accent)' : 'none',
                transition: 'var(--transition)'
              }}
            >
              TRENDING
            </button>
            <button 
              onClick={() => setFilter('top')}
              style={{ 
                background: 'none', 
                border: 'none', 
                color: filter === 'top' ? 'var(--foreground)' : 'var(--text-muted)', 
                fontSize: '1.2rem', 
                fontWeight: 800, 
                cursor: 'pointer',
                fontFamily: 'Space Grotesk, sans-serif',
                padding: '0 0 8px 0',
                borderBottom: filter === 'top' ? '2px solid var(--accent)' : 'none',
                transition: 'var(--transition)'
              }}
            >
              TOP
            </button>
          </div>
          <button style={{ background: 'none', border: 'none', color: 'var(--accent)', fontSize: '0.8rem', fontWeight: 700, cursor: 'pointer' }}>
            VIEW ALL
          </button>
        </div>

        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid var(--card-border)' }}>
                <th style={{ padding: '12px 16px', color: 'var(--text-muted)', fontSize: '0.7rem', fontWeight: 600, textTransform: 'uppercase' }}>Collection</th>
                <th style={{ padding: '12px 16px', color: 'var(--text-muted)', fontSize: '0.7rem', fontWeight: 600, textTransform: 'uppercase' }}>Floor Price</th>
                <th style={{ padding: '12px 16px', color: 'var(--text-muted)', fontSize: '0.7rem', fontWeight: 600, textTransform: 'uppercase' }}>Volume</th>
                <th style={{ padding: '12px 16px', color: 'var(--text-muted)', fontSize: '0.7rem', fontWeight: 600, textTransform: 'uppercase' }}>Change</th>
                <th style={{ padding: '12px 16px', color: 'var(--text-muted)', fontSize: '0.7rem', fontWeight: 600, textTransform: 'uppercase', textAlign: 'right' }}>7D Chart</th>
              </tr>
            </thead>
            <tbody>
              {MOCK_COLLECTIONS.map((c, i) => (
                <tr 
                  key={c.id} 
                  style={{ 
                    borderBottom: '1px solid var(--card-border)',
                    transition: 'var(--transition)'
                  }}
                  className="table-row-hover"
                  onMouseEnter={(e) => e.currentTarget.style.background = 'rgba(255,255,255,0.02)'}
                  onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
                >
                  <td style={{ padding: '12px 16px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                      <span style={{ color: 'var(--text-muted)', fontSize: '0.8rem', width: '16px' }}>{i + 1}</span>
                      <img src={c.image} alt="" style={{ width: '36px', height: '36px', borderRadius: '4px', border: '1px solid var(--card-border)' }} />
                      <span style={{ fontWeight: 700, fontSize: '0.9rem' }}>{c.name}</span>
                    </div>
                  </td>
                  <td style={{ padding: '12px 16px' }}>
                    <span style={{ fontWeight: 700 }}>{c.floorPrice} POL</span>
                  </td>
                  <td style={{ padding: '12px 16px' }}>
                    <span style={{ fontWeight: 700 }}>{c.volume.toFixed(2)} POL</span>
                  </td>
                  <td style={{ padding: '12px 16px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '4px', color: c.floorChange >= 0 ? 'var(--success)' : 'var(--error)', fontWeight: 700, fontSize: '0.85rem' }}>
                      {c.floorChange >= 0 ? <ArrowUpRight size={14} /> : <ArrowDownRight size={14} />}
                      {Math.abs(c.floorChange)}%
                    </div>
                  </td>
                  <td style={{ padding: '12px 16px', textAlign: 'right' }}>
                    <div style={{ display: 'inline-block' }}>
                      {renderSparkline(c.chart, c.floorChange >= 0 ? 'var(--success)' : 'var(--error)')}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}


