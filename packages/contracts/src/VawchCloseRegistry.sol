// SPDX-License-Identifier: MIT
pragma solidity 0.8.24;

import {Ownable} from "@openzeppelin/contracts/access/Ownable.sol";

/// @title VawchCloseRegistry
/// @notice Anchors a Merkle root per close period and verifies individual leaves.
contract VawchCloseRegistry is Ownable {
    error NotAnchorer();
    error AlreadyAnchored();
    error EmptyRoot();

    mapping(bytes32 => bytes32) public roots;
    mapping(bytes32 => uint32) public leafCounts;
    mapping(bytes32 => bytes32) public metadataHashes;
    mapping(bytes32 => uint256) public anchoredAt;
    mapping(address => bool) public anchorers;

    event CloseAnchored(
        bytes32 indexed periodId,
        bytes32 root,
        uint32 leafCount,
        bytes32 metadataHash,
        uint256 timestamp
    );
    event AnchorerUpdated(address indexed anchorer, bool allowed);

    constructor(address owner_) Ownable(owner_) {}

    function setAnchorer(address anchorer, bool allowed) external onlyOwner {
        anchorers[anchorer] = allowed;
        emit AnchorerUpdated(anchorer, allowed);
    }

    function anchorClose(
        bytes32 periodId,
        bytes32 root,
        uint32 leafCount,
        bytes32 metadataHash
    ) external {
        if (msg.sender != owner() && !anchorers[msg.sender]) revert NotAnchorer();
        if (roots[periodId] != bytes32(0)) revert AlreadyAnchored();
        if (root == bytes32(0)) revert EmptyRoot();

        roots[periodId] = root;
        leafCounts[periodId] = leafCount;
        metadataHashes[periodId] = metadataHash;
        anchoredAt[periodId] = block.timestamp;

        emit CloseAnchored(periodId, root, leafCount, metadataHash, block.timestamp);
    }

    function verifyLeaf(
        bytes32 periodId,
        bytes32 leaf,
        bytes32[] calldata proof
    ) external view returns (bool) {
        bytes32 computed = leaf;
        for (uint256 i = 0; i < proof.length; i++) {
            bytes32 sibling = proof[i];
            if (computed <= sibling) {
                computed = keccak256(abi.encodePacked(computed, sibling));
            } else {
                computed = keccak256(abi.encodePacked(sibling, computed));
            }
        }
        return computed == roots[periodId];
    }
}
