import { createServer } from "node:net";
import { Aedes } from "aedes";

const broker = await Aedes.createBroker();
const server = createServer(broker.handle);

server.listen(1883, "127.0.0.1", () => {
    console.log("MQTT Broker berjalan!");
    console.log("mqtt://127.0.0.1:1883");
});

broker.on("clientReady", (client) => {
    console.log("Device connected:", client.id);
});

broker.on("publish", (packet, client) => {
    if (client && packet.topic === "restaurant/inventory") {
        console.log("Topic:", packet.topic);
        console.log("Data:", packet.payload.toString());
    }
});