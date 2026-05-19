// test/BarToken.test.js
const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("BarToken", function () {
  let BarToken, barToken;
  let owner, manager1, student1, student2, other;
  let systemAddress;

  // Helper: tính claim code từ email
  function getClaimData(email) {
    const emailHash = ethers.keccak256(ethers.toUtf8Bytes(email));
    const claimCode = ethers.keccak256(
      ethers.solidityPacked(["bytes32"], [emailHash])
    );
    return { emailHash, claimCode };
  }

  beforeEach(async function () {
    [owner, manager1, student1, student2, other] = await ethers.getSigners();
    systemAddress = owner.address;

    BarToken = await ethers.getContractFactory("BarToken");
    barToken = await BarToken.deploy(systemAddress);
    await barToken.waitForDeployment();
  });

  describe("Deployment", function () {
    it("Should have correct name and symbol", async function () {
      expect(await barToken.name()).to.equal("Barcelona Fan Token");
      expect(await barToken.symbol()).to.equal("BAR");
    });

    it("Should have 18 decimals", async function () {
      expect(await barToken.decimals()).to.equal(18);
    });

    it("Should set owner correctly", async function () {
      expect(await barToken.owner()).to.equal(owner.address);
    });

    it("Initial supply should be 0", async function () {
      expect(await barToken.totalSupply()).to.equal(0);
    });
  });

  describe("Manager", function () {
    it("Owner can add manager and manager receives 500 BAR", async function () {
      await expect(barToken.addManager(manager1.address))
        .to.emit(barToken, "ManagerAdded")
        .withArgs(manager1.address, ethers.parseEther("500"));

      expect(await barToken.balanceOf(manager1.address)).to.equal(
        ethers.parseEther("500")
      );
      expect(await barToken.managers(manager1.address)).to.be.true;
    });

    it("Cannot add same manager twice", async function () {
      await barToken.addManager(manager1.address);
      await expect(
        barToken.addManager(manager1.address)
      ).to.be.revertedWithCustomError(barToken, "AlreadyManager");
    });

    it("Non-owner cannot add manager", async function () {
      await expect(
        barToken.connect(student1).addManager(manager1.address)
      ).to.be.revertedWithCustomError(barToken, "OwnableUnauthorizedAccount");
    });

    it("Cannot add zero address as manager", async function () {
      await expect(
        barToken.addManager(ethers.ZeroAddress)
      ).to.be.revertedWithCustomError(barToken, "ZeroAddress");
    });
  });

  describe("Claim", function () {
    it("Student can claim 100 BAR with valid code", async function () {
      const { emailHash, claimCode } = getClaimData("at160508@actvn.edu.vn");

      await expect(
        barToken.connect(student1).claim(emailHash, claimCode)
      )
        .to.emit(barToken, "TokenClaimed")
        .withArgs(student1.address, emailHash, ethers.parseEther("100"));

      expect(await barToken.balanceOf(student1.address)).to.equal(
        ethers.parseEther("100")
      );
      expect(await barToken.claimedEmails(emailHash)).to.be.true;
    });

    it("Cannot claim with invalid code", async function () {
      const { emailHash } = getClaimData("at160508@actvn.edu.vn");
      const fakeCode = ethers.keccak256(ethers.toUtf8Bytes("FAKE_CODE"));

      await expect(
        barToken.connect(student1).claim(emailHash, fakeCode)
      ).to.be.revertedWithCustomError(barToken, "InvalidClaimCode");
    });

    it("Each email can only claim once", async function () {
      const { emailHash, claimCode } = getClaimData("at160508@actvn.edu.vn");

      await barToken.connect(student1).claim(emailHash, claimCode);

      // Cùng email, ví khác → vẫn bị block
      await expect(
        barToken.connect(student2).claim(emailHash, claimCode)
      ).to.be.revertedWithCustomError(barToken, "EmailAlreadyClaimed");
    });

    it("Different emails can both claim", async function () {
      const a = getClaimData("at160508@actvn.edu.vn");
      const b = getClaimData("at160543@actvn.edu.vn");

      await barToken.connect(student1).claim(a.emailHash, a.claimCode);
      await barToken.connect(student2).claim(b.emailHash, b.claimCode);

      expect(await barToken.balanceOf(student1.address)).to.equal(
        ethers.parseEther("100")
      );
      expect(await barToken.balanceOf(student2.address)).to.equal(
        ethers.parseEther("100")
      );
    });

    it("isValidClaim view function works correctly", async function () {
      const { emailHash, claimCode } = getClaimData("at160508@actvn.edu.vn");
      const fakeCode = ethers.keccak256(ethers.toUtf8Bytes("FAKE"));

      expect(await barToken.isValidClaim(emailHash, claimCode)).to.be.true;
      expect(await barToken.isValidClaim(emailHash, fakeCode)).to.be.false;
    });
  });

  describe("Transfer", function () {
    it("Student can transfer BAR to other address", async function () {
      const { emailHash, claimCode } = getClaimData("at160508@actvn.edu.vn");
      await barToken.connect(student1).claim(emailHash, claimCode);

      await barToken
        .connect(student1)
        .transfer(other.address, ethers.parseEther("30"));

      expect(await barToken.balanceOf(student1.address)).to.equal(
        ethers.parseEther("70")
      );
      expect(await barToken.balanceOf(other.address)).to.equal(
        ethers.parseEther("30")
      );
    });

    it("Cannot transfer more than balance", async function () {
      const { emailHash, claimCode } = getClaimData("at160508@actvn.edu.vn");
      await barToken.connect(student1).claim(emailHash, claimCode);

      await expect(
        barToken.connect(student1).transfer(other.address, ethers.parseEther("200"))
      ).to.be.revertedWithCustomError(barToken, "ERC20InsufficientBalance");
    });
  });
});
