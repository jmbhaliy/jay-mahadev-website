
const { MongoClient } = require("mongodb");

let client;
let db;

async function connectDB() {
    const uri = process.env.MONGODB_URI;

    if (!uri) {
        throw new Error("MONGODB_URI missing in .env file");
    }

    client = new MongoClient(uri);

    await client.connect();

    db = client.db("jaymahadev");

    await db.command({ ping: 1 });

    console.log("MONGODB ATLAS CONNECTED TO WEBSITE!");

    return db;
}

function getDB() {
    if (!db) {
        throw new Error("MongoDB is not connected yet");
    }

    return db;
}

function getClient() {
    if (!client) {
        throw new Error("MongoDB client is not connected");
    }

    return client;
}

module.exports = {
    connectDB,
    getDB,
    getClient
};
