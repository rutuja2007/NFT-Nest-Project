type AlchemyOwnedNft = {
  tokenId: bigint;
  name?: string;
  imageUrl?: string;
};

function normalizeHexTokenId(tokenId: string): bigint {
  try {
    if (tokenId.startsWith("0x")) return BigInt(tokenId);

    if (/^\d+$/.test(tokenId)) return BigInt(tokenId);

    return BigInt(`0x${tokenId}`);
  } catch (err) {
    console.error("Failed to parse tokenId:", tokenId, err);
    return 0n;
  }
}

export function extractAlchemyApiKey(rpcUrl: string | undefined): string | null {
  if (!rpcUrl) return null;

  const match = rpcUrl.match(/\/v2\/([^/?]+)/);
  return match?.[1] || null;
}

export async function getOwnedNftsFromAlchemy(
  rpcUrl: string | undefined,
  owner: string,
  contractAddress: string
): Promise<AlchemyOwnedNft[] | null> {
  const key = extractAlchemyApiKey(rpcUrl);
  if (!key) return null;

  const endpoint = `https://polygon-amoy.g.alchemy.com/nft/v3/${key}/getNFTsForOwner?owner=${owner}&contractAddresses[]=${contractAddress}&withMetadata=true&pageSize=100`;

  try {
    const response = await fetch(endpoint);
    if (!response.ok) return null;

    const data = await response.json();
    const owned = (data?.ownedNfts || []) as Array<Record<string, unknown>>;

    return owned
      .map((item): AlchemyOwnedNft | null => {
        const rawTokenId =
          typeof item.tokenId === "string"
            ? item.tokenId
            : typeof (item as { id?: { tokenId?: string } }).id?.tokenId === "string"
              ? (item as { id?: { tokenId?: string } }).id!.tokenId!
              : null;

        if (!rawTokenId) return null;

        const image =
          (item.image as { cachedUrl?: string; thumbnailUrl?: string; originalUrl?: string } | undefined) ||
          undefined;

        return {
          tokenId: normalizeHexTokenId(rawTokenId),
          name: typeof item.name === "string" ? item.name : undefined,
          imageUrl: image?.cachedUrl || image?.thumbnailUrl || image?.originalUrl,
        };
      })
      .filter((item): item is AlchemyOwnedNft => item !== null);
  } catch {
    return null;
  }
}
