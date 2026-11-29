import { createConfig, fallback, http } from "wagmi";
import { polygonAmoy } from "wagmi/chains";
import { injected } from "wagmi/connectors";

const amoyUrl = process.env.NEXT_PUBLIC_POLYGON_AMOY_RPC;
const polygonPublicRpc = "https://rpc-amoy.polygon.technology";

export const wagmiConfig = createConfig({
  chains: [polygonAmoy],
  connectors: [
    injected(),
  ],
  transports: {
    [polygonAmoy.id]: fallback([
      http(amoyUrl, { timeout: 60_000, batch: true }),
      http("https://rpc-amoy.polygon.technology", { timeout: 45_000 }),
      http("https://polygon-amoy-bor-rpc.publicnode.com", { timeout: 45_000 }),
      http("https://polygon-amoy.drpc.org", { timeout: 45_000 }),
    ], { rank: false }),
  },
});