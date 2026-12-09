// SPDX-License-Identifier: MIT
pragma solidity 0.8.24;

import {IERC20} from "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import {SafeERC20} from "@openzeppelin/contracts/token/ERC20/utils/SafeERC20.sol";
import {ECDSA} from "@openzeppelin/contracts/utils/cryptography/ECDSA.sol";
import {EIP712} from "@openzeppelin/contracts/utils/cryptography/EIP712.sol";
import {Ownable} from "@openzeppelin/contracts/access/Ownable.sol";
import {ReentrancyGuard} from "@openzeppelin/contracts/utils/ReentrancyGuard.sol";
import {Pausable} from "@openzeppelin/contracts/utils/Pausable.sol";

/// @title VawchVault
/// @notice Holds tUSD8 and executes only signed, policy-checked payment intents.
contract VawchVault is EIP712, Ownable, ReentrancyGuard, Pausable {
    using SafeERC20 for IERC20;

    struct PaymentIntent {
        bytes32 intentHash;
        bytes32 invoiceHash;
        address payee;
        uint256 amount;
        uint256 expiresAt;
        bytes32 policyHash;
        bytes32 nonce;
    }

    bytes32 public constant PAYMENT_INTENT_TYPEHASH =
        keccak256(
            "PaymentIntent(bytes32 intentHash,bytes32 invoiceHash,address payee,uint256 amount,uint256 expiresAt,bytes32 policyHash,bytes32 nonce)"
        );

    error AlreadyExecuted();
    error Expired();
    error AmountZero();
    error OverPerTxCap();
    error OverDailyCap();
    error OverAutopilotCap();
    error StalePolicy();
    error PayeeNotAllowed();
    error NotApprover();
    error DuplicateApprover();
    error NotEnoughApprovals();
    error NotAgent();
    error BadApprovalCount();

    IERC20 public immutable token;

    bytes32 public policyHash;
    uint256 public perTxCap;
    uint256 public dailyCap;
    uint256 public autopilotCap;
    uint256 public requiredApprovals = 2;
    uint256 public spentToday;
    uint256 public dayStart;

    mapping(address => bool) public approvers;
    mapping(address => bool) public agents;
    mapping(address => bool) public allowedPayees;
    mapping(bytes32 => bool) public executed;

    event PaymentExecuted(
        bytes32 indexed intentHash,
        bytes32 indexed invoiceHash,
        address indexed payee,
        uint256 amount,
        address[] approvers,
        bytes32 policyHash
    );
    event AutopilotPaymentExecuted(
        bytes32 indexed intentHash,
        bytes32 indexed invoiceHash,
        address indexed payee,
        uint256 amount,
        address agent,
        bytes32 policyHash
    );
    event PolicyUpdated(
        bytes32 policyHash,
        uint256 perTxCap,
        uint256 dailyCap,
        uint256 autopilotCap,
        uint256 requiredApprovals
    );
    event ApproverUpdated(address indexed approver, bool allowed);
    event AgentUpdated(address indexed agent, bool allowed);
    event PayeeAllowed(address indexed payee, bool allowed);
    event Withdrawn(address indexed to, uint256 amount);

    constructor(address token_, address owner_) EIP712("VawchVault", "1") Ownable(owner_) {
        token = IERC20(token_);
        dayStart = block.timestamp;
    }

    function setPolicy(
        bytes32 policyHash_,
        uint256 perTxCap_,
        uint256 dailyCap_,
        uint256 autopilotCap_,
        uint256 requiredApprovals_
    ) external onlyOwner {
        if (requiredApprovals_ == 0 || requiredApprovals_ > 4) revert BadApprovalCount();
        policyHash = policyHash_;
        perTxCap = perTxCap_;
        dailyCap = dailyCap_;
        autopilotCap = autopilotCap_;
        requiredApprovals = requiredApprovals_;
        emit PolicyUpdated(policyHash_, perTxCap_, dailyCap_, autopilotCap_, requiredApprovals_);
    }

    function setApprover(address approver, bool allowed) external onlyOwner {
        approvers[approver] = allowed;
        emit ApproverUpdated(approver, allowed);
    }

    function setAgent(address agent, bool allowed) external onlyOwner {
        agents[agent] = allowed;
        emit AgentUpdated(agent, allowed);
    }

    function setPayeeAllowed(address payee, bool allowed) external onlyOwner {
        allowedPayees[payee] = allowed;
        emit PayeeAllowed(payee, allowed);
    }

    function pause() external onlyOwner {
        _pause();
    }

    function unpause() external onlyOwner {
        _unpause();
    }

    function executePayment(
        PaymentIntent calldata intent,
        bytes[] calldata approverSignatures
    ) external nonReentrant whenNotPaused {
        _validateIntent(intent);
        if (approverSignatures.length < requiredApprovals) revert NotEnoughApprovals();

        bytes32 digest = _hashTypedDataV4(_structHash(intent));
        address[] memory signers = new address[](approverSignatures.length);

        for (uint256 i = 0; i < approverSignatures.length; i++) {
            address signer = ECDSA.recover(digest, approverSignatures[i]);
            if (!approvers[signer]) revert NotApprover();
            for (uint256 j = 0; j < i; j++) {
                if (signers[j] == signer) revert DuplicateApprover();
            }
            signers[i] = signer;
        }

        _markExecuted(intent);
        token.safeTransfer(intent.payee, intent.amount);
        emit PaymentExecuted(
            intent.intentHash,
            intent.invoiceHash,
            intent.payee,
            intent.amount,
            signers,
            intent.policyHash
        );
    }

    function executeAutopilot(
        PaymentIntent calldata intent,
        bytes calldata agentSignature
    ) external nonReentrant whenNotPaused {
        _validateIntent(intent);
        if (intent.amount > autopilotCap) revert OverAutopilotCap();
        if (!allowedPayees[intent.payee]) revert PayeeNotAllowed();

        bytes32 digest = _hashTypedDataV4(_structHash(intent));
        address signer = ECDSA.recover(digest, agentSignature);
        if (!agents[signer]) revert NotAgent();

        _markExecuted(intent);
        token.safeTransfer(intent.payee, intent.amount);
        emit AutopilotPaymentExecuted(
            intent.intentHash,
            intent.invoiceHash,
            intent.payee,
            intent.amount,
            signer,
            intent.policyHash
        );
    }

    function withdraw(address to, uint256 amount) external onlyOwner {
        token.safeTransfer(to, amount);
        emit Withdrawn(to, amount);
    }

    function domainSeparator() external view returns (bytes32) {
        return _domainSeparatorV4();
    }

    function _validateIntent(PaymentIntent calldata intent) internal view {
        if (executed[intent.intentHash]) revert AlreadyExecuted();
        if (block.timestamp > intent.expiresAt) revert Expired();
        if (intent.amount == 0) revert AmountZero();
        if (intent.amount > perTxCap) revert OverPerTxCap();
        if (intent.policyHash != policyHash) revert StalePolicy();
        if (!allowedPayees[intent.payee]) revert PayeeNotAllowed();
        if (_spentToday() + intent.amount > dailyCap) revert OverDailyCap();
    }

    function _markExecuted(PaymentIntent calldata intent) internal {
        executed[intent.intentHash] = true;
        if (block.timestamp >= dayStart + 1 days) {
            dayStart = block.timestamp;
            spentToday = 0;
        }
        spentToday += intent.amount;
    }

    function _spentToday() internal view returns (uint256) {
        if (block.timestamp >= dayStart + 1 days) return 0;
        return spentToday;
    }

    function _structHash(PaymentIntent calldata intent) internal pure returns (bytes32) {
        return
            keccak256(
                abi.encode(
                    PAYMENT_INTENT_TYPEHASH,
                    intent.intentHash,
                    intent.invoiceHash,
                    intent.payee,
                    intent.amount,
                    intent.expiresAt,
                    intent.policyHash,
                    intent.nonce
                )
            );
    }
}
