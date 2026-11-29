export const FALLBACK_NFT_IMAGE =
    "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='600' height='600' viewBox='0 0 600 600'%3E%3Cdefs%3E%3ClinearGradient id='g' x1='0' y1='0' x2='1' y2='1'%3E%3Cstop offset='0%25' stop-color='%230f172a'/%3E%3Cstop offset='100%25' stop-color='%231e293b'/%3E%3C/linearGradient%3E%3C/defs%3E%3Crect width='600' height='600' fill='url(%23g)'/%3E%3Ccircle cx='300' cy='250' r='96' fill='%233b82f6' fill-opacity='0.25'/%3E%3Ctext x='300' y='360' text-anchor='middle' fill='%23cbd5e1' font-family='Arial, sans-serif' font-size='36'%3ENFT Preview%3C/text%3E%3C/svg%3E";

export type TokenMetadata = {
    name?: string;
    description?: string;
    image?: string;
};

export const IPFS_GATEWAYS = [
    "https://gateway.pinata.cloud/ipfs/",
    "https://ipfs.io/ipfs/",
    "https://dweb.link/ipfs/",
];

export function ipfsToHttp(uri: string): string {
    if (!uri) return "";

    if (uri.startsWith("ipfs://")) {
        const hash = uri.replace("ipfs://", "");
        return `${IPFS_GATEWAYS[0]}${hash}`;
    }

    return uri;
}

export async function readTokenMetadata(tokenUri: string): Promise<TokenMetadata | null> {
    if (!tokenUri) return null;

    // If it's already an HTTP URL, just try it.
    if (tokenUri.startsWith("http")) {
        return fetchWithTimeout(tokenUri);
    }

    // Replace ipfs:// with gateways and try one by one
    if (tokenUri.startsWith("ipfs://")) {
        const hash = tokenUri.replace("ipfs://", "");
        for (const gateway of IPFS_GATEWAYS) {
            const url = `${gateway}${hash}`;
            const meta = await fetchWithTimeout(url);
            if (meta) return meta;
        }
    }

    return null;
}

async function fetchWithTimeout(url: string): Promise<TokenMetadata | null> {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 4000); // 4s per gateway

    try {
        const response = await fetch(url, { signal: controller.signal });
        clearTimeout(timeoutId);

        if (!response.ok) return null;

        const data = (await response.json()) as TokenMetadata;
        return {
            ...data,
            image: data.image ? ipfsToHttp(data.image) : undefined,
        };
    } catch (error) {
        clearTimeout(timeoutId);
        return null;
    }
}
