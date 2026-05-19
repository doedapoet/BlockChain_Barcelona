# Development Roadmap

This document describes the development phases of the Barcelona Fan Token system, from environment preparation through production deployment. It is intended for contributors, reviewers, and as a reference framework for the corresponding thesis chapters.

## Table of Contents

1. [Project Phases](#1-project-phases)
2. [System Architecture](#2-system-architecture)
3. [Phase 1: Environment Preparation](#3-phase-1-environment-preparation)
4. [Phase 2: Project Initialization](#4-phase-2-project-initialization)
5. [Phase 3: Smart Contract Development](#5-phase-3-smart-contract-development)
6. [Phase 4: Contract Testing](#6-phase-4-contract-testing)
7. [Phase 5: Local Deployment](#7-phase-5-local-deployment)
8. [Phase 6: Frontend Implementation](#8-phase-6-frontend-implementation)
9. [Phase 7: Web3 Integration](#9-phase-7-web3-integration)
10. [Phase 8: User Interface Design](#10-phase-8-user-interface-design)
11. [Phase 9: End-to-End Testing](#11-phase-9-end-to-end-testing)
12. [Phase 10: Documentation and Report](#12-phase-10-documentation-and-report)
13. [Conceptual Reference](#13-conceptual-reference)

---

## 1. Project Phases

The development process is organized into ten sequential phases. Each phase produces specific artifacts and validates a set of acceptance criteria before the next phase commences.

| Phase | Scope | Estimated Duration |
|-------|-------|--------------------|
| 1 | Environment preparation (Node.js, Git, MetaMask) | 1–2 hours |
| 2 | Hardhat project initialization and dependency installation | 30 minutes |
| 3 | Smart contract development (BarToken and Voting) | 2–3 hours |
| 4 | Unit and integration test development | 2 hours |
| 5 | Local network deployment | 1 hour |
| 6 | Next.js application scaffolding and styling | 1 hour |
| 7 | MetaMask and Ethers.js integration | 2–3 hours |
| 8 | User interface design and refinement | 4–6 hours |
| 9 | End-to-end testing and demonstration preparation | 2 hours |
| 10 | Documentation and thesis report preparation | 1–2 days |

Total estimated duration for full-time work: approximately 4–6 working days.

---

## 2. System Architecture

The system follows a three-layer decentralized architecture.

### 2.1 Layered Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                       User Layer                            │
│        Verified institutional members (KMA students)        │
└─────────────────────────────┬───────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────┐
│                    Presentation Layer                       │
│                  Next.js 14 Application                     │
│                                                             │
│   Home · Claim · Vote · Proposal Creation · Dashboard       │
│                                                             │
│       TailwindCSS · Ethers.js v6 · MetaMask Connector       │
└─────────────────────────────┬───────────────────────────────┘
                              │ JSON-RPC over HTTP/WebSocket
                              ▼
┌─────────────────────────────────────────────────────────────┐
│                     Blockchain Layer                        │
│              Ethereum Virtual Machine (EVM)                 │
│                                                             │
│   ┌───────────────────────┐  ┌─────────────────────────┐    │
│   │  BarToken (ERC-20)    │  │  Voting Contract        │    │
│   │  - claim()            │  │  - createProposal()     │    │
│   │  - transfer()         │  │  - vote()               │    │
│   │  - addManager()       │  │  - getWinningOption()   │    │
│   └───────────────────────┘  └─────────────────────────┘    │
└─────────────────────────────────────────────────────────────┘
```

### 2.2 User Workflow

The canonical user journey traverses the following stages:

1. User opens the dApp in a Web3-enabled browser
2. User connects MetaMask and authorizes the session
3. User submits a verified institutional email and receives a claim code
4. User redeems the claim code to receive 100 BAR tokens
5. User browses active proposals and casts votes (weighted by token balance)
6. Users holding ≥ 500 BAR may create new proposals
7. Upon expiration of a proposal, the winning option is computed deterministically

### 2.3 Use Case Coverage

The system supports the following primary use cases for end users:

- Wallet connection and session management
- Claim code generation and token redemption
- Token-to-token transfer between addresses
- Proposal browsing with real-time vote tallies
- Vote casting on active proposals
- Proposal creation (requires minimum balance)
- Historical result inspection

### 2.4 Project Structure

```
.
├── contracts/                  # Solidity sources
│   ├── BarToken.sol
│   └── Voting.sol
├── scripts/                    # Deployment automation
│   ├── deploy.js
│   ├── seed.js
│   └── copy-abi.js
├── test/                       # Unit tests
│   ├── BarToken.test.js
│   └── Voting.test.js
├── frontend/                   # Next.js application
│   ├── pages/
│   ├── components/
│   ├── hooks/
│   ├── utils/
│   ├── styles/
│   └── public/
├── hardhat.config.js
├── package.json
└── README.md
```

---

## 3. Phase 1: Environment Preparation

### Objectives

- Install all required development tools
- Configure a wallet for local testing
- Verify network connectivity to local services

### Required Software

| Component | Version | Purpose |
|-----------|---------|---------|
| Node.js | 20 LTS | JavaScript runtime |
| Git | 2.x or later | Version control (optional) |
| Visual Studio Code | Latest | Integrated development environment |
| MetaMask | Latest | Browser-based wallet provider |

### Recommended IDE Extensions

- Solidity (Juan Blanco) — language support
- Hardhat Solidity (Nomic Foundation) — framework integration
- Tailwind CSS IntelliSense — CSS class autocomplete
- ESLint — JavaScript linting
- Prettier — code formatting

### Wallet Initialization

A new MetaMask wallet should be created with a securely stored recovery phrase. For local development, no real funds are required, as the Hardhat local node provides pre-funded test accounts.

---

## 4. Phase 2: Project Initialization

### Objectives

- Initialize a Hardhat-based development environment
- Install Solidity dependencies and tooling
- Configure compiler and network parameters

### Procedure

```bash
mkdir C:\BlockChain
cd C:\BlockChain
npm init -y
npm install --save-dev hardhat @nomicfoundation/hardhat-toolbox
npm install @openzeppelin/contracts
npx hardhat init
```

### Configuration

The Hardhat configuration file (`hardhat.config.js`) specifies:

- Solidity compiler version (0.8.20)
- Optimizer settings (enabled, 200 runs)
- Network definitions (local Hardhat node by default)

For production deployment, additional networks (Sepolia, Mainnet) may be configured with appropriate RPC endpoints and deployer credentials.

---

## 5. Phase 3: Smart Contract Development

### Objectives

- Implement an ERC-20 token with controlled issuance
- Implement a token-weighted voting contract
- Apply established security patterns

### Deliverables

**`contracts/BarToken.sol`** — ERC-20 fan token

- Inherits from OpenZeppelin's `ERC20` and `Ownable` reference implementations
- Name: `Barcelona Fan Token`; Symbol: `BAR`; Decimals: 18
- Owner-restricted `addManager` function mints 500 BAR to designated addresses
- Public `claim` function mints 100 BAR upon successful claim code verification
- Single-use claim enforcement via per-email-hash boolean mapping
- Custom error types for gas-efficient revert handling

**`contracts/Voting.sol`** — Governance contract

- Read-only reference to the BarToken contract via `IERC20` interface
- Proposal creation gated by minimum balance threshold (500 BAR)
- Proposal duration bounds: 1 hour ≤ T ≤ 30 days
- Option count bounds: 2 ≤ N ≤ 10
- Vote weight equals caller's BAR balance at the time of voting
- Per-address vote uniqueness enforced atomically
- Public view functions for proposal state inspection
- Deterministic computation of winning option after deadline

### Compilation Verification

```bash
npx hardhat compile
```

Successful compilation produces artifacts in `artifacts/contracts/` containing the EVM bytecode and ABI for each contract.

---

## 6. Phase 4: Contract Testing

### Objectives

- Verify functional correctness of all contract operations
- Validate access control and authorization logic
- Test edge cases and revert conditions

### Test Categories

**BarToken tests:**

- Deployment configuration (name, symbol, decimals, owner)
- Manager assignment and re-assignment prevention
- Claim verification logic with valid and invalid codes
- Single-claim enforcement per email
- Standard ERC-20 transfer behavior
- Access control on privileged functions

**Voting tests:**

- Proposal creation eligibility (balance threshold)
- Input validation (option count, duration bounds, empty fields)
- Vote weight computation
- Vote uniqueness enforcement
- Time-bounded behavior (using Hardhat network helpers for time manipulation)
- Winning option determination with various vote distributions
- Edge cases: zero votes, tie conditions

### Execution

```bash
npm test
```

The test suite produces a coverage summary; all tests should pass before deployment.

---

## 7. Phase 5: Local Deployment

### Objectives

- Deploy contracts to the local Hardhat network
- Verify deployed contract behavior through direct interaction
- Populate the system with sample data for demonstration

### Deployment Procedure

Initialize the local node (Terminal 1):

```bash
npm run node
```

Deploy contracts (Terminal 2):

```bash
npm run deploy
```

Generate sample data:

```bash
npm run seed
```

### Verification

Contract addresses are recorded in the deployment output and referenced by the frontend module `frontend/utils/contracts.js`. Due to deterministic deployment, addresses remain consistent across node restarts when the deployer account and nonce sequence are preserved.

---

## 8. Phase 6: Frontend Implementation

### Objectives

- Initialize a Next.js 14 application with TailwindCSS
- Configure routing for all major pages
- Establish a component library aligned with project visual standards

### Page Inventory

| Route | Purpose |
|-------|---------|
| `/` | Landing page with hero, news feed, and claim panel |
| `/vote` | Active and historical proposal browser |
| `/create-proposal` | Proposal creation form with eligibility verification |
| `/dashboard` | User token balance and transfer interface |
| `/news/[slug]` | Individual news article view |

### Initialization

```bash
npx create-next-app@latest frontend
cd frontend
npm install ethers@6 react-hot-toast lucide-react
```

### Design System

The application implements a custom design system based on a dark editorial aesthetic, with primary brand colors:

- Primary blue (`#004D98`)
- Garnet red (`#A50044`)
- Gold accent (`#EDBB00`)

Typography pairs `Archivo Black` (display), `Manrope` (body), `Fraunces` (serif accent), and `JetBrains Mono` (monospace for technical identifiers).

---

## 9. Phase 7: Web3 Integration

### Objectives

- Establish provider connections via MetaMask
- Implement contract bindings using Ethers.js v6
- Handle transaction lifecycle (signing, broadcasting, confirmation)

### Integration Components

**`utils/contracts.js`** — Contract address constants, ABI imports, and factory functions for creating contract instances.

**`hooks/useWallet.js`** — Custom React hook managing wallet state, network detection, and account changes through MetaMask event listeners.

### Transaction Pattern

```javascript
const tx = await contract.method(args);
await tx.wait();   // Block until transaction is included in a block
```

All write operations follow the asynchronous signing-then-broadcasting pattern, with explicit confirmation handling and user feedback via toast notifications.

---

## 10. Phase 8: User Interface Design

### Objectives

- Implement responsive layouts across all viewport sizes
- Apply consistent visual hierarchy and motion design
- Ensure accessibility through semantic markup and adequate contrast

### Design Principles

- Editorial typography with large display headlines
- Minimal use of decorative imagery
- Glass-morphism effects for interactive surfaces
- Subtle motion (fade-in, scale on hover) for interactive feedback
- Color accents reserved for primary actions and state indicators

---

## 11. Phase 9: End-to-End Testing

### Objectives

- Validate the complete user journey across all features
- Document evidence for the thesis report
- Identify and resolve integration issues

### Test Scenarios

| Scenario | Expected Outcome |
|----------|------------------|
| Connect wallet | Network detected, account address displayed |
| Submit claim email | Claim code generated and displayed |
| Redeem claim code | 100 BAR minted; balance updated |
| Transfer tokens | Recipient balance increases; sender balance decreases |
| Vote on proposal | Vote recorded; tally updated; user state indicated |
| Create proposal | New proposal listed; eligibility check enforced |
| View ended proposal | Winning option displayed |

### Evidence Collection

Each scenario should be documented with timestamped screenshots for inclusion in the thesis report's experimental chapter.

---

## 12. Phase 10: Documentation and Report

### Objectives

- Produce comprehensive project documentation
- Prepare materials for thesis submission
- Compile evidence of functional correctness

### Recommended Report Structure

```
Chapter 1: Overview of Blockchain and Smart Contracts
Chapter 2: Ethereum Request for Comments Standards
Chapter 3: Implementation of an ERC-20 Fan Token System
    3.1 Objectives
    3.2 Functional requirements
    3.3 Development environment
    3.4 System analysis and design
        - Use case diagram
        - Sequence diagrams
        - Architecture diagram
    3.5 Smart contract implementation
        - Contract design and rationale
        - Test results
    3.6 Frontend implementation
        - Application structure
        - User interface
        - Web3 integration
    3.7 Local deployment
    3.8 Experimental results
    3.9 Evaluation and limitations
Conclusion
References
```

---

## 13. Conceptual Reference

This section provides definitions of technical concepts relevant to the project, suitable for inclusion in the report's background chapter.

### ERC-20

The Ethereum Request for Comments 20 is a token standard defining a common interface for fungible tokens on the Ethereum blockchain. It specifies six mandatory functions (`totalSupply`, `balanceOf`, `transfer`, `transferFrom`, `approve`, `allowance`) and optional metadata fields (`name`, `symbol`, `decimals`). Adoption of this standard ensures interoperability with wallets, exchanges, and decentralized applications.

### OpenZeppelin Contracts

OpenZeppelin Contracts is a widely audited library of reusable Solidity components. By inheriting from these reference implementations rather than implementing token logic ab initio, developers reduce the surface area for security vulnerabilities and benefit from community-reviewed code.

### Hardhat

Hardhat is a development environment for Ethereum smart contracts. It provides compilation, local network simulation, testing, deployment automation, and console-based debugging. Hardhat's deterministic local network produces consistent contract addresses across runs, facilitating reproducible development.

### Token-Weighted Voting

In token-weighted voting models, voting power is proportional to the number of governance tokens held by the voter. This contrasts with one-person-one-vote systems and is common in decentralized autonomous organizations (DAOs). The mechanism aligns incentives between token holders and governance outcomes, though it may also concentrate decision-making power among large holders.

### MetaMask

MetaMask is a browser extension wallet implementing the Web3 provider interface. It manages cryptographic key pairs locally, signs transactions on user authorization, and broadcasts signed transactions to Ethereum nodes via configured RPC endpoints. The private key never leaves the user's device.

### Gas

Gas is the computational metering unit of the Ethereum Virtual Machine. Each transaction incurs a gas cost proportional to its computational complexity, paid in the network's native currency (ETH). On the local Hardhat network, gas is effectively free, as the test accounts are pre-funded with large balances.

### Sepolia Testnet

Sepolia is a public Ethereum test network that mirrors the production environment without using real-value assets. Test ETH is obtainable from public faucets. While the current project deploys to a local Hardhat node, the contracts are network-agnostic and may be deployed to Sepolia without modification.

---

## License

This roadmap is distributed under the MIT License, consistent with the project's overall licensing.
