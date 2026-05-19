# Barcelona Fan Token (BAR) — An ERC-20 Governance System on Ethereum

A research and engineering project investigating the application of Ethereum Request for Comments (ERC) standards to community governance. The system implements a fan token economy in which token holders participate in on-chain decision-making for a sports organization, using FC Barcelona as the reference case study.

> Undergraduate thesis project — Faculty of Information Security, Academy of Cryptography Techniques (KMA).

---

## Table of Contents

1. [Project Overview](#1-project-overview)
2. [Features](#2-features)
3. [Technologies Used](#3-technologies-used)
4. [System Architecture](#4-system-architecture)
5. [Project Structure](#5-project-structure)
6. [Installation](#6-installation)
7. [Usage](#7-usage)
8. [Smart Contract Specification](#8-smart-contract-specification)
9. [Security Considerations](#9-security-considerations)
10. [Future Development](#10-future-development)
11. [License](#11-license)

---

## 1. Project Overview

This project demonstrates a practical implementation of the ERC-20 standard for governance tokens, applied to the domain of sports fan engagement. The system enables verified members of an institution to claim fungible tokens, transfer them between accounts, and exercise weighted voting rights on community proposals.

The implementation comprises two principal Solidity smart contracts deployed on the Ethereum Virtual Machine (EVM), and a decentralized application (dApp) frontend that interacts with these contracts via the Ethers.js library and a MetaMask wallet provider.

### Research Objectives

- Examine the ERC-20 token standard and its applicability to non-financial governance scenarios
- Implement a token-weighted voting mechanism with on-chain proposal management
- Develop an end-to-end decentralized application demonstrating the practical integration of smart contracts with a modern web frontend
- Analyze security best practices in Solidity smart contract development

---

## 2. Features

### Token Contract

- ERC-20 compliant fungible token (`BAR`)
- Whitelisted issuance to institutional members through email-hash verification
- Privileged role-based minting for designated managers
- Single-claim enforcement per registered identity

### Voting Contract

- Permissionless proposal creation gated by a minimum token balance (500 BAR)
- Token-weighted voting where voting power equals the token balance at the time of casting
- One vote per address per proposal
- Time-bounded voting with automatic result computation
- Public query interface for proposal state and winning option determination

### Web Application

- Wallet connection with automatic network detection and switching (MetaMask)
- Token claim workflow with cryptographic verification
- Proposal browser with real-time vote tallies and progress indicators
- Proposal creation form with eligibility validation
- User dashboard with balance display and token transfer functionality

---

## 3. Technologies Used

| Layer | Technology |
|-------|------------|
| Smart Contract Language | Solidity 0.8.20 |
| Contract Libraries | OpenZeppelin Contracts v5 |
| Development Framework | Hardhat 2.x |
| Testing Framework | Mocha, Chai, Hardhat Network Helpers |
| Target Network | Ethereum (local Hardhat node; production-compatible with Sepolia / Mainnet) |
| Frontend Framework | Next.js 14, React 18 |
| Styling | TailwindCSS 3.x |
| Web3 Integration | Ethers.js v6 |
| Wallet Provider | MetaMask |

---

## 4. System Architecture

The system follows a three-tier decentralized architecture:

```
┌──────────────────────────────────────────────────────────────┐
│                       Presentation Layer                     │
│                  Next.js Application (React)                 │
│   Wallet UI · Token Operations · Proposal Browser · Voting   │
└──────────────────────────────────────────────────────────────┘
                              │
                              │ JSON-RPC via Ethers.js
                              ▼
┌──────────────────────────────────────────────────────────────┐
│                        Wallet Layer                          │
│              MetaMask (Transaction Signing)                  │
└──────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌──────────────────────────────────────────────────────────────┐
│                       Blockchain Layer                       │
│                  Ethereum Virtual Machine                    │
│   BarToken.sol (ERC-20)   ◀───────▶   Voting.sol            │
└──────────────────────────────────────────────────────────────┘
```

### Component Interaction

1. The user authenticates by connecting MetaMask to the dApp.
2. The frontend instantiates contract objects using the deployed addresses and exported ABIs.
3. Read operations are dispatched directly to the JSON-RPC provider.
4. Write operations are signed by MetaMask and broadcast to the network, with transaction receipts retrieved upon block inclusion.

---

## 5. Project Structure

```
.
├── contracts/                  # Solidity smart contracts
│   ├── BarToken.sol            # ERC-20 fan token implementation
│   └── Voting.sol              # Governance and voting contract
│
├── scripts/                    # Deployment and utility scripts
│   ├── deploy.js               # Network deployment orchestration
│   ├── seed.js                 # Sample data generation for demonstration
│   └── copy-abi.js             # ABI synchronization to frontend
│
├── test/                       # Unit and integration tests
│   ├── BarToken.test.js
│   └── Voting.test.js
│
├── frontend/                   # Decentralized application
│   ├── pages/                  # Next.js route definitions
│   ├── components/             # Reusable React components
│   ├── hooks/                  # Custom React hooks (wallet, contracts)
│   ├── utils/                  # Contract bindings, helpers, ABIs
│   ├── styles/                 # Global styles and Tailwind configuration
│   └── public/                 # Static assets
│
├── hardhat.config.js           # Hardhat network and compiler configuration
├── package.json                # Backend dependencies and scripts
└── README.md
```

---

## 6. Installation

### Prerequisites

| Software | Version | Purpose |
|----------|---------|---------|
| Node.js | 20.x LTS | JavaScript runtime |
| npm | 10.x | Package manager |
| MetaMask | Latest | Browser wallet extension |
| Git | Optional | Version control |

### Setup Procedure

Clone the repository and install dependencies for both the contract environment and the frontend application:

```bash
# Clone repository
git clone <repository-url>
cd barcelona-fantoken

# Install contract dependencies
npm install

# Install frontend dependencies
cd frontend && npm install && cd ..

# Compile contracts and synchronize ABIs
npm run setup
```

The `setup` script invokes the Solidity compiler and copies the generated ABIs into the frontend module path.

---

## 7. Usage

### Running the Local Environment

Three concurrent terminal sessions are required for a complete local deployment:

**Terminal 1 — Local blockchain node:**

```bash
npm run node
```

Initializes a Hardhat development network at `http://127.0.0.1:8545` (chain ID `31337`) with twenty pre-funded accounts.

**Terminal 2 — Contract deployment:**

```bash
npm run deploy   # Deploy BarToken and Voting contracts
npm run seed     # Generate sample proposals and votes for demonstration
```

**Terminal 3 — Frontend application:**

```bash
cd frontend
npm run dev
```

The application becomes accessible at `http://localhost:3000`.

### MetaMask Configuration

Add a custom network with the following parameters:

| Parameter | Value |
|-----------|-------|
| Network Name | Hardhat Local |
| RPC URL | `http://127.0.0.1:8545` |
| Chain ID | `31337` |
| Currency Symbol | ETH |

A test account may be imported using a private key from the Terminal 1 output to interact with the system.

### Testing

```bash
npm test
```

Executes the complete unit test suite covering token issuance, transfer, manager assignment, proposal creation, voting weight computation, and edge-case validation.

---

## 8. Smart Contract Specification

### `BarToken.sol`

Implements an ERC-20 token with controlled issuance.

**Public Interface (excerpt):**

| Function | Visibility | Description |
|----------|-----------|-------------|
| `addManager(address)` | onlyOwner | Grants manager status and mints 500 BAR |
| `claim(bytes32 emailHash, bytes32 claimCode)` | external | Mints 100 BAR to caller upon valid claim verification |
| `isValidClaim(bytes32, bytes32)` | external view | Validates a claim tuple without state modification |
| Standard ERC-20 methods | various | `balanceOf`, `transfer`, `approve`, `allowance`, etc. |

**Verification Logic:**
The claim mechanism requires `keccak256(emailHash) == claimCode`. The `emailHash` is derived from a verified institutional email (`@actvn.edu.vn`), and the `claimCode` is generated by an off-chain authentication service. Each `emailHash` may be redeemed exactly once.

### `Voting.sol`

Manages proposals and weighted voting.

**Public Interface (excerpt):**

| Function | Visibility | Description |
|----------|-----------|-------------|
| `createProposal(string title, string description, string[] options, uint duration)` | external | Creates a new proposal; requires ≥ 500 BAR |
| `vote(uint proposalId, uint optionIndex)` | external | Casts a weighted vote based on caller's BAR balance |
| `getProposal(uint)` | external view | Returns proposal metadata |
| `getOptions(uint)` | external view | Returns all options with their accumulated weights |
| `getWinningOption(uint)` | external view | Returns the winning option after the deadline |

**Constraints:**

- Proposal duration: 1 hour ≤ T ≤ 30 days
- Option count: 2 ≤ N ≤ 10
- Voting power: 1 BAR = 1 vote unit
- Vote uniqueness: enforced per `(proposalId, voter)` tuple

---

## 9. Security Considerations

The implementation adheres to established Solidity security practices:

- **Audited base contracts**: Inherits from OpenZeppelin v5 reference implementations for `ERC20` and `Ownable`
- **Custom errors**: Replaces `require` strings with custom error types for gas efficiency and improved error reporting
- **Access control**: Privileged operations (manager assignment) are restricted via the `Ownable` modifier pattern
- **Input validation**: Boundary checks on durations, option counts, zero-address parameters, and empty strings
- **Event emission**: All state-modifying operations emit corresponding events for off-chain indexing and auditability
- **No native ETH handling**: The contracts do not custody native currency, eliminating reentrancy vectors related to value transfer
- **Snapshot-free voting**: Voting weight is sampled at the time of vote casting; double-voting prevention is enforced atomically

---

## 10. Future Development

The current implementation targets a local Hardhat network for demonstration. Several extensions are envisioned for production deployment:

- **Public testnet deployment**: Migration to Sepolia testnet with contract verification on Etherscan
- **Mainnet deployment**: Production deployment with formal security audit
- **Off-chain backend**: Implementation of an email verification service (Node.js + Nodemailer) to securely deliver claim codes to verified institutional addresses
- **Snapshot voting**: Migration to a snapshot-based voting model to mitigate post-vote token transfer manipulation
- **Quadratic voting**: Investigation of quadratic voting mechanisms to reduce plutocratic outcomes
- **Multi-token governance**: Extension to support delegation and vested voting rights
- **Subgraph integration**: The Graph protocol integration for efficient historical querying
- **Layer-2 deployment**: Evaluation of Arbitrum or Optimism deployments to reduce transaction costs

---

## 11. License

This project is released under the MIT License. See `LICENSE` for details.

---

## Acknowledgments

This work is conducted as part of an undergraduate research program at the Faculty of Information Security, Academy of Cryptography Techniques. The project draws upon the Ethereum Foundation's ERC standards, OpenZeppelin's audited contract library, and the broader Ethereum developer community.

Image assets relating to FC Barcelona are used solely for academic demonstration. All trademark and intellectual property rights remain with FC Barcelona and the respective copyright holders.
