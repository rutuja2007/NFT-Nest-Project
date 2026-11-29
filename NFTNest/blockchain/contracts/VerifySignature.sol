// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/utils/cryptography/ECDSA.sol";
import "@openzeppelin/contracts/utils/cryptography/MessageHashUtils.sol";

contract VerifySignature {
    using ECDSA for bytes32;
    using MessageHashUtils for bytes32;

    function getMessageHash(address _to, uint256 _amount) public pure returns (bytes32) {
        return keccak256(abi.encodePacked(_to, _amount));
    }

    function getEthSignedMessageHash(bytes32 _messageHash) public pure returns (bytes32) {
        return _messageHash.toEthSignedMessageHash();
    }

    function verify(address _signer, address _to, uint256 _amount, bytes memory signature)
        public
        pure
        returns (bool)
    {
        bytes32 messageHash = getMessageHash(_to, _amount);
        bytes32 ethSignedMessageHash = getEthSignedMessageHash(messageHash);
        return ethSignedMessageHash.recover(signature) == _signer;
    }
}

