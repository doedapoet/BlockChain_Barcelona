// scripts/seed.js
// Tạo dữ liệu mẫu cho demo
// Chạy: npm run seed

const hre = require("hardhat");

const BAR_TOKEN_ADDRESS = "0x5FbDB2315678afecb367f032d93F642f64180aa3";
const VOTING_ADDRESS = "0xe7f1725E7734CE288F8367e1Bb143E90bb3F0512";

async function main() {
  console.log("🌱 Seeding demo data...\n");

  const [deployer] = await hre.ethers.getSigners();
  console.log("Using account:", deployer.address);

  const BarToken = await hre.ethers.getContractFactory("BarToken");
  const Voting = await hre.ethers.getContractFactory("Voting");
  const bar = BarToken.attach(BAR_TOKEN_ADDRESS);
  const voting = Voting.attach(VOTING_ADDRESS);

  const isManager = await bar.managers(deployer.address);
  if (!isManager) {
    console.log("👑 Adding deployer as manager...");
    const tx = await bar.addManager(deployer.address);
    await tx.wait();
  }

  const balance = await bar.balanceOf(deployer.address);
  console.log("💎 Balance:", hre.ethers.formatEther(balance), "BAR\n");

  const proposals = [
    {
      title: "Player of the Month — November",
      description: "Vote for the best Barça player in November. The winner is featured on the official club social media.",
      options: ["Pedri", "Lamine Yamal", "Lewandowski", "Raphinha"],
      duration: 7 * 24 * 60 * 60,
    },
    {
      title: "Best Young Talent of the Season",
      description: "La Masia is the heartbeat of the club. Choose the rising star who has shone brightest this season.",
      options: ["Lamine Yamal", "Gavi", "Pau Cubarsi", "Fermin Lopez"],
      duration: 14 * 24 * 60 * 60,
    },
    {
      title: "Iron Defender Award",
      description: "The wall behind the team. Pick the defender who deserves the season's golden boot for defense.",
      options: ["Kounde", "Araujo", "Cubarsi", "Balde"],
      duration: 10 * 24 * 60 * 60,
    },
    {
      title: "2025/26 Jersey Design",
      description: "Choose the jersey design fans love most. Your vote shapes next season's official kits.",
      options: ["Home Royal Blue", "Away White", "Midnight Black", "Third Kit"],
      duration: 14 * 24 * 60 * 60,
    },
    {
      title: "Giày Nike biểu tượng của Barça",
      description: "Vuốt ngang để khám phá các mẫu giày huyền thoại mà các ngôi sao Barça đang sử dụng. Bình chọn cho đôi giày bạn yêu thích nhất.",
      options: [
        "Phantom 6 Low Pro",
        "Tiempo Maestro Elite",
        "Mercurial Superfly 10",
        "Mercurial Vapor 16 Elite",
        "Tiempo Legend 10",
      ],
      duration: 10 * 24 * 60 * 60,
    },
    {
      title: "Captain's Armband Message",
      description: "What message should be embroidered on the captain's armband for El Clásico?",
      options: ["Més que un club", "Visca Barça", "Força Catalunya", "Together as one"],
      duration: 3 * 24 * 60 * 60,
    },
  ];

  for (const p of proposals) {
    console.log(`📝 Creating: "${p.title}"`);
    const tx = await voting.createProposal(p.title, p.description, p.options, p.duration);
    await tx.wait();
  }

  const totalProposals = await voting.numberOfProposals();
  console.log(`\n✅ Total proposals: ${totalProposals}\n`);

  const signers = await hre.ethers.getSigners();
  console.log("🗳️  Setting up sample voters...");

  for (let i = 1; i <= 5; i++) {
    const signer = signers[i];
    const email = `student${i}@actvn.edu.vn`;
    const emailHash = hre.ethers.keccak256(hre.ethers.toUtf8Bytes(email));
    const claimCode = hre.ethers.keccak256(
      hre.ethers.solidityPacked(["bytes32"], [emailHash])
    );
    try {
      const tx = await bar.connect(signer).claim(emailHash, claimCode);
      await tx.wait();
      console.log(`   ✓ ${signer.address.slice(0, 10)}... claimed 100 BAR`);
    } catch (_) {
      console.log(`   - ${signer.address.slice(0, 10)}... already claimed`);
    }
  }

  // Cast votes (5 options for shoes nên có thêm phiếu đa dạng)
  const votes = [
    // 0: Player of the Month (4 opts)
    { s: 1, p: 0, o: 0 }, { s: 2, p: 0, o: 0 }, { s: 3, p: 0, o: 1 },
    { s: 4, p: 0, o: 2 }, { s: 5, p: 0, o: 1 },
    // 1: Young Talent
    { s: 1, p: 1, o: 0 }, { s: 2, p: 1, o: 0 }, { s: 3, p: 1, o: 1 },
    { s: 4, p: 1, o: 2 },
    // 2: Defender
    { s: 1, p: 2, o: 0 }, { s: 2, p: 2, o: 1 }, { s: 3, p: 2, o: 0 },
    // 3: Jersey
    { s: 1, p: 3, o: 0 }, { s: 2, p: 3, o: 2 }, { s: 3, p: 3, o: 0 },
    { s: 4, p: 3, o: 1 }, { s: 5, p: 3, o: 0 },
    // 4: Shoes (5 options)
    { s: 1, p: 4, o: 2 }, { s: 2, p: 4, o: 2 }, { s: 3, p: 4, o: 3 },
    { s: 4, p: 4, o: 0 }, { s: 5, p: 4, o: 1 },
    // 5: Armband
    { s: 1, p: 5, o: 0 }, { s: 2, p: 5, o: 1 }, { s: 3, p: 5, o: 0 },
  ];

  for (const v of votes) {
    try {
      const tx = await voting.connect(signers[v.s]).vote(v.p, v.o);
      await tx.wait();
    } catch (_) {}
  }
  console.log("   ✓ Sample votes cast\n");

  console.log("=".repeat(60));
  console.log("🎉 SEED COMPLETE!");
  console.log("=".repeat(60));
}

main()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error(err);
    process.exit(1);
  });
