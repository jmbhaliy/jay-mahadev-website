
require("dotenv").config();

const { MongoClient } = require("mongodb");
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");

const uri = process.env.MONGODB_URI;

const files = [
    {
        collection: "customers",
        file: "Customers/customers.json"
    },
    {
        collection: "products",
        file: "Products/products.json"
    },
    {
        collection: "orders",
        file: "Orders/orders.json"
    },
    {
        collection: "order_history",
        file: "Order History/history.json"
    }
];

function readRecords(filePath) {
    const content = fs.readFileSync(filePath, "utf8");
    const data = JSON.parse(content.replace(/^\uFEFF/, ""));

    if (Array.isArray(data)) {
        return data;
    }

    if (data && typeof data === "object") {
        const arrayValue = Object.values(data).find(
            value => Array.isArray(value)
        );

        return arrayValue || [data];
    }

    throw new Error("Invalid JSON data: " + filePath);
}

async function migrate() {
    if (!uri) {
        throw new Error("MONGODB_URI missing in .env");
    }

    const client = new MongoClient(uri);

    try {
        await client.connect();

        const db = client.db();

        console.log("MongoDB Connected!");

        for (const item of files) {
            const filePath = path.join(
                __dirname,
                "DATA",
                item.file
            );

            if (!fs.existsSync(filePath)) {
                throw new Error("File not found: " + item.file);
            }

            const records = readRecords(filePath);
            const collection = db.collection(item.collection);

            await collection.createIndex(
                { _migrationKey: 1 },
                { unique: true }
            );

            const operations = records.map((record, index) => {
                if (!record || typeof record !== "object" ||
                    Array.isArray(record)) {
                    throw new Error("Invalid record in " + item.file);
                }

                const sourceId = record.id ?? record._id;

                const hash = crypto
                    .createHash("sha256")
                    .update(JSON.stringify(record))
                    .digest("hex");

                const migrationKey = sourceId !== undefined
                    ? item.collection + ":" + String(sourceId)
                    : item.collection + ":" + index + ":" + hash;

                const {
                    _id,
                    _migrationKey,
                    ...cleanRecord
                } = record;

                return {
                    updateOne: {
                        filter: { _migrationKey: migrationKey },
                        update: {
                            $setOnInsert: {
                                ...cleanRecord,
                                _migrationKey: migrationKey
                            }
                        },
                        upsert: true
                    }
                };
            });

            if (operations.length > 0) {
                const result = await collection.bulkWrite(
                    operations,
                    { ordered: false }
                );

                console.log(
                    item.collection,
                    "Total:", records.length,
                    "Imported:", result.upsertedCount,
                    "Already present:", result.matchedCount
                );
            } else {
                console.log(item.collection, "No records found.");
            }
        }

        console.log("ALL FOUR DATA FILES MIGRATED!");

    } catch (error) {
        console.error("MIGRATION ERROR:", error.message);
        process.exitCode = 1;

    } finally {
        await client.close();
    }
}

migrate();
