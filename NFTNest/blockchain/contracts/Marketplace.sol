// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC721/IERC721.sol";
import "@openzeppelin/contracts/access/Ownable.sol";

contract Marketplace is Ownable {
    struct Listing {
        uint256 tokenId;
        address seller;
        uint256 price;
        bool sold;
    }

    IERC721 public nftCollection;
    uint256 public listingCount;
    mapping(uint256 => Listing) public listings;

    event NFTListed(uint256 indexed listingId, uint256 tokenId, address seller, uint256 price);
    event NFTSold(uint256 indexed listingId, address buyer, uint256 price);

    constructor(address _nftCollection) Ownable(msg.sender) {
        nftCollection = IERC721(_nftCollection);
    }

    function listNFT(uint256 tokenId, uint256 price) external {
        require(nftCollection.ownerOf(tokenId) == msg.sender, "You are not the owner");
        require(price > 0, "Price must be greater than zero");

        listingCount++;
        listings[listingCount] = Listing(tokenId, msg.sender, price, false);

        nftCollection.transferFrom(msg.sender, address(this), tokenId);

        emit NFTListed(listingCount, tokenId, msg.sender, price);
    }

    function buyNFT(uint256 listingId) external payable {
        Listing storage listing = listings[listingId];
        require(!listing.sold, "Already sold");
        require(msg.value >= listing.price, "Insufficient funds");

        listing.sold = true;

        payable(listing.seller).transfer(listing.price);
        nftCollection.transferFrom(address(this), msg.sender, listing.tokenId);

        emit NFTSold(listingId, msg.sender, listing.price);
    }

    function withdrawNFT(uint256 listingId) external {
        Listing storage listing = listings[listingId];
        require(listing.seller == msg.sender, "Not your listing");
        require(!listing.sold, "Already sold");

        nftCollection.transferFrom(address(this), msg.sender, listing.tokenId);
        listing.sold = true;
    }
}
