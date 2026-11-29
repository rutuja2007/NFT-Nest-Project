// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC721/extensions/ERC721URIStorage.sol";
import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/utils/cryptography/ECDSA.sol";

contract NFTCollection is ERC721URIStorage, Ownable {
    using ECDSA for bytes32;

    uint256 private _tokenIds;
    address public signerAddress;

    constructor(address _signer) ERC721("NFTNest Collection", "NEST") Ownable(msg.sender) {
        signerAddress = _signer;
    }

    struct NFTVoucher {
        uint256 tokenId;
        uint256 price;
        string uri;
        bytes signature;
    }

    mapping(uint256 => bool) public redeemed;

    function redeem(address buyer, NFTVoucher calldata voucher) public payable {
        require(!redeemed[voucher.tokenId], "Voucher already redeemed");
        require(msg.value >= voucher.price, "Insufficient payment");
        require(_verify(voucher), "Invalid or unauthorized signature");

        redeemed[voucher.tokenId] = true;
        _mint(buyer, voucher.tokenId);
        _setTokenURI(voucher.tokenId, voucher.uri);

        payable(owner()).transfer(msg.value);
    }

    function mint(address to, string memory _tokenURI) public returns (uint256) {
        _tokenIds++;
        uint256 newItemId = _tokenIds;
        _mint(to, newItemId);
        _setTokenURI(newItemId, _tokenURI);
        return newItemId;
    }

    function _verify(NFTVoucher calldata voucher) internal view returns (bool) {
        // Build Ethereum Signed Message hash manually
        bytes memory encoded = abi.encodePacked(voucher.tokenId, voucher.price, voucher.uri);
        bytes32 messageHash = keccak256(encoded);
        bytes32 ethSignedMessageHash = keccak256(
            abi.encodePacked("\x19Ethereum Signed Message:\n32", messageHash)
        );

        address recovered = ECDSA.recover(ethSignedMessageHash, voucher.signature);
        return recovered == signerAddress;
    }

    function setSigner(address newSigner) external onlyOwner {
        signerAddress = newSigner;
    }

    /**
     * @dev Burns `tokenId`. See {ERC721-_burn}.
     * Requirements:
     * - The caller must own `tokenId` or be an approved operator.
     */
    function burn(uint256 tokenId) public {
        require(ownerOf(tokenId) == msg.sender, "Caller is not the owner");
        _burn(tokenId);
    }
}
