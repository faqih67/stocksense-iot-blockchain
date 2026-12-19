// SPDX-License-Identifier: MIT

pragma solidity ^0.8.28;

contract Inventory {

    address public owner;

    struct StockRecord {
        bytes32 dataHash;
        uint256 timestamp;
        address recordedBy;
    }

    StockRecord[] public records;

    event StockRecorded(
        uint256 indexed id,
        bytes32 dataHash,
        uint256 timestamp
    );

    constructor() {
        owner = msg.sender;
    }

    function storeData(bytes32 _dataHash) public {
        require(msg.sender == owner, "Unauthorized");

        records.push(
            StockRecord(
                _dataHash,
                block.timestamp,
                msg.sender
            )
        );

        emit StockRecorded(
            records.length - 1,
            _dataHash,
            block.timestamp
        );
    }

    function verifyData(
        uint256 _id,
        bytes32 _dataHash
    ) public view returns (bool) {
        return records[_id].dataHash == _dataHash;
    }

    function getTotalRecords()
        public view returns (uint256) {
        return records.length;
    }
}