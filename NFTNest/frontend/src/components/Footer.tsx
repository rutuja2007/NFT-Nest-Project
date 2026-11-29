import { Github, Twitter, ExternalLink } from "lucide-react";

export default function Footer() {
  return (
    <footer style={{
      padding: "80px 24px 40px",
      background: "#000",
      borderTop: "1px solid var(--card-border)",
      marginTop: "100px"
    }}>
      <div className="container" style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: "48px"
      }}>
        {/* Brand */}
        <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
          <img
            src="/logo.png"
            alt="NFTNest Logo"
            style={{
              height: "180px",
              width: "auto",
              objectFit: "contain"
            }}
          />
        </div>

        <p style={{
          fontSize: "0.9rem",
          color: "var(--text-muted)",
          textAlign: "center",
          maxWidth: "500px",
          lineHeight: 1.8,
          fontWeight: 500
        }}>
          Industrial-grade NFT protocol for professional digital asset distribution.
          Built for high-performance trading on the Polygon blockchain.
        </p>

        {/* Links */}
        <div style={{ display: "flex", gap: "24px", flexWrap: "wrap", justifyContent: "center" }}>
          {["Privacy", "Terms", "Docs", "Support"].map((item) => (
            <a key={item} href="#" style={{
              fontSize: "0.75rem",
              color: "var(--text-muted)",
              textTransform: "uppercase",
              fontWeight: 700,
              letterSpacing: "0.1em",
              textDecoration: "none"
            }}>
              {item}
            </a>
          ))}
        </div>

        {/* Social */}
        <div style={{ display: "flex", gap: "16px" }}>
          {[<Github key="gh" />, <Twitter key="tw" />, <ExternalLink key="ex" />].map((icon, i) => (
            <a key={i} href="#" style={{
              width: "48px",
              height: "48px",
              background: "rgba(255,255,255,0.02)",
              border: "1px solid var(--card-border)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: "var(--text-muted)",
              transition: "all 0.2s"
            }}
              onMouseEnter={(e) => {
                e.currentTarget.style.borderColor = "var(--accent)";
                e.currentTarget.style.color = "var(--accent)";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.borderColor = "var(--card-border)";
                e.currentTarget.style.color = "var(--text-muted)";
              }}>
              {icon}
            </a>
          ))}
        </div>

        {/* Bottom */}
        <div style={{
          width: "100%",
          paddingTop: "40px",
          borderTop: "1px solid rgba(255,255,255,0.03)",
          textAlign: "center"
        }}>
          <p style={{
            fontSize: "0.7rem",
            color: "var(--text-muted)",
            letterSpacing: "0.05em",
            fontWeight: 600
          }}>
            © 2026 NFTNEST PROTOCOL // POWERED BY POLYGON NETWORK
          </p>
        </div>
      </div>
    </footer>
  );
}
