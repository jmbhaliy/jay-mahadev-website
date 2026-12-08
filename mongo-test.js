
require("dotenv").config();

const { MongoClient } = require("mongodb");

const uri = process.env.MONGODB_URI;

async function testMongoDB() {
    const client = new MongoClient(uri);

    try {
        await client.connect();

        await client.db("admin").command({ ping: 1 });

        console.log("MONGODB ATLAS CONNECTED SUCCESSFULLY!");

    } catch (error) {
        console.log("MONGODB CONNECTION FAILED:");
        console.log(error.message);

    } finally {
        await client.close();
    }
}

testMongoDB();
