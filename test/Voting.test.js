// test/Voting.test.js
const { expect } = require("chai");
const { ethers } = require("hardhat");
const { time } = require("@nomicfoundation/hardhat-network-helpers");

describe("Voting", function () {
  let barToken, voting;
  let owner, manager, voter1, voter2, voter3;

  function getClaimData(email) {
    const emailHash = ethers.keccak256(ethers.toUtf8Bytes(email));
    const claimCode = ethers.keccak256(
      ethers.solidityPacked(["bytes32"], [emailHash])
    );
    return { emailHash, claimCode };
  }

  beforeEach(async function () {
    [owner, manager, voter1, voter2, voter3] = await ethers.getSigners();

    // Deploy BarToken
    const BarToken = await ethers.getContractFactory("BarToken");
    barToken = await BarToken.deploy(owner.address);

    // Deploy Voting
    const Voting = await ethers.getContractFactory("Voting");
    voting = await Voting.deploy(await barToken.getAddress());

    // Setup: manager nhận 500 BAR
    await barToken.addManager(manager.address);

    // Voters claim 100 BAR mỗi người
    const v1 = getClaimData("voter1@actvn.edu.vn");
    const v2 = getClaimData("voter2@actvn.edu.vn");
    const v3 = getClaimData("voter3@actvn.edu.vn");

    await barToken.connect(voter1).claim(v1.emailHash, v1.claimCode);
    await barToken.connect(voter2).claim(v2.emailHash, v2.claimCode);
    await barToken.connect(voter3).claim(v3.emailHash, v3.claimCode);
  });

  describe("Create Proposal", function () {
    it("User with >= 500 BAR can create proposal", async function () {
      const duration = 7 * 24 * 60 * 60; // 7 days

      await expect(
        voting.connect(manager).createProposal(
          "Player of the Month",
          "Vote for best Barca player",
          ["Pedri", "Yamal", "Lewandowski"],
          duration
        )
      ).to.emit(voting, "ProposalCreated");

      expect(await voting.numberOfProposals()).to.equal(1);
    });

    it("User with < 500 BAR cannot create proposal", async function () {
      await expect(
        voting.connect(voter1).createProposal(
          "Test",
          "Desc",
          ["A", "B"],
          3600
        )
      ).to.be.revertedWithCustomError(voting, "InsufficientBalance");
    });

    it("Cannot create proposal with less than 2 options", async function () {
      await expect(
        voting.connect(manager).createProposal("T", "D", ["Only one"], 3600)
      ).to.be.revertedWithCustomError(voting, "InvalidOptionCount");
    });

    it("Cannot create proposal with too short duration", async function () {
      await expect(
        voting.connect(manager).createProposal("T", "D", ["A", "B"], 100)
      ).to.be.revertedWithCustomError(voting, "InvalidDuration");
    });
  });

  describe("Vote", function () {
    beforeEach(async function () {
      await voting
        .connect(manager)
        .createProposal(
          "Best Jersey",
          "Vote for next season jersey",
          ["Classic", "Modern", "Retro"],
          7 * 24 * 60 * 60
        );
    });

    it("Token holder can vote", async function () {
      await expect(voting.connect(voter1).vote(0, 1))
        .to.emit(voting, "VoteCast")
        .withArgs(0, voter1.address, 1, ethers.parseEther("100"));

      expect(await voting.hasVoted(0, voter1.address)).to.be.true;
    });

    it("Vote weight equals to BAR balance", async function () {
      await voting.connect(manager).vote(0, 0); // Manager has 500 BAR
      await voting.connect(voter1).vote(0, 1); // Voter1 has 100 BAR

      const options = await voting.getOptions(0);
      expect(options[0].voteWeight).to.equal(ethers.parseEther("500"));
      expect(options[1].voteWeight).to.equal(ethers.parseEther("100"));
    });

    it("Cannot vote twice on same proposal", async function () {
      await voting.connect(voter1).vote(0, 0);
      await expect(voting.connect(voter1).vote(0, 1)).to.be.revertedWithCustomError(
        voting,
        "AlreadyVoted"
      );
    });

    it("Cannot vote with 0 balance", async function () {
      const [_, __, ___, ____, _____, noTokenUser] = await ethers.getSigners();
      await expect(
        voting.connect(noTokenUser).vote(0, 0)
      ).to.be.revertedWithCustomError(voting, "InsufficientBalance");
    });

    it("Cannot vote after deadline", async function () {
      await time.increase(7 * 24 * 60 * 60 + 1); // Move time forward
      await expect(voting.connect(voter1).vote(0, 0)).to.be.revertedWithCustomError(
        voting,
        "ProposalEnded"
      );
    });

    it("Cannot vote on invalid option", async function () {
      await expect(voting.connect(voter1).vote(0, 99)).to.be.revertedWithCustomError(
        voting,
        "InvalidOption"
      );
    });
  });

  describe("Get Winning Option", function () {
    beforeEach(async function () {
      await voting
        .connect(manager)
        .createProposal("Test", "Desc", ["A", "B", "C"], 3600);
    });

    it("Returns winning option after deadline", async function () {
      await voting.connect(manager).vote(0, 1); // B gets 500
      await voting.connect(voter1).vote(0, 0); // A gets 100
      await voting.connect(voter2).vote(0, 1); // B gets another 100 → total 600

      await time.increase(3601);

      const [winningIndex, winningWeight] = await voting.getWinningOption(0);
      expect(winningIndex).to.equal(1n);
      expect(winningWeight).to.equal(ethers.parseEther("600"));
    });

    it("Cannot get winning before deadline", async function () {
      await voting.connect(voter1).vote(0, 0);
      await expect(voting.getWinningOption(0)).to.be.revertedWithCustomError(
        voting,
        "ProposalStillActive"
      );
    });

    it("Reverts if no votes", async function () {
      await time.increase(3601);
      await expect(voting.getWinningOption(0)).to.be.revertedWithCustomError(
        voting,
        "NoVotesYet"
      );
    });
  });

  describe("Time Left", function () {
    it("Returns correct time left", async function () {
      await voting
        .connect(manager)
        .createProposal("T", "D", ["A", "B"], 3600);

      const timeLeft = await voting.getTimeLeft(0);
      expect(timeLeft).to.be.closeTo(3600n, 5n); // ±5 seconds tolerance

      await time.increase(3601);
      expect(await voting.getTimeLeft(0)).to.equal(0);
    });
  });
});
