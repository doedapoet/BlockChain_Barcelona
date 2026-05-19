// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC20/IERC20.sol";

/**
 * @title Voting - Barcelona Fan Voting System
 * @author Your Name - KMA
 * @notice Hợp đồng vote cho fan Barcelona, sử dụng BAR token làm voting power
 *
 * RULES:
 * - Chỉ holder BAR (balance > 0) mới vote được
 * - Cần >= 500 BAR mới tạo được proposal
 * - 1 BAR = 1 vote weight (vote theo trọng số token)
 * - Mỗi ví chỉ vote 1 lần / 1 proposal
 * - Có deadline (kết thúc theo thời gian)
 * - Sau deadline có thể xem winning option
 *
 * SECURITY:
 * - require validation đầy đủ
 * - Không có function rút token (contract chỉ đọc balance)
 * - Snapshot voting power tại thời điểm vote (không cần snapshot trước)
 */
contract Voting {
    // ============= CONSTANTS =============

    /// @notice Số token tối thiểu để tạo proposal (500 BAR)
    uint256 public constant MIN_TOKEN_TO_PROPOSE = 500 * 10 ** 18;

    /// @notice Thời gian tối thiểu cho 1 proposal (1 giờ)
    uint256 public constant MIN_DURATION = 1 hours;

    /// @notice Thời gian tối đa (30 ngày)
    uint256 public constant MAX_DURATION = 30 days;

    // ============= STATE =============

    /// @notice Địa chỉ BAR token contract
    IERC20 public immutable barToken;

    /// @notice Tổng số proposal đã tạo
    uint256 public numberOfProposals;

    /// @notice Mapping proposalId → Proposal
    mapping(uint256 => Proposal) private proposals;

    // ============= STRUCTS =============

    struct VoteOption {
        string name; // Tên option (vd: "Pedri", "Áo đỏ", ...)
        uint256 voteWeight; // Tổng vote weight nhận được
    }

    struct Proposal {
        string title; // Tiêu đề proposal
        string description; // Mô tả
        address creator; // Người tạo
        uint256 endTime; // Thời gian kết thúc
        uint256 totalVoters; // Số người đã vote
        VoteOption[] options; // Danh sách option
        mapping(address => bool) hasVoted; // Đã vote chưa
        mapping(address => uint256) votedOption; // Voted option index
    }

    // ============= EVENTS =============

    event ProposalCreated(
        uint256 indexed proposalId,
        address indexed creator,
        string title,
        uint256 endTime,
        uint256 optionCount
    );

    event VoteCast(
        uint256 indexed proposalId,
        address indexed voter,
        uint256 optionIndex,
        uint256 weight
    );

    // ============= ERRORS =============

    error InsufficientBalance(uint256 required, uint256 actual);
    error InvalidOptionCount();
    error InvalidDuration();
    error EmptyTitle();
    error ProposalNotFound();
    error ProposalEnded();
    error ProposalStillActive();
    error AlreadyVoted();
    error InvalidOption();
    error NoVotesYet();

    // ============= CONSTRUCTOR =============

    constructor(address barTokenAddress) {
        require(barTokenAddress != address(0), "Zero address");
        barToken = IERC20(barTokenAddress);
    }

    // ============= CREATE PROPOSAL =============

    /**
     * @notice Tạo proposal mới. Cần giữ >= 500 BAR.
     * @param title Tiêu đề
     * @param description Mô tả
     * @param optionNames Mảng tên option (tối thiểu 2, tối đa 10)
     * @param duration Thời gian tính bằng giây
     */
    function createProposal(
        string calldata title,
        string calldata description,
        string[] calldata optionNames,
        uint256 duration
    ) external returns (uint256) {
        // Validate
        if (bytes(title).length == 0) revert EmptyTitle();
        if (optionNames.length < 2 || optionNames.length > 10) revert InvalidOptionCount();
        if (duration < MIN_DURATION || duration > MAX_DURATION) revert InvalidDuration();

        uint256 balance = barToken.balanceOf(msg.sender);
        if (balance < MIN_TOKEN_TO_PROPOSE) {
            revert InsufficientBalance(MIN_TOKEN_TO_PROPOSE, balance);
        }

        // Create
        uint256 proposalId = numberOfProposals;
        Proposal storage proposal = proposals[proposalId];

        proposal.title = title;
        proposal.description = description;
        proposal.creator = msg.sender;
        proposal.endTime = block.timestamp + duration;

        for (uint256 i = 0; i < optionNames.length; i++) {
            proposal.options.push(VoteOption({name: optionNames[i], voteWeight: 0}));
        }

        numberOfProposals++;

        emit ProposalCreated(proposalId, msg.sender, title, proposal.endTime, optionNames.length);

        return proposalId;
    }

    // ============= VOTE =============

    /**
     * @notice Vote cho 1 option của 1 proposal
     * @param proposalId ID proposal
     * @param optionIndex Index của option (0-based)
     *
     * @dev Voting power = số BAR đang giữ tại thời điểm vote.
     *      Vì vote 1 lần/proposal nên không bị "double-vote attack".
     */
    function vote(uint256 proposalId, uint256 optionIndex) external {
        if (proposalId >= numberOfProposals) revert ProposalNotFound();

        Proposal storage proposal = proposals[proposalId];

        if (block.timestamp >= proposal.endTime) revert ProposalEnded();
        if (proposal.hasVoted[msg.sender]) revert AlreadyVoted();
        if (optionIndex >= proposal.options.length) revert InvalidOption();

        uint256 weight = barToken.balanceOf(msg.sender);
        if (weight == 0) revert InsufficientBalance(1, 0);

        // Update state
        proposal.hasVoted[msg.sender] = true;
        proposal.votedOption[msg.sender] = optionIndex;
        proposal.options[optionIndex].voteWeight += weight;
        proposal.totalVoters++;

        emit VoteCast(proposalId, msg.sender, optionIndex, weight);
    }

    // ============= VIEW FUNCTIONS =============

    /**
     * @notice Xem thông tin cơ bản 1 proposal
     */
    function getProposal(uint256 proposalId)
        external
        view
        returns (
            string memory title,
            string memory description,
            address creator,
            uint256 endTime,
            uint256 totalVoters,
            uint256 optionCount,
            bool isEnded
        )
    {
        if (proposalId >= numberOfProposals) revert ProposalNotFound();
        Proposal storage p = proposals[proposalId];
        return (
            p.title,
            p.description,
            p.creator,
            p.endTime,
            p.totalVoters,
            p.options.length,
            block.timestamp >= p.endTime
        );
    }

    /**
     * @notice Xem tất cả options của 1 proposal
     */
    function getOptions(uint256 proposalId) external view returns (VoteOption[] memory) {
        if (proposalId >= numberOfProposals) revert ProposalNotFound();
        return proposals[proposalId].options;
    }

    /**
     * @notice Check 1 ví đã vote proposal này chưa
     */
    function hasVoted(uint256 proposalId, address voter) external view returns (bool) {
        if (proposalId >= numberOfProposals) revert ProposalNotFound();
        return proposals[proposalId].hasVoted[voter];
    }

    /**
     * @notice Xem ví đã vote option nào (chỉ valid nếu hasVoted == true)
     */
    function getVotedOption(uint256 proposalId, address voter) external view returns (uint256) {
        if (proposalId >= numberOfProposals) revert ProposalNotFound();
        require(proposals[proposalId].hasVoted[voter], "Has not voted");
        return proposals[proposalId].votedOption[voter];
    }

    /**
     * @notice Lấy option thắng cuộc sau khi hết hạn
     * @return winningIndex Index của option thắng (nếu hòa thì lấy index thấp nhất)
     * @return winningWeight Vote weight của option thắng
     */
    function getWinningOption(uint256 proposalId)
        external
        view
        returns (uint256 winningIndex, uint256 winningWeight)
    {
        if (proposalId >= numberOfProposals) revert ProposalNotFound();
        Proposal storage proposal = proposals[proposalId];

        if (block.timestamp < proposal.endTime) revert ProposalStillActive();
        if (proposal.totalVoters == 0) revert NoVotesYet();

        winningIndex = 0;
        winningWeight = proposal.options[0].voteWeight;

        for (uint256 i = 1; i < proposal.options.length; i++) {
            if (proposal.options[i].voteWeight > winningWeight) {
                winningWeight = proposal.options[i].voteWeight;
                winningIndex = i;
            }
        }
    }

    /**
     * @notice Lấy số giây còn lại của proposal (0 nếu đã hết)
     */
    function getTimeLeft(uint256 proposalId) external view returns (uint256) {
        if (proposalId >= numberOfProposals) revert ProposalNotFound();
        uint256 endTime = proposals[proposalId].endTime;
        if (block.timestamp >= endTime) return 0;
        return endTime - block.timestamp;
    }
}
