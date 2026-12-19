# StockSense

IoT and Blockchain-Based Restaurant Inventory
Monitoring System.

## Features

- Food Inventory Management
- MQTT Sensor Simulation
- Automatic Low Stock Alerts
- SHA256 Data Hashing
- Solidity Smart Contract
- Hardhat Local Blockchain
- Blockchain Transaction Monitoring
- Data Integrity Verification

## Technologies

- HTML, CSS, JavaScript
- Node.js and Express.js
- MQTT.js and Aedes
- Ethers.js
- Solidity
- Hardhat
- SHA256

## Installation

git clone https://github.com/faqih67/stocksense-iot-blockchain.git

cd stocksense-iot-blockchain

npm.cmd ci

npx.cmd hardhat compile

## How to Run

Open four terminals in Visual Studio Code.

Terminal 1 - Local Blockchain:

npx.cmd hardhat node --hostname 127.0.0.1

Terminal 2 - Deploy Smart Contract and MQTT Broker:

node scripts/deploy.js

node broker.js

Terminal 3 - Backend:

node backend.js

Terminal 4 - IoT Sensor Simulation:

node simulator.js 30

node simulator.js 5

Open the dashboard:

http://127.0.0.1:3000

## Testing Results

- Original data verification: Passed
- Modified data detection: Passed
- Blockchain transaction recording: Passed
- Automatic stock monitoring: Passed
- Low stock notification: Passed

## Important Notes

This project is an academic local simulation.
Physical IoT devices and public blockchain
deployment are not required.

The system uses a local Hardhat blockchain.
When starting a fresh blockchain, back up
records.json outside the project folder and
redeploy the smart contract.

Do not expose this development system publicly.