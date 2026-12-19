import express from "express";
import mqtt from "mqtt";
import { ethers } from "ethers";
import { createHash } from "node:crypto";
import fs from "node:fs";

const app = express();
app.use(express.json({ limit: "16kb" }));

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

const recordsFile = "records.json";

const records = fs.existsSync(recordsFile)
    ? JSON.parse(fs.readFileSync(recordsFile, "utf8"))
    : [];

function hashData(data) {
    return "0x" + createHash("sha256")
        .update(JSON.stringify(data))
        .digest("hex");
}

const client = await mqtt.connectAsync(
    "mqtt://127.0.0.1:1883"
);

let queue = Promise.resolve();

client.on("message", (topic, message) => {
    if (topic !== "restaurant/inventory") return;

    queue = queue.then(async () => {
        const data = JSON.parse(message.toString());

        if (
            typeof data.stok !== "number" ||
            !Number.isFinite(data.stok) ||
            data.stok < 0 ||
            typeof data.kode !== "string" ||
            typeof data.bahan !== "string" ||
            typeof data.satuan !== "string" ||
            typeof data.waktu !== "string"
        ) {
            throw new Error("Data sensor tidak valid");
        }

        const dataHash = hashData(data);

        const tx = await contract.storeData(dataHash);
        const receipt = await tx.wait();

        const event = receipt.logs
            .map(log => contract.interface.parseLog(log))
            .find(log => log?.name === "StockRecorded");

        if (!event) {
            throw new Error("Event blockchain tidak ditemukan");
        }

        const record = {
            id: event.args[0].toString(),
            data: data,
            dataHash: dataHash,
            transactionHash: tx.hash,
            contractAddress: deployment.address
        };

        records.push(record);

        fs.writeFileSync(
            recordsFile,
            JSON.stringify(records, null, 2)
        );

        console.log("Data sensor diterima:", data);
        console.log("SHA256:", dataHash);
        console.log("Transaction Hash:", tx.hash);
        console.log("Data tersimpan ke blockchain!");

    }).catch(error => {
        console.error("Error:", error.message);
    });
});

await client.subscribeAsync(
    "restaurant/inventory",
    { qos: 1 }
);

async function verifyRecord(record, data) {
    if (record.contractAddress !== deployment.address) {
        return false;
    }

    try {
        return await contract.verifyData(
            record.id,
            hashData(data)
        );
    } catch {
        return false;
    }
}

app.get("/api/records", async (req, res) => {
    const result = await Promise.all(
        records.map(async record => ({
            ...record,
            verified: await verifyRecord(
                record, record.data
            )
        }))
    );

    res.json(result);
});

app.post("/api/verify/:id", async (req, res) => {
    const record = records.find(
        item => item.id === req.params.id
    );

    if (!record) {
        return res.status(404).json({
            error: "Record tidak ditemukan"
        });
    }

    const stok = req.body.stok;

    if (
        typeof stok !== "number" ||
        !Number.isFinite(stok) ||
        stok < 0
    ) {
        return res.status(400).json({
            error: "Stok tidak valid"
        });
    }

    const modifiedData = {
        ...record.data,
        stok: stok
    };

    res.json({
        verified: await verifyRecord(
            record, modifiedData
        )
    });
});

app.get("/", (req, res) => {
    res.sendFile("index.html", {
        root: process.cwd()
    });
});

for (const file of [
    "style.css",
    "app.js",
    "blockchain.js"
]) {
    app.get("/" + file, (req, res) => {
        res.sendFile(file, {
            root: process.cwd()
        });
    });
}

app.listen(3000, "127.0.0.1", () => {
    console.log("Backend berhasil dijalankan!");
    console.log("MQTT Subscriber connected!");
    console.log("API: http://127.0.0.1:3000/api/records");
});