// SPDX-License-Identifier: MIT
pragma solidity 0.8.24;

import {Test} from "forge-std/Test.sol";
import {VawchVault} from "../src/VawchVault.sol";
import {MockERC20} from "./mocks/MockERC20.sol";

contract VawchVaultTest is Test {
    MockERC20 internal token;
    VawchVault internal vault;

    address internal owner = address(0xA11CE);
    address internal payee = address(0x1001);
    address internal payee2 = address(0x1002);

    uint256 internal constant APPROVER1_KEY = 0xB0B;
    uint256 internal constant APPROVER2_KEY = 0xCAFE;
    uint256 internal constant AGENT_KEY = 0xD00D;

    address internal approver1;
    address internal approver2;
    address internal agent;

    bytes32 internal constant POLICY_HASH = keccak256("policy-v1");

    function setUp() public {
        token = new MockERC20();
        vault = new VawchVault(address(token), owner);

        approver1 = vm.addr(APPROVER1_KEY);
        approver2 = vm.addr(APPROVER2_KEY);
        agent = vm.addr(AGENT_KEY);

        vm.startPrank(owner);
        vault.setPolicy(POLICY_HASH, 100e6, 500e6, 10e6, 2);
        vault.setApprover(approver1, true);
        vault.setApprover(approver2, true);
        vault.setAgent(agent, true);
        vault.setPayeeAllowed(payee, true);
        vm.stopPrank();

        token.mint(address(vault), 1_000e6);
    }

    function _intent(
        bytes32 intentHash,
        uint256 amount,
        uint256 expiresAt
    ) internal view returns (VawchVault.PaymentIntent memory) {
        return
            VawchVault.PaymentIntent({
                intentHash: intentHash,
                invoiceHash: keccak256("invoice-1042"),
                payee: payee,
                amount: amount,
                expiresAt: expiresAt,
                policyHash: POLICY_HASH,
                nonce: keccak256("nonce-1")
            });
    }

    function _sign(
        uint256 key,
        VawchVault.PaymentIntent memory intent
    ) internal view returns (bytes memory) {
        bytes32 structHash = keccak256(
            abi.encode(
                vault.PAYMENT_INTENT_TYPEHASH(),
                intent.intentHash,
                intent.invoiceHash,
                intent.payee,
                intent.amount,
                intent.expiresAt,
                intent.policyHash,
                intent.nonce
            )
        );
        bytes32 digest = keccak256(
            abi.encodePacked("\x19\x01", vault.domainSeparator(), structHash)
        );
        (uint8 v, bytes32 r, bytes32 s) = vm.sign(key, digest);
        return abi.encodePacked(r, s, v);
    }

    function testExecutePaymentWithTwoApprovers() public {
        VawchVault.PaymentIntent memory intent = _intent(
            keccak256("intent-1"),
            10e6,
            block.timestamp + 1 hours
        );
        bytes[] memory signatures = new bytes[](2);
        signatures[0] = _sign(APPROVER1_KEY, intent);
        signatures[1] = _sign(APPROVER2_KEY, intent);

        vault.executePayment(intent, signatures);

        assertEq(token.balanceOf(payee), 10e6);
        assertTrue(vault.executed(intent.intentHash));
    }

    function testRejectsDuplicateIntent() public {
        VawchVault.PaymentIntent memory intent = _intent(
            keccak256("intent-2"),
            10e6,
            block.timestamp + 1 hours
        );
        bytes[] memory signatures = new bytes[](2);
        signatures[0] = _sign(APPROVER1_KEY, intent);
        signatures[1] = _sign(APPROVER2_KEY, intent);
        vault.executePayment(intent, signatures);

        vm.expectRevert(VawchVault.AlreadyExecuted.selector);
        vault.executePayment(intent, signatures);
    }

    function testRejectsSameApproverTwice() public {
        VawchVault.PaymentIntent memory intent = _intent(
            keccak256("intent-3"),
            10e6,
            block.timestamp + 1 hours
        );
        bytes[] memory signatures = new bytes[](2);
        signatures[0] = _sign(APPROVER1_KEY, intent);
        signatures[1] = _sign(APPROVER1_KEY, intent);

        vm.expectRevert(VawchVault.DuplicateApprover.selector);
        vault.executePayment(intent, signatures);
    }

    function testRejectsNonApprover() public {
        VawchVault.PaymentIntent memory intent = _intent(
            keccak256("intent-4"),
            10e6,
            block.timestamp + 1 hours
        );
        bytes[] memory signatures = new bytes[](2);
        signatures[0] = _sign(APPROVER1_KEY, intent);
        signatures[1] = _sign(0xBAD, intent);

        vm.expectRevert(VawchVault.NotApprover.selector);
        vault.executePayment(intent, signatures);
    }

    function testRejectsOverPerTxCap() public {
        VawchVault.PaymentIntent memory intent = _intent(
            keccak256("intent-5"),
            101e6,
            block.timestamp + 1 hours
        );
        bytes[] memory signatures = new bytes[](2);
        signatures[0] = _sign(APPROVER1_KEY, intent);
        signatures[1] = _sign(APPROVER2_KEY, intent);

        vm.expectRevert(VawchVault.OverPerTxCap.selector);
        vault.executePayment(intent, signatures);
    }

    function testRejectsOverDailyCap() public {
        vm.prank(owner);
        vault.setPolicy(POLICY_HASH, 100e6, 15e6, 10e6, 2);

        VawchVault.PaymentIntent memory first = _intent(
            keccak256("intent-6a"),
            10e6,
            block.timestamp + 1 hours
        );
        bytes[] memory firstSignatures = new bytes[](2);
        firstSignatures[0] = _sign(APPROVER1_KEY, first);
        firstSignatures[1] = _sign(APPROVER2_KEY, first);
        vault.executePayment(first, firstSignatures);

        VawchVault.PaymentIntent memory second = _intent(
            keccak256("intent-6b"),
            10e6,
            block.timestamp + 1 hours
        );
        bytes[] memory secondSignatures = new bytes[](2);
        secondSignatures[0] = _sign(APPROVER1_KEY, second);
        secondSignatures[1] = _sign(APPROVER2_KEY, second);

        vm.expectRevert(VawchVault.OverDailyCap.selector);
        vault.executePayment(second, secondSignatures);
    }

    function testRejectsExpiredIntent() public {
        VawchVault.PaymentIntent memory intent = _intent(
            keccak256("intent-7"),
            10e6,
            block.timestamp - 1
        );
        bytes[] memory signatures = new bytes[](2);
        signatures[0] = _sign(APPROVER1_KEY, intent);
        signatures[1] = _sign(APPROVER2_KEY, intent);

        vm.expectRevert(VawchVault.Expired.selector);
        vault.executePayment(intent, signatures);
    }

    function testRejectsStalePolicy() public {
        VawchVault.PaymentIntent memory intent = _intent(
            keccak256("intent-8"),
            10e6,
            block.timestamp + 1 hours
        );
        intent.policyHash = keccak256("old-policy");
        bytes[] memory signatures = new bytes[](2);
        signatures[0] = _sign(APPROVER1_KEY, intent);
        signatures[1] = _sign(APPROVER2_KEY, intent);

        vm.expectRevert(VawchVault.StalePolicy.selector);
        vault.executePayment(intent, signatures);
    }

    function testRejectsWhenPaused() public {
        vm.prank(owner);
        vault.pause();

        VawchVault.PaymentIntent memory intent = _intent(
            keccak256("intent-9"),
            10e6,
            block.timestamp + 1 hours
        );
        bytes[] memory signatures = new bytes[](2);
        signatures[0] = _sign(APPROVER1_KEY, intent);
        signatures[1] = _sign(APPROVER2_KEY, intent);

        vm.expectRevert();
        vault.executePayment(intent, signatures);
    }

    function testAutopilotRejectsUnallowlistedPayee() public {
        VawchVault.PaymentIntent memory intent = _intent(
            keccak256("intent-10"),
            5e6,
            block.timestamp + 1 hours
        );
        intent.payee = payee2;
        bytes memory signature = _sign(AGENT_KEY, intent);

        vm.expectRevert(VawchVault.PayeeNotAllowed.selector);
        vault.executeAutopilot(intent, signature);
    }

    function testAutopilotRejectsOverCap() public {
        VawchVault.PaymentIntent memory intent = _intent(
            keccak256("intent-11"),
            11e6,
            block.timestamp + 1 hours
        );
        bytes memory signature = _sign(AGENT_KEY, intent);

        vm.expectRevert(VawchVault.OverAutopilotCap.selector);
        vault.executeAutopilot(intent, signature);
    }

    function testAutopilotExecutes() public {
        VawchVault.PaymentIntent memory intent = _intent(
            keccak256("intent-12"),
            10e6,
            block.timestamp + 1 hours
        );
        bytes memory signature = _sign(AGENT_KEY, intent);

        vault.executeAutopilot(intent, signature);

        assertEq(token.balanceOf(payee), 10e6);
        assertTrue(vault.executed(intent.intentHash));
    }

    function testOnlyOwnerCanWithdraw() public {
        vm.prank(address(0xBAD));
        vm.expectRevert();
        vault.withdraw(address(0xBAD), 1e6);
    }
}
