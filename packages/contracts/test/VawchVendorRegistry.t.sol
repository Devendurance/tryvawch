// SPDX-License-Identifier: MIT
pragma solidity 0.8.24;

import {Test} from "forge-std/Test.sol";
import {VawchVendorRegistry} from "../src/VawchVendorRegistry.sol";

contract VawchVendorRegistryTest is Test {
    VawchVendorRegistry internal registry;
    address internal owner = address(0xA11CE);

    bytes32 internal vendorId = keccak256("acme");
    address internal payee = address(0x1001);
    address internal nextPayee = address(0x1002);

    function setUp() public {
        registry = new VawchVendorRegistry(owner);
        vm.prank(owner);
        registry.setVendor(vendorId, payee, keccak256("identity"));
    }

    function testVendorIsPayableInitially() public {
        assertTrue(registry.isPayable(vendorId));
    }

    function testAddressChangeCoolOff() public {
        vm.prank(owner);
        registry.requestAddressChange(vendorId, nextPayee);

        assertFalse(registry.isPayable(vendorId));

        vm.prank(owner);
        vm.expectRevert(VawchVendorRegistry.CoolOffActive.selector);
        registry.activateAddress(vendorId);

        vm.warp(block.timestamp + 48 hours + 1);

        vm.prank(owner);
        registry.activateAddress(vendorId);

        assertTrue(registry.isPayable(vendorId));

        (address currentPayee, , , , ) = registry.vendors(vendorId);
        assertEq(currentPayee, nextPayee);
    }

    function testOnlyOwnerCanSetVendor() public {
        vm.prank(address(0xBAD));
        vm.expectRevert();
        registry.setVendor(keccak256("other"), payee, bytes32(0));
    }
}
