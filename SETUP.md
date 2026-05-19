# Installation and Deployment Guide

This document provides a comprehensive procedure for setting up, deploying, and operating the Barcelona Fan Token system in a local development environment. The procedure has been validated on Windows 11 and is expected to execute correctly on any platform supporting Node.js 20 LTS.

## Table of Contents

1. [Prerequisites](#1-prerequisites)
2. [Project Initialization](#2-project-initialization)
3. [Dependency Installation](#3-dependency-installation)
4. [Compilation and ABI Synchronization](#4-compilation-and-abi-synchronization)
5. [Test Suite Execution](#5-test-suite-execution)
6. [Local Network Deployment](#6-local-network-deployment)
7. [Wallet Configuration](#7-wallet-configuration)
8. [Frontend Application](#8-frontend-application)
9. [Demonstration Workflow](#9-demonstration-workflow)
10. [Troubleshooting](#10-troubleshooting)
11. [Quick Reference](#11-quick-reference)

---

## 1. Prerequisites

The following software components must be installed prior to environment setup:

| Component | Version | Source |
|-----------|---------|--------|
| Node.js | 20.x LTS | https://nodejs.org/ |
| Visual Studio Code | Latest | https://code.visualstudio.com/ |
| MetaMask (browser extension) | Latest | https://metamask.io/download/ |

Verify the Node.js installation by executing:

```powershell
node -v   # Expected output: v20.x.x
npm -v    # Expected output: 10.x.x
```

### Recommended VS Code Extensions

- **Solidity** by Juan Blanco — syntax highlighting and language support
- **Tailwind CSS IntelliSense** — class name autocomplete

---

## 2. Project Initialization

Establish a project root directory outside of any cloud-synchronized location, as filesystem locks introduced by services such as OneDrive may cause `npm install` to fail intermittently.

```powershell
mkdir C:\BlockChain
cd C:\BlockChain
```

Extract the project archive into this directory. The expected post-extraction structure is:

```
C:\BlockChain\
├── contracts/
├── scripts/
├── test/
├── frontend/
├── hardhat.config.js
├── package.json
└── ...
```

---

## 3. Dependency Installation

The project consists of two independent Node.js packages: the contract development environment at the repository root, and the frontend application within the `frontend/` subdirectory. Each must be installed separately.

### 3.1 Contract Environment

```powershell
cd C:\BlockChain
npm install
```

Expected duration: approximately 2–5 minutes.

### 3.2 Frontend Application

```powershell
cd frontend
npm install
cd ..
```

Expected duration: approximately 2–3 minutes.

---

## 4. Compilation and ABI Synchronization

The Solidity sources must be compiled and their resulting Application Binary Interfaces (ABIs) propagated to the frontend module path. Both operations are encapsulated in a single npm script:

```powershell
npm run setup
```

This script performs the following actions sequentially:

1. Invokes `hardhat compile` to generate EVM bytecode and contract artifacts
2. Executes `scripts/copy-abi.js` to extract ABI fragments and write them to `frontend/utils/abis/`

Expected output:

```
Compiled 2 Solidity files successfully
Copying ABIs...
   BarToken.json -> frontend/utils/abis/
   Voting.json   -> frontend/utils/abis/
ABIs copied successfully.
```

---

## 5. Test Suite Execution

The repository includes a comprehensive unit test suite covering both smart contracts. Execute the suite to verify correctness of the local build:

```powershell
npm test
```

Expected output (abbreviated):

```
  BarToken
    Deployment
      ✔ Should have correct name and symbol
      ✔ Should set owner correctly
    Manager
      ✔ Owner can add manager and manager receives 500 BAR
      ✔ Cannot add same manager twice
    Claim
      ✔ Student can claim 100 BAR with valid code
      ✔ Each email can only claim once
      ...

  Voting
    Create Proposal
      ✔ User with >= 500 BAR can create proposal
      ...

  20 passing (3s)
```

All test cases should pass before proceeding to deployment.

---

## 6. Local Network Deployment

Deployment requires two concurrent terminal sessions. The first hosts the local blockchain node; the second executes the deployment and seeding scripts.

### 6.1 Initialize the Local Node

**Terminal 1** (must remain active during all subsequent operations):

```powershell
npm run node
```

Expected output:

```
Started HTTP and WebSocket JSON-RPC server at http://127.0.0.1:8545/

Accounts
========
Account #0: 0xf39Fd6e51aad88F6F4ce6aB8827279cfFFb92266 (10000 ETH)
Private Key: 0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80

Account #1: 0x70997970C51812dc3A010C7d01b50e0d17dc79C8 (10000 ETH)
...
```

The node provides twenty pre-funded accounts, each with 10,000 ETH for testing purposes.

### 6.2 Deploy Contracts

**Terminal 2:**

```powershell
cd C:\BlockChain
npm run deploy
```

Expected output:

```
Deploying contracts to network: localhost
Deployer address: 0xf39F...92266
Initial balance: 10000.0 ETH

Deploying BarToken...
BarToken deployed at: 0x5FbDB2315678afecb367f032d93F642f64180aa3

Deploying Voting...
Voting deployed at: 0xe7f1725E7734CE288F8367e1Bb143E90bb3F0512

Adding deployer as manager...
Deployer BAR balance: 500.0 BAR

Deployment complete.
```

Record both contract addresses; they are referenced by the frontend through `frontend/utils/contracts.js`.

### 6.3 Seed Demonstration Data

To populate the deployed contracts with sample proposals and votes for demonstration purposes:

```powershell
npm run seed
```

This script:
1. Creates five sample proposals spanning multiple voting categories
2. Distributes BAR tokens to several test accounts
3. Casts a series of sample votes to populate proposal statistics

---

## 7. Wallet Configuration

### 7.1 Add Custom Network

In the MetaMask extension, navigate to **Networks → Add a network manually** and configure the following parameters:

| Parameter | Value |
|-----------|-------|
| Network Name | Hardhat Local |
| New RPC URL | `http://127.0.0.1:8545` |
| Chain ID | `31337` |
| Currency Symbol | ETH |

### 7.2 Import Test Account

Import the private key of Account #0 from the Terminal 1 output:

```
0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80
```

Procedure: MetaMask → Account Selector → **Add account or hardware wallet** → **Import account** → paste the private key.

Upon successful import, the account should display:
- 10,000 ETH (testnet)
- 500 BAR (assigned during deployment)

> **Security note:** These private keys are publicly known and intended exclusively for local development. They must never be used on mainnet or any public network.

For multi-account testing scenarios, additional accounts may be imported using private keys of Accounts #1 through #19 from the Terminal 1 output.

---

## 8. Frontend Application

**Terminal 3:**

```powershell
cd C:\BlockChain\frontend
npm run dev
```

Expected output:

```
   ▲ Next.js 14.2.5
   - Local:        http://localhost:3000

 ✓ Ready in 2.3s
```

Navigate to `http://localhost:3000` in a browser with MetaMask installed.

---

## 9. Demonstration Workflow

The following sequence is recommended for collecting evidence for the thesis report:

| Step | Action | Captured Artifact |
|------|--------|-------------------|
| 1 | Open the application at `http://localhost:3000` | Hero section screenshot |
| 2 | Click "Connect Wallet" and approve the connection in MetaMask | Wallet-connected state |
| 3 | Navigate to the claim section, enter a valid `@actvn.edu.vn` email | Claim code generation |
| 4 | Confirm the transaction in MetaMask | Successful claim notification, updated balance |
| 5 | Navigate to `/vote` | Proposal list with vote tallies |
| 6 | Vote on a proposal and approve the transaction | Post-vote state with user vote indicator |
| 7 | Navigate to `/dashboard` | Token balance and transfer interface |
| 8 | Navigate to `/create-proposal` | Proposal creation form with eligibility check |

In parallel, capture terminal screenshots showing:
- Hardhat node initialization with the twenty pre-funded accounts
- Successful contract deployment output
- Passing test suite execution

---

## 10. Troubleshooting

### 10.1 `npm install` fails with EACCES or EPERM

**Cause:** Insufficient filesystem permissions, or interference from cloud synchronization services.

**Resolution:** Execute the command from a PowerShell session with administrator privileges, or relocate the project root outside of any cloud-synchronized directory (e.g., to `C:\BlockChain`).

### 10.2 Frontend renders blank page

**Diagnostic:** Open browser developer tools (F12) and inspect the console.

- If the error indicates an empty ABI, re-execute `npm run setup`.
- If the error indicates a network detection failure, verify that the Hardhat node (Terminal 1) is active.

### 10.3 MetaMask returns "Internal JSON-RPC error"

**Cause:** Transaction nonce mismatch following a node restart.

**Resolution:** Navigate to **MetaMask Settings → Advanced → Clear activity tab data** for the imported account.

### 10.4 Contracts disappear after node restart

**Cause:** Expected behavior. The Hardhat local node maintains state in memory only; all data is lost on restart.

**Resolution:** Re-execute `npm run deploy` and `npm run seed` after each node restart. Due to Hardhat's deterministic deployment, contract addresses remain consistent across restarts when using the same account and nonce sequence.

### 10.5 Frontend reports "could not decode result data"

**Cause:** Outdated ABI files in the frontend module path.

**Resolution:** Execute `npm run setup` and restart the frontend development server.

---

## 11. Quick Reference

For routine development sessions, the following command sequence reinitializes the entire environment:

```
Terminal 1:  npm run node                            (keep running)
Terminal 2:  npm run deploy && npm run seed
Terminal 3:  cd frontend && npm run dev
Browser:     http://localhost:3000
```

### Available npm Scripts

| Script | Description |
|--------|-------------|
| `npm run compile` | Compile Solidity sources |
| `npm test` | Execute test suite |
| `npm run node` | Start local Hardhat node |
| `npm run deploy` | Deploy contracts to local node |
| `npm run seed` | Generate demonstration data |
| `npm run copy-abi` | Synchronize ABI files |
| `npm run setup` | Run compile and copy-abi sequentially |
| `npm run clean` | Remove build artifacts |

### Frontend Scripts (from `frontend/` directory)

| Script | Description |
|--------|-------------|
| `npm run dev` | Start development server |
| `npm run build` | Create production build |
| `npm run start` | Run production server |

---

## Notes on Reproducibility

The deployment procedure is fully reproducible across compatible environments. Contract addresses are deterministic when the same deployer account and transaction sequence are used. The test suite includes time-manipulation utilities (`@nomicfoundation/hardhat-network-helpers`) to ensure consistent behavior of time-bounded voting tests across executions.

For demonstration in evaluation settings, the entire setup procedure can be completed in approximately 30 minutes on a typical development workstation.
