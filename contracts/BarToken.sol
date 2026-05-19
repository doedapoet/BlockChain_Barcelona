// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC20/ERC20.sol";
import "@openzeppelin/contracts/access/Ownable.sol";

/**
 * @title BarToken - FC Barcelona Fan Token
 * @author Your Name - KMA
 * @notice Token ERC20 đại diện cho fan của FC Barcelona
 * @dev Sinh viên KMA (email @actvn.edu.vn) có thể claim 100 BAR.
 *      Manager được owner add nhận 500 BAR.
 *
 * SECURITY NOTES:
 * - Sử dụng OpenZeppelin v5 (đã audit, an toàn)
 * - Ownable pattern để hạn chế quyền add manager
 * - keccak256 hash để verify claim code (off-chain → on-chain)
 * - Mỗi email chỉ claim 1 lần (mapping emailHash → bool)
 * - Decimals mặc định = 18 (giống ETH)
 */
contract BarToken is ERC20, Ownable {
    // ============= STATE VARIABLES =============

    /// @notice Lưu các địa chỉ đã được add làm manager
    mapping(address => bool) public managers;

    /// @notice Lưu các email đã claim (dạng hash để bảo mật)
    mapping(bytes32 => bool) public claimedEmails;

    /// @notice Địa chỉ hệ thống (backend) - để mở rộng tương lai
    address private _systemAddress;

    /// @notice Số lượng token mỗi sinh viên claim được (100 BAR)
    uint256 public constant STUDENT_CLAIM_AMOUNT = 100 * 10 ** 18;

    /// @notice Số lượng token mỗi manager nhận (500 BAR)
    uint256 public constant MANAGER_AMOUNT = 500 * 10 ** 18;

    // ============= EVENTS =============

    /// @notice Bắn ra khi có manager mới được add
    event ManagerAdded(address indexed manager, uint256 amount);

    /// @notice Bắn ra khi sinh viên claim thành công
    event TokenClaimed(address indexed claimer, bytes32 emailHash, uint256 amount);

    /// @notice Bắn ra khi đổi system address
    event SystemAddressUpdated(address indexed oldAddress, address indexed newAddress);

    // ============= ERRORS =============

    error AlreadyManager();
    error EmailAlreadyClaimed();
    error InvalidClaimCode();
    error ZeroAddress();

    // ============= CONSTRUCTOR =============

    /**
     * @param systemAddress_ Địa chỉ hệ thống quản lý (backend)
     * @dev Owner = msg.sender (người deploy)
     */
    constructor(address systemAddress_)
        ERC20("Barcelona Fan Token", "BAR")
        Ownable(msg.sender)
    {
        if (systemAddress_ == address(0)) revert ZeroAddress();
        _systemAddress = systemAddress_;
    }

    // ============= MANAGER FUNCTIONS =============

    /**
     * @notice Owner add một địa chỉ làm manager + mint 500 BAR
     * @param _address Địa chỉ ví được add
     * @dev Chỉ owner gọi được. Mỗi address chỉ add 1 lần.
     */
    function addManager(address _address) external onlyOwner {
        if (_address == address(0)) revert ZeroAddress();
        if (managers[_address]) revert AlreadyManager();

        managers[_address] = true;
        _mint(_address, MANAGER_AMOUNT);

        emit ManagerAdded(_address, MANAGER_AMOUNT);
    }

    // ============= CLAIM FUNCTIONS =============

    /**
     * @notice Sinh viên claim 100 BAR khi cung cấp emailHash + claimCode hợp lệ
     * @param emailHash keccak256 hash của email (do frontend tính trước)
     * @param claimCode Mã claim (do backend sinh và gửi qua email)
     *
     * LOGIC:
     * - Frontend tính: emailHash = keccak256(email)
     * - Backend tính: claimCode = keccak256(emailHash)
     * - Contract verify: keccak256(emailHash) == claimCode
     *
     * @dev Mỗi email chỉ claim 1 lần (kể cả từ địa chỉ ví khác).
     */
    function claim(bytes32 emailHash, bytes32 claimCode) external {
        if (!_isValidClaim(emailHash, claimCode)) revert InvalidClaimCode();
        if (claimedEmails[emailHash]) revert EmailAlreadyClaimed();

        claimedEmails[emailHash] = true;
        _mint(msg.sender, STUDENT_CLAIM_AMOUNT);

        emit TokenClaimed(msg.sender, emailHash, STUDENT_CLAIM_AMOUNT);
    }

    /**
     * @notice Verify claim code có hợp lệ không
     * @dev Internal pure function - không tốn gas khi gọi view
     */
    function _isValidClaim(bytes32 emailHash, bytes32 claimCode) internal pure returns (bool) {
        return keccak256(abi.encodePacked(emailHash)) == claimCode;
    }

    /**
     * @notice Public view function để frontend check trước khi gọi claim
     */
    function isValidClaim(bytes32 emailHash, bytes32 claimCode) external pure returns (bool) {
        return _isValidClaim(emailHash, claimCode);
    }

    // ============= ADMIN FUNCTIONS =============

    /**
     * @notice Owner đổi địa chỉ hệ thống (backend)
     */
    function setSystemAddress(address newAddress) external onlyOwner {
        if (newAddress == address(0)) revert ZeroAddress();
        address oldAddress = _systemAddress;
        _systemAddress = newAddress;
        emit SystemAddressUpdated(oldAddress, newAddress);
    }

    /**
     * @notice Xem địa chỉ hệ thống hiện tại
     */
    function getSystemAddress() external view returns (address) {
        return _systemAddress;
    }
}
