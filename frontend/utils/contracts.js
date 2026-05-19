import { ethers } from "ethers";
import BarTokenABI from "./abis/BarToken.json";
import VotingABI from "./abis/Voting.json";

// ⚠️ THAY 2 ĐỊA CHỈ NÀY sau khi deploy
// Lấy từ output của: npx hardhat run scripts/deploy.js --network localhost
export const BAR_TOKEN_ADDRESS = "0x5FbDB2315678afecb367f032d93F642f64180aa3";
export const VOTING_ADDRESS = "0xe7f1725E7734CE288F8367e1Bb143E90bb3F0512";

// Hardhat local network
export const LOCAL_CHAIN_ID = "0x7a69"; // 31337 hex
export const LOCAL_CHAIN_ID_DECIMAL = 31337;

export const LOCAL_NETWORK_CONFIG = {
  chainId: LOCAL_CHAIN_ID,
  chainName: "Hardhat Local",
  nativeCurrency: {
    name: "ETH",
    symbol: "ETH",
    decimals: 18,
  },
  rpcUrls: ["http://127.0.0.1:8545"],
  blockExplorerUrls: [],
};

// Contract factories
export const getBarToken = (signerOrProvider) =>
  new ethers.Contract(BAR_TOKEN_ADDRESS, BarTokenABI, signerOrProvider);

export const getVoting = (signerOrProvider) =>
  new ethers.Contract(VOTING_ADDRESS, VotingABI, signerOrProvider);

// Helpers
export const formatBAR = (amount, decimals = 2) => {
  if (!amount && amount !== 0n) return "0";
  return Number(ethers.formatEther(amount)).toLocaleString("en-US", {
    maximumFractionDigits: decimals,
  });
};

export const formatETH = (amount, decimals = 4) => {
  if (!amount && amount !== 0n) return "0";
  return Number(ethers.formatEther(amount)).toFixed(decimals);
};

export const parseBAR = (amount) => ethers.parseEther(String(amount));

export const shortAddr = (addr) =>
  addr ? `${addr.slice(0, 6)}…${addr.slice(-4)}` : "";

// Compute claim data (off-chain → on-chain)
export const computeClaimData = (email) => {
  const clean = email.toLowerCase().trim();
  const emailHash = ethers.keccak256(ethers.toUtf8Bytes(clean));
  const claimCode = ethers.keccak256(
    ethers.solidityPacked(["bytes32"], [emailHash])
  );
  return { emailHash, claimCode };
};

export const isActvnEmail = (email) =>
  /^[a-zA-Z0-9._-]+@actvn\.edu\.vn$/.test(email.toLowerCase().trim());

// Time helpers
export const formatTimeLeft = (seconds) => {
  const s = Number(seconds);
  if (s <= 0) return "Ended";
  const days = Math.floor(s / 86400);
  const hours = Math.floor((s % 86400) / 3600);
  const mins = Math.floor((s % 3600) / 60);
  if (days > 0) return `${days}d ${hours}h`;
  if (hours > 0) return `${hours}h ${mins}m`;
  return `${mins}m`;
};
