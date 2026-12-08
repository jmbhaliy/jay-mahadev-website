
require("dotenv").config();

const fs = require("fs");
const path = require("path");
const { connectDB, getDB, getClient } = require("./database");

async function backupMongoDB() {
    try {
        console.log("Connecting to MongoDB...");

        await connectDB();

        const db = getDB();

        const backupFolder = path.join(__dirname, "BACKUPS");

        if (!fs.existsSync(backupFolder)) {
            fs.mkdirSync(backupFolder, { recursive: true });
        }

        const collections = [
            "products",
            "orders",
            "order_history"
        ];

        const timestamp = new Date()
            .toISOString()
            .replace(/[:.]/g, "-");

        for (const collectionName of collections) {
            const documents = await db
                .collection(collectionName)
                .find({})
                .toArray();

            const filePath = path.join(
                backupFolder,
                `${collectionName}-${timestamp}.json`
            );

            fs.writeFileSync(
                filePath,
                JSON.stringify(documents, null, 2),
                "utf8"
            );

            console.log(
                `${collectionName}: ${documents.length} documents backed up.`
            );
        }

        console.log("--------------------------------");
        console.log("MONGODB BACKUP COMPLETED!");
        console.log("Backup Folder:", backupFolder);
        console.log("--------------------------------");

    } catch (error) {
        console.error("BACKUP FAILED:", error.message);
        process.exitCode = 1;

    } finally {
        try {
            const client = getClient();
            await client.close();
        } catch (error) {
            // Connection may not have been established.
        }
    }
}

backupMongoDB();
