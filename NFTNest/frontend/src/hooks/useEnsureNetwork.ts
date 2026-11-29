import { useAccount, useChainId, useSwitchChain } from "wagmi";
import { POLYGON_AMOY } from "@/constants/network";

export function useEnsureNetwork() {
  const { isConnected } = useAccount();
  const chainId = useChainId();
  const { switchChainAsync } = useSwitchChain();

  const isCorrectNetwork = chainId === POLYGON_AMOY.id;

  const switchToAmoy = async () => {
    if (!isConnected) return;

    try {
      await switchChainAsync({
        chainId: POLYGON_AMOY.id,
      });
    } catch (error) {
      console.error("Network switch failed:", error);
    }
  };

  return {
    isCorrectNetwork,
    switchToAmoy,
    currentChainId: chainId,
  };
}
