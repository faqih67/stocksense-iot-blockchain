import { ethers } from "ethers";
import fs from "node:fs";

async function main() {
    const provider = new ethers.JsonRpcProvider(
        "http://127.0.0.1:8545"
    );

    const signer = await provider.getSigner(0);

    const artifact = JSON.parse(
        fs.readFileSync(
            "./artifacts/contracts/Inventory.sol/Inventory.json",
            "utf8"
        )
    );

    const factory = new ethers.ContractFactory(
        artifact.abi,
        artifact.bytecode,
        signer
    );

    console.log("Deploying Smart Contract...");

    const contract = await factory.deploy();
    await contract.waitForDeployment();

    const address = await contract.getAddress();

    fs.writeFileSync(
        "deployment.json",
        JSON.stringify({ address }, null, 2)
    );

    console.log("Deployment berhasil!");
    console.log("Contract Address:", address);

    console.log(
        "Total Records:",
        (await contract.getTotalRecords()).toString()
    );

    provider.destroy();
}

main().catch((error) => {
    console.error(error);
    process.exit(1);
});