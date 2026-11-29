// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/utils/cryptography/ECDSA.sol";

contract LazyMintVoucher {
    using ECDSA for bytes32;

    struct NFTVoucher {
        uint256 tokenId;
        uint256 price;
        string uri;
        bytes signature;
    }

    /// @notice Verifies that the voucher was signed by the expected signer
    /// @dev We build the "Ethereum Signed Message" hash manually to avoid using different overloads
    function verifyVoucher(
        NFTVoucher calldata voucher,
        address expectedSigner
    ) public pure returns (bool) {

        bytes memory encoded = abi.encodePacked(voucher.tokenId, voucher.price, voucher.uri);

        bytes32 hash = keccak256(encoded);

        bytes32 ethSignedMessageHash = keccak256(abi.encodePacked("\x19Ethereum Signed Message:\n32", hash));

        // 4) recover signer
        address recovered = ECDSA.recover(ethSignedMessageHash, voucher.signature);

        return recovered == expectedSigner;
    }
}
