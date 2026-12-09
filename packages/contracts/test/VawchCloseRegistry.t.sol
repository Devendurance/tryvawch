// SPDX-License-Identifier: MIT
pragma solidity 0.8.24;

import {Test} from "forge-std/Test.sol";
import {VawchCloseRegistry} from "../src/VawchCloseRegistry.sol";

contract VawchCloseRegistryTest is Test {
    VawchCloseRegistry internal registry;
    address internal owner = address(0xA11CE);

    bytes32 internal periodId = keccak256("2026-12");
    bytes32 internal leaf1 = keccak256("invoice-1");
    bytes32 internal leaf2 = keccak256("invoice-2");
    bytes32 internal root;

    function setUp() public {
        registry = new VawchCloseRegistry(owner);
        root = _hashPair(leaf1, leaf2);
    }

    function _hashPair(bytes32 a, bytes32 b) internal pure returns (bytes32) {
        return a <= b ? keccak256(abi.encodePacked(a, b)) : keccak256(abi.encodePacked(b, a));
    }

    function testAnchorAndVerify() public {
        vm.prank(owner);
        registry.anchorClose(periodId, root, 2, keccak256("metadata"));

        bytes32[] memory proof = new bytes32[](1);
        proof[0] = leaf2;

        assertTrue(registry.verifyLeaf(periodId, leaf1, proof));
    }

    function testTamperedLeafFails() public {
        vm.prank(owner);
        registry.anchorClose(periodId, root, 2, keccak256("metadata"));

        bytes32[] memory proof = new bytes32[](1);
        proof[0] = leaf2;

        assertFalse(registry.verifyLeaf(periodId, keccak256("tampered"), proof));
    }

    function testOnlyAnchorerCanAnchor() public {
        vm.prank(address(0xBAD));
        vm.expectRevert(VawchCloseRegistry.NotAnchorer.selector);
        registry.anchorClose(periodId, root, 2, keccak256("metadata"));
    }

    function testCannotAnchorTwice() public {
        vm.startPrank(owner);
        registry.anchorClose(periodId, root, 2, keccak256("metadata"));
        vm.expectRevert(VawchCloseRegistry.AlreadyAnchored.selector);
        registry.anchorClose(periodId, root, 2, keccak256("metadata"));
        vm.stopPrank();
    }

    function testAnchorerCanAnchor() public {
        address anchorer = address(0xBEEF);
        vm.prank(owner);
        registry.setAnchorer(anchorer, true);

        vm.prank(anchorer);
        registry.anchorClose(periodId, root, 2, keccak256("metadata"));

        assertEq(registry.roots(periodId), root);
    }
}
