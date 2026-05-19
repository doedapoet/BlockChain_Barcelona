// scripts/copy-abi.js
// Tự động copy ABI từ artifacts/ sang frontend/utils/abis/
// Chạy sau khi compile: node scripts/copy-abi.js

const fs = require("fs");
const path = require("path");

const CONTRACTS = ["BarToken", "Voting"];
const SRC = path.join(__dirname, "..", "artifacts", "contracts");
const DST = path.join(__dirname, "..", "frontend", "utils", "abis");

// Đảm bảo thư mục đích tồn tại
if (!fs.existsSync(DST)) {
  fs.mkdirSync(DST, { recursive: true });
}

console.log("📋 Copying ABIs...\n");

for (const name of CONTRACTS) {
  const srcFile = path.join(SRC, `${name}.sol`, `${name}.json`);
  const dstFile = path.join(DST, `${name}.json`);

  if (!fs.existsSync(srcFile)) {
    console.error(`❌ ${srcFile} not found. Run "npx hardhat compile" first.`);
    process.exit(1);
  }

  const artifact = JSON.parse(fs.readFileSync(srcFile, "utf-8"));
  fs.writeFileSync(dstFile, JSON.stringify(artifact.abi, null, 2));

  console.log(`   ✓ ${name}.json → frontend/utils/abis/`);
}

console.log("\n✅ ABIs copied successfully!");
