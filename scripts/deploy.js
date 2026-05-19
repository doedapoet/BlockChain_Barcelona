// scripts/deploy.js
const hre = require("hardhat");

async function main() {
  console.log("🚀 Bắt đầu deploy hợp đồng lên mạng:", hre.network.name);

  // ==== 1. Lấy thông tin deployer ====
  const [deployer] = await hre.ethers.getSigners();
  console.log("📍 Deployer address:", deployer.address);

  const balance = await hre.ethers.provider.getBalance(deployer.address);
  console.log(
    "💰 Balance:",
    hre.ethers.formatEther(balance),
    hre.network.name === "sepolia" ? "Sepolia ETH" : "ETH"
  );

  if (balance === 0n) {
    console.error("❌ Lỗi: Ví không có ETH. Vui lòng xin từ faucet!");
    process.exit(1);
  }

  // ==== 2. Deploy BarToken ====
  console.log("\n📦 Deploying BarToken...");
  const BarToken = await hre.ethers.getContractFactory("BarToken");

  // System address có thể dùng chính deployer hoặc address khác
  const systemAddress = deployer.address;
  const barToken = await BarToken.deploy(systemAddress);
  await barToken.waitForDeployment();

  const barTokenAddress = await barToken.getAddress();
  console.log("✅ BarToken deployed to:", barTokenAddress);

  // ==== 3. Deploy Voting ====
  console.log("\n📦 Deploying Voting...");
  const Voting = await hre.ethers.getContractFactory("Voting");
  const voting = await Voting.deploy(barTokenAddress);
  await voting.waitForDeployment();

  const votingAddress = await voting.getAddress();
  console.log("✅ Voting deployed to:", votingAddress);

  // ==== 4. Add deployer as manager để có 500 BAR test ====
  console.log("\n👑 Adding deployer as manager (nhận 500 BAR)...");
  const tx = await barToken.addManager(deployer.address);
  await tx.wait();
  console.log("✅ Done!");

  const deployerBalance = await barToken.balanceOf(deployer.address);
  console.log(
    "💎 Deployer BAR balance:",
    hre.ethers.formatEther(deployerBalance),
    "BAR"
  );

  // ==== 5. In summary ====
  console.log("\n" + "=".repeat(60));
  console.log("🎉 DEPLOY HOÀN TẤT!");
  console.log("=".repeat(60));
  console.log("Network:        ", hre.network.name);
  console.log("BarToken:       ", barTokenAddress);
  console.log("Voting:         ", votingAddress);
  console.log("Deployer:       ", deployer.address);
  console.log("=".repeat(60));

  console.log("\n📋 COPY VÀO frontend/utils/contracts.js:");
  console.log(`export const BAR_TOKEN_ADDRESS = "${barTokenAddress}";`);
  console.log(`export const VOTING_ADDRESS = "${votingAddress}";`);

  console.log("\n🔍 ĐỂ VERIFY:");
  console.log(
    `npx hardhat verify --network ${hre.network.name} ${barTokenAddress} ${systemAddress}`
  );
  console.log(
    `npx hardhat verify --network ${hre.network.name} ${votingAddress} ${barTokenAddress}`
  );

  console.log("\n🌐 XEM TRÊN ETHERSCAN:");
  if (hre.network.name === "sepolia") {
    console.log(`https://sepolia.etherscan.io/address/${barTokenAddress}`);
    console.log(`https://sepolia.etherscan.io/address/${votingAddress}`);
  }
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error("❌ Lỗi:", error);
    process.exit(1);
  });
