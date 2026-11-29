export async function uploadMetadata(
  name: string,
  description: string,
  imageIpfsUrl: string
): Promise<string> {
  const metadata = {
    name,
    description,
    image: imageIpfsUrl,
  };

  const res = await fetch("https://api.pinata.cloud/pinning/pinJSONToIPFS", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${process.env.NEXT_PUBLIC_PINATA_JWT}`,
    },
    body: JSON.stringify(metadata),
  });

  if (!res.ok) {
    throw new Error("Failed to upload metadata");
  }

  const data = await res.json();
  return `ipfs://${data.IpfsHash}`;
}
