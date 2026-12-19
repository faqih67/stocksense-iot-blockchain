import mqtt from "mqtt";

const client = await mqtt.connectAsync(
    "mqtt://127.0.0.1:1883"
);

const stok = Number(process.argv[2] ?? 25);

if (!Number.isFinite(stok) || stok < 0) {
    console.error("Jumlah stok tidak valid");
    await client.endAsync();
    process.exit(1);
}

const data = {
    kode: "BM004",
    bahan: "Beras",
    stok: stok,
    satuan: "kg",
    waktu: new Date().toISOString()
};

await client.publishAsync(
    "restaurant/inventory",
    JSON.stringify(data),
    { qos: 1 }
);

console.log("Data sensor berhasil dikirim:");
console.log(data);

await client.endAsync();