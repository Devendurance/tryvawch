// SPDX-License-Identifier: MIT
pragma solidity 0.8.24;

import {Ownable} from "@openzeppelin/contracts/access/Ownable.sol";

/// @title VawchVendorRegistry
/// @notice Vendor payout addresses with a 48-hour cool-off on changes.
contract VawchVendorRegistry is Ownable {
    uint64 public constant COOL_OFF = 48 hours;

    error VendorNotActive();
    error SameAddress();
    error NoPendingChange();
    error CoolOffActive();

    struct Vendor {
        address payee;
        bytes32 identityHash;
        uint64 changeRequestedAt;
        address pendingPayee;
        bool active;
    }

    mapping(bytes32 => Vendor) public vendors;

    event VendorSet(bytes32 indexed vendorId, address payee, bytes32 identityHash);
    event AddressChangeRequested(
        bytes32 indexed vendorId,
        address oldPayee,
        address newPayee,
        uint64 activateAfter
    );
    event AddressActivated(bytes32 indexed vendorId, address payee);

    constructor(address owner_) Ownable(owner_) {}

    function setVendor(
        bytes32 vendorId,
        address payee,
        bytes32 identityHash
    ) external onlyOwner {
        vendors[vendorId] = Vendor({
            payee: payee,
            identityHash: identityHash,
            changeRequestedAt: 0,
            pendingPayee: address(0),
            active: true
        });
        emit VendorSet(vendorId, payee, identityHash);
    }

    function requestAddressChange(bytes32 vendorId, address newPayee) external onlyOwner {
        Vendor storage vendor = vendors[vendorId];
        if (!vendor.active) revert VendorNotActive();
        if (newPayee == vendor.payee) revert SameAddress();

        vendor.pendingPayee = newPayee;
        vendor.changeRequestedAt = uint64(block.timestamp);

        emit AddressChangeRequested(
            vendorId,
            vendor.payee,
            newPayee,
            uint64(block.timestamp) + COOL_OFF
        );
    }

    function activateAddress(bytes32 vendorId) external onlyOwner {
        Vendor storage vendor = vendors[vendorId];
        if (vendor.pendingPayee == address(0)) revert NoPendingChange();
        if (block.timestamp < uint256(vendor.changeRequestedAt) + COOL_OFF) revert CoolOffActive();

        vendor.payee = vendor.pendingPayee;
        vendor.pendingPayee = address(0);
        vendor.changeRequestedAt = 0;

        emit AddressActivated(vendorId, vendor.payee);
    }

    function isPayable(bytes32 vendorId) external view returns (bool) {
        Vendor storage vendor = vendors[vendorId];
        return vendor.active && vendor.pendingPayee == address(0);
    }
}
