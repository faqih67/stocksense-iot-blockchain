import { ethers } from "ethers";
import { createHash } from "node:crypto";
import fs from "node:fs";

async function main() {
    const provider = new ethers.JsonRpcProvider(
        "http://127.0.0.1:8545"
    );

    const signer = await provider.getSigner(0);

    const deployment = JSON.parse(
        fs.readFileSync("deployment.json", "utf8")
    );

    const artifact = JSON.parse(
        fs.readFileSync(
            "./artifacts/contracts/Inventory.sol/Inventory.json",
            "utf8"
        )
    );

    const contract = new ethers.Contract(
        deployment.address,
        artifact.abi,
        signer
    );

    function hashData(data) {
        return "0x" + createHash("sha256")
            .update(JSON.stringify(data))
            .digest("hex");
    }

    const data = {
        bahan: "Beras",
        stok: 25,
        satuan: "kg"
    };

    const hash = hashData(data);
    const id = await contract.getTotalRecords();

    console.log("Data asli:", data);
    console.log("SHA256 Hash:", hash);

    const tx = await contract.storeData(hash);
    await tx.wait();

    console.log("Transaction Hash:", tx.hash);

    const verified = await contract.verifyData(id, hash);

    console.log("Data asli valid:", verified);

    const modifiedData = {
        ...data,
        stok: 50
    };

    const modifiedHash = hashData(modifiedData);

    const modifiedVerified = await contract.verifyData(
        id,
        modifiedHash
    );

    console.log("Data yang diubah valid:", modifiedVerified);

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