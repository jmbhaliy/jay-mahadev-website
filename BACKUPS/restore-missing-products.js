
require("dotenv").config({
    path: require("path").join(__dirname, "../.env")
});

const fs = require("fs");
const path = require("path");
const { connectDB, getDB, getClient } = require("../database");

async function restoreMissingProducts() {
    let client;

    try {
        const backupFile = path.join(
            __dirname,
            "products-2026-12-06T14-12-53-268Z.json"
        );

        if (!fs.existsSync(backupFile)) {
            throw new Error("Backup file not found.");
        }

        const backupProducts = JSON.parse(
            fs.readFileSync(backupFile, "utf8")
        );

        if (!Array.isArray(backupProducts)) {
            throw new Error("Invalid backup file.");
        }

        await connectDB();

        const db = getDB();
        client = getClient();

        const collection = db.collection("products");

        const currentProducts = await collection.find({}).toArray();

        const currentIds = new Set(
            currentProducts.map(p => String(p.id))
        );

        const missingProducts = backupProducts.filter(
            p => p && p.id && !currentIds.has(String(p.id))
        );

        console.log("Current Products:", currentProducts.length);
        console.log("Missing Products:", missingProducts.length);

        if (missingProducts.length === 0) {
            console.log("No missing products to restore.");
            return;
        }

        const productsToInsert = missingProducts.map(
            ({ _id, ...product }) => product
        );

        const result = await collection.insertMany(productsToInsert);

        console.log("RESTORE SUCCESSFUL!");
        console.log("Products Restored:", result.insertedCount);

        const finalProducts = await collection.find({}).toArray();

        console.log("Total Products Now:", finalProducts.length);
        console.log(
            "Product Names:",
            finalProducts.map(p => p.name)
        );

    } catch (error) {
        console.error("RESTORE FAILED:", error.message);
        process.exitCode = 1;

    } finally {
        if (client) {
            await client.close();
        }
    }
}

restoreMissingProducts();
