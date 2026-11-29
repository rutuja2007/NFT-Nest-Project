import { ethers } from "hardhat";

async function main() {
  const [deployer] = await ethers.getSigners();

  console.log("🚀 Deploying contracts with account:", deployer.address);
  console.log("💰 Account balance:", (await deployer.provider.getBalance(deployer.address)).toString());

  // Deploy NFTCollection
  const signerAddress = deployer.address; // Use deployer as signer initially
  const NFTCollection = await ethers.getContractFactory("NFTCollection");
  const nftCollection = await NFTCollection.deploy(signerAddress);
  await nftCollection.waitForDeployment();

  console.log("✅ NFTCollection deployed to:", await nftCollection.getAddress());

  // Deploy Marketplace
  const Marketplace = await ethers.getContractFactory("Marketplace");
  const marketplace = await Marketplace.deploy(await nftCollection.getAddress());
  await marketplace.waitForDeployment();

  console.log("✅ Marketplace deployed to:", await marketplace.getAddress());

  console.log("🎉 Deployment complete!");
  console.log("------------------------------------------");
  console.log("NFTCollection Address:", await nftCollection.getAddress());
  console.log("Marketplace Address:", await marketplace.getAddress());
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error("❌ Deployment failed:", error);
    process.exit(1);
  });
