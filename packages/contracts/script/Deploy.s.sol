// SPDX-License-Identifier: MIT
pragma solidity 0.8.24;

import {Script, console2} from "forge-std/Script.sol";
import {VawchVault} from "../src/VawchVault.sol";
import {VawchCloseRegistry} from "../src/VawchCloseRegistry.sol";
import {VawchVendorRegistry} from "../src/VawchVendorRegistry.sol";

contract Deploy is Script {
    function run() external {
        uint256 privateKey = vm.envUint("PRIVATE_KEY");
        address deployer = vm.addr(privateKey);
        address tusd8 = vm.envAddress("TUSD8_ADDRESS");

        vm.startBroadcast(privateKey);

        VawchVault vault = new VawchVault(tusd8, deployer);
        VawchCloseRegistry closeRegistry = new VawchCloseRegistry(deployer);
        VawchVendorRegistry vendorRegistry = new VawchVendorRegistry(deployer);

        vm.stopBroadcast();

        console2.log("deployer", deployer);
        console2.log("vault", address(vault));
        console2.log("closeRegistry", address(closeRegistry));
        console2.log("vendorRegistry", address(vendorRegistry));
    }
}
