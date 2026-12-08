
console.log("JAY MAHADEV NEW SERVER FILE LOADED");

require("dotenv").config();

const express = require("express");
const path = require("path");
const fs = require("fs");
const { connectDB, getDB, getClient } = require("./database");

const BACKUP_DIR = path.join(__dirname, "BACKUPS");

if (!fs.existsSync(BACKUP_DIR)) {
    fs.mkdirSync(BACKUP_DIR, { recursive: true });
}
// JAY MAHADEV BACKUP SYSTEM

function createBackup() {

    try {

        const backupData = {
            date: new Date().toISOString(),
            orders: JSON.parse(
                fs.readFileSync(
                    path.join(__dirname, "DATA", "Orders", "orders.json"),
                    "utf8"
                )
            ),
            products: JSON.parse(
                fs.readFileSync(
                    path.join(__dirname, "DATA", "Products", "products.json"),
                    "utf8"
                )
            )
        };

        const fileName =
            "backup_" + Date.now() + ".json";

        fs.writeFileSync(
            path.join(BACKUP_DIR, fileName),
            JSON.stringify(backupData, null, 2)
        );

        console.log("BACKUP CREATED:", fileName);

    } catch (error) {

        console.error("BACKUP ERROR:", error.message);

    }

}
// AUTOMATIC BACKUP EVERY 24 HOURS

createBackup();

setInterval(() => {
    createBackup();
}, 24 * 60 * 60 * 1000);
const session = require("express-session");
const bcrypt = require("bcryptjs");
const rateLimit = require("express-rate-limit");

const app = express();
const PORT = process.env.PORT || 3000;

if (!process.env.ADMIN_PASSWORD_HASH || !process.env.SESSION_SECRET) {
    console.error("Security Error: .env settings are missing!");
    process.exit(1);
}

app.use(express.json({ limit: "10mb" }));

// CUSTOMER API FINAL TEST


// ADMIN SESSION SECURITY

app.use(session({
    name: "jayMahadevAdminSession",
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    cookie: {
        httpOnly: true,
        secure: false,
        sameSite: "lax",
        maxAge: 24 * 60 * 60 * 1000
    }
}));

// LOGIN ATTEMPT SECURITY

const loginAttempts = new Map();

const LOGIN_WINDOW_MS = 10 * 60 * 1000;
const LOGIN_LOCK_MS = 15 * 60 * 1000;
const MAX_FAILED_ATTEMPTS = 15;


// CHECK LOGIN LOCK

function loginLimiter(req, res, next) {

    const ip = req.ip;
    const record = loginAttempts.get(ip);
    const now = Date.now();

    if (!record) {
        return next();
    }

    if (record.lockedUntil && now < record.lockedUntil) {

        return res.status(429).json({
            success: false,
            message: "Too many incorrect attempts. Please try again after 15 minutes."
        });

    }

    if (record.lockedUntil && now >= record.lockedUntil) {
        loginAttempts.delete(ip);
        return next();
    }

    if (now - record.windowStartedAt >= LOGIN_WINDOW_MS) {
        loginAttempts.delete(ip);
    }

    next();

}


// RECORD WRONG PASSWORD

function recordFailedLogin(req) {

    const ip = req.ip;
    const now = Date.now();

    let record = loginAttempts.get(ip);

    if (!record || now - record.windowStartedAt >= LOGIN_WINDOW_MS) {

        record = {
            windowStartedAt: now,
            failedAttempts: 0
        };

    }

    record.failedAttempts++;

    if (record.failedAttempts >= MAX_FAILED_ATTEMPTS) {

        record.lockedUntil = now + LOGIN_LOCK_MS;

    }

    loginAttempts.set(ip, record);

    return record;

}


// CLEAR ATTEMPTS AFTER SUCCESSFUL LOGIN

function clearLoginAttempts(req) {

    loginAttempts.delete(req.ip);

}

// ==============================
// ADMIN AUTHENTICATION
// ==============================

// CHECK ADMIN LOGIN

function requireAdmin(req, res, next) {

    if (req.session && req.session.admin === true) {
        return next();
    }

    if (req.path === "/dashboard.html") {
        return res.redirect("/admin.html");
    }

    return res.status(401).json({
        success: false,
        message: "Admin login required"
    });

}


// ADMIN LOGIN API

app.post("/api/admin/login", loginLimiter, async (req, res) => {

    const password = req.body.password;

    if (!password || typeof password !== "string") {
        return res.status(400).json({
            success: false,
            message: "Password required"
        });
    }

    try {

        const passwordMatch = await bcrypt.compare(
            password,
            process.env.ADMIN_PASSWORD_HASH
         );
         console.log("LOGIN REQUEST RECEIVED");
         console.log("PASSWORD MATCH:", passwordMatch);

        if (!passwordMatch) {

    const attempt = recordFailedLogin(req);

    if (attempt.failedAttempts >= MAX_FAILED_ATTEMPTS) {

        return res.status(429).json({
            success: false,
            message: "15 incorrect attempts. Login locked for 15 minutes."
        });

    }

    return res.status(401).json({
        success: false,
        message: "Incorrect password. Attempts: " +
            attempt.failedAttempts + "/15"
    });

}

        clearLoginAttempts(req);

        req.session.regenerate((error) => {

            if (error) {
                return res.status(500).json({
                    success: false,
                    message: "Session creation failed"
                });
            }

            req.session.admin = true;

            req.session.save((saveError) => {

                if (saveError) {
                    return res.status(500).json({
                        success: false,
                        message: "Session save failed"
                    });
                }

                res.json({
                    success: true,
                    message: "Admin login successful"
                });

            });

        });

    } catch (error) {

        console.error("Admin Login Error:", error);

        res.status(500).json({
            success: false,
            message: "Login failed"
        });

    }

});


// CHECK ADMIN SESSION

app.get("/api/admin/session", (req, res) => {

    console.log("ADMIN SESSION ROUTE HIT");

    res.json({
        loggedIn: req.session?.admin === true
    });

});


// ADMIN LOGOUT

app.post("/api/admin/logout", requireAdmin, (req, res) => {

    req.session.destroy((error) => {

        if (error) {
            return res.status(500).json({
                success: false,
                message: "Logout failed"
            });
        }

        res.clearCookie("jayMahadevAdminSession");

        res.json({
            success: true,
            message: "Logged out successfully"
        });

    });

});


// PROTECT ADMIN DASHBOARD

app.get("/dashboard.html", requireAdmin, (req, res) => {

    res.setHeader("Cache-Control", "no-store, no-cache, must-revalidate, private");
    res.setHeader("Pragma", "no-cache");
    res.setHeader("Expires", "0");

    res.sendFile(path.join(__dirname, "dashboard.html"));

});

// DATA FOLDERS

const DATA_DIR = path.join(__dirname, "DATA");

const ORDERS_DIR = path.join(DATA_DIR, "Orders");
const HISTORY_DIR = path.join(DATA_DIR, "Order History");
const PRODUCTS_DIR = path.join(DATA_DIR, "Products");

const ORDERS_FILE = path.join(ORDERS_DIR, "orders.json");
const HISTORY_FILE = path.join(HISTORY_DIR, "history.json");
const PRODUCTS_FILE = path.join(PRODUCTS_DIR, "products.json");

// ==============================
// CUSTOMER ACCOUNT DATABASE
// ==============================

const CUSTOMERS_DIR = path.join(DATA_DIR, "Customers");

const CUSTOMERS_FILE = path.join(
    CUSTOMERS_DIR,
    "customers.json"
);

ensureFolder(CUSTOMERS_DIR);

if (!fs.existsSync(CUSTOMERS_FILE)) {
    writeJSON(CUSTOMERS_FILE, []);
}

console.log("CUSTOMER DATABASE READY");


// ==============================
// CUSTOMER SESSION SECURITY
// ==============================


 // CUSTOMER SESSION - SEPARATE FROM ADMIN

const customerSession = session({
    name: "jayMahadevCustomerSession",
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    cookie: {
        httpOnly: true,
        secure: false,
        sameSite: "lax",
        maxAge: 7 * 24 * 60 * 60 * 1000
    }
});
// CUSTOMER ROUTE DIAGNOSTIC TEST

app.use("/api/customer", customerSession);


// CHECK CUSTOMER LOGIN

function requireCustomer(req, res, next) {

    if (req.session && req.session.customerId) {
        return next();
    }

    return res.status(401).json({
        success: false,
        message: "Customer login required"
    });

}

// CUSTOMER MY ORDERS API - FINAL

app.get("/api/customer/orders", requireCustomer, (req, res) => {

    console.log("MY ORDERS API HIT");

    try {

        const orders = readJSON(ORDERS_FILE, []);

        const customerOrders = orders.filter(order =>
            String(order.customerId) === String(req.session.customerId)
        );

        return res.json({
            success: true,
            orders: customerOrders
        });

    } catch (error) {

        console.error("MY ORDERS ERROR:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to load customer orders"
        });

    }

});

 // ==============================
 // CUSTOMER SIGNUP API
 // ==============================


 console.log("CUSTOMER SIGNUP ROUTE REGISTERING");

 
app.post("/api/customer/signup", async (req, res) => {

    try {

        const name = String(req.body.name || "").trim();
        const phone = String(req.body.phone || "").trim();
        const password = req.body.password;

        if (
            name.length < 2 ||
            name.length > 60 ||
            !/^\d{10}$/.test(phone) ||
            typeof password !== "string" ||
            password.length < 8 ||
            Buffer.byteLength(password, "utf8") > 72
        ) {
            return res.status(400).json({
                success: false,
                message: "Please enter valid signup details. Password must be 8-72 bytes."
            });
        }

        const db = getDB();
        const customerCollection = db.collection("customers");

        const existingCustomer = await customerCollection.findOne({
            phone: phone
        });

        if (existingCustomer) {
            return res.status(409).json({
                success: false,
                message: "This mobile number is already registered"
            });
        }

        const passwordHash = await bcrypt.hash(password, 12);

        const newCustomer = {
            id: Date.now().toString(),
            name: name,
            phone: phone,
            passwordHash: passwordHash,
            email: "",
            addresses: [],
            createdAt: new Date().toISOString()
        };

        await customerCollection.insertOne(newCustomer);

        req.session.regenerate((error) => {

            if (error) {
                return res.status(500).json({
                    success: false,
                    message: "Account created, but login failed. Please login."
                });
            }

            req.session.customerId = newCustomer.id;

            req.session.save((saveError) => {

                if (saveError) {
                    return res.status(500).json({
                        success: false,
                        message: "Account created, but login failed. Please login."
                    });
                }

                res.status(201).json({
                    success: true,
                    message: "Customer account created successfully",
                    customer: {
                        id: newCustomer.id,
                        name: newCustomer.name,
                        phone: newCustomer.phone
                    }
                });

            });

        });

    } catch (error) {

        console.error("Customer Signup Error:", error);

        res.status(500).json({
            success: false,
            message: "Signup failed"
        });

    }

});


 // ==============================
 // CUSTOMER LOGIN API
 // ==============================

const customerLoginLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 10,
    standardHeaders: true,
    legacyHeaders: false
});


app.post(
    "/api/customer/login",
    customerLoginLimiter,
    async (req, res) => {

    try {

        const phone = String(req.body.phone || "").trim();
        const password = req.body.password;

        if (
            !/^\d{10}$/.test(phone) ||
            typeof password !== "string" ||
            password.length === 0 ||
            Buffer.byteLength(password, "utf8") > 72
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid mobile number or password"
            });
        }

        const db = getDB();

        const customer = await db.collection("customers").findOne({
            phone: phone
        });

        if (
            !customer ||
            !await bcrypt.compare(password, customer.passwordHash)
        ) {
            return res.status(401).json({
                success: false,
                message: "Incorrect mobile number or password"
            });
        }

        req.session.regenerate((error) => {

            if (error) {
                return res.status(500).json({
                    success: false,
                    message: "Login failed"
                });
            }

            req.session.customerId = customer.id;

            req.session.save((saveError) => {

                if (saveError) {
                    return res.status(500).json({
                        success: false,
                        message: "Session save failed"
                    });
                }

                res.json({
                    success: true,
                    message: "Customer login successful",
                    customer: {
                        id: customer.id,
                        name: customer.name,
                        phone: customer.phone
                    }
                });

            });

        });

    } catch (error) {

        console.error("Customer Login Error:", error);

        res.status(500).json({
            success: false,
            message: "Login failed"
        });

    }

});



// ==============================
// CUSTOMER PROFILE API
// ==============================


app.get("/api/customer/profile", requireCustomer, async (req, res) => {

    try {

        const db = getDB();

        const customer = await db.collection("customers").findOne({
            id: req.session.customerId
        });

        if (!customer) {
            return res.status(404).json({
                success: false,
                message: "Customer account not found"
            });
        }

        res.json({
            success: true,
            customer: {
                id: customer.id,
                name: customer.name,
                phone: customer.phone,
                email: customer.email || "",
                photo: customer.photo || "",
                addresses: customer.addresses || []
            }
        });

    } catch (error) {

        console.error("Customer Profile Error:", error);

        res.status(500).json({
            success: false,
            message: "Unable to load customer profile"
        });

    }

});



// ==============================
// UPDATE CUSTOMER PROFILE API
// ==============================


app.put("/api/customer/profile", requireCustomer, async (req, res) => {

    try {

        const name = String(req.body.name || "").trim();
        const email = String(req.body.email || "").trim();

        if (name.length < 2 || name.length > 60) {
            return res.status(400).json({
                success: false,
                message: "Please enter a valid name"
            });
        }

        if (
            email.length > 254 ||
            (email !== "" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
        ) {
            return res.status(400).json({
                success: false,
                message: "Please enter a valid email address"
            });
        }

        const db = getDB();

        const result = await db.collection("customers").updateOne(
            { id: req.session.customerId },
            {
                $set: {
                    name: name,
                    email: email
                }
            }
        );

        if (result.matchedCount === 0) {
            return res.status(404).json({
                success: false,
                message: "Customer account not found"
            });
        }

        res.json({
            success: true,
            message: "Profile updated successfully"
        });

    } catch (error) {

        console.error("PROFILE UPDATE ERROR:", error);

        res.status(500).json({
            success: false,
            message: "Profile update failed"
        });

    }

});




// ==============================
// CUSTOMER LOGOUT API
// ==============================

app.post("/api/customer/logout", requireCustomer, (req, res) => {

    req.session.destroy((error) => {

        if (error) {
            return res.status(500).json({
                success: false,
                message: "Logout failed"
            });
        }

         res.clearCookie("jayMahadevCustomerSession");

         res.json({
            success: true,
            message: "Customer logged out successfully"
        });

    });

});

// CUSTOMER ADDRESS BOOK API
// One consistent address format is used by account.html and script.js.
// Legacy records using "name" are converted to "fullName" when read.

function normalizeCustomerAddress(address) {
    return {
        ...address,
        id: String(address.id || Date.now()),
        label: String(address.label || "Home"),
        fullName: String(address.fullName || address.name || ""),
        phone: String(address.phone || ""),
        address: String(address.address || ""),
        landmark: String(address.landmark || ""),
        city: String(address.city || ""),
        state: String(address.state || ""),
        pincode: String(address.pincode || ""),
        isDefault: Boolean(address.isDefault)
    };
}

function validateCustomerAddress(body) {
    const fullName = String(body.fullName || body.name || "").trim();
    const phone = String(body.phone || "").trim();
    const address = String(body.address || "").trim();
    const city = String(body.city || "").trim();
    const state = String(body.state || "").trim();
    const pincode = String(body.pincode || "").trim();

    if (
        fullName.length < 2 || fullName.length > 60 ||
        !/^\d{10}$/.test(phone) ||
        !address || address.length > 300 ||
        !city || city.length > 60 ||
        !state || state.length > 60 ||
        !/^\d{6}$/.test(pincode)
    ) {
        return { valid: false };
    }

    return {
        valid: true,
        address: {
            label: String(body.label || "Home").trim().slice(0, 30) || "Home",
            fullName,
            phone,
            address,
            landmark: String(body.landmark || "").trim().slice(0, 100),
            city,
            state,
            pincode
        }
    };
}

// GET CUSTOMER ADDRESSES

app.get("/api/customer/addresses", requireCustomer, async (req, res) => {

    try {

        const db = getDB();

        const customer = await db.collection("customers").findOne({
            id: req.session.customerId
        });

        if (!customer) {
            return res.status(404).json({
                success: false,
                message: "Customer account not found"
            });
        }

        let addresses = Array.isArray(customer.addresses)
            ? customer.addresses
            : [];

        addresses = addresses.map(normalizeCustomerAddress);

        await db.collection("customers").updateOne(
            { id: req.session.customerId },
            { $set: { addresses: addresses } }
        );

        return res.json({
            success: true,
            addresses: addresses
        });

    } catch (error) {

        console.error("Get Addresses Error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to load addresses"
        });

    }

});


// ADD CUSTOMER ADDRESS


app.post("/api/customer/addresses", requireCustomer, async (req, res) => {

    try {

        const validation = validateCustomerAddress(req.body || {});

        if (!validation.valid) {
            return res.status(400).json({
                success: false,
                message: "Please enter valid address details (10 digit mobile and 6 digit PIN code)"
            });
        }

        const db = getDB();
        const customerCollection = db.collection("customers");

        const customer = await customerCollection.findOne({
            id: req.session.customerId
        });

        if (!customer) {
            return res.status(404).json({
                success: false,
                message: "Customer account not found"
            });
        }

        let addresses = Array.isArray(customer.addresses)
            ? customer.addresses.map(normalizeCustomerAddress)
            : [];

        if (addresses.length >= 10) {
            return res.status(400).json({
                success: false,
                message: "Maximum 10 addresses are allowed"
            });
        }

        const newAddress = {
            id: Date.now().toString(),
            ...validation.address,
            isDefault: addresses.length === 0
        };

        addresses.push(newAddress);

        await customerCollection.updateOne(
            { id: req.session.customerId },
            { $set: { addresses: addresses } }
        );

        return res.status(201).json({
            success: true,
            message: "Address saved successfully",
            address: newAddress
        });

    } catch (error) {

        console.error("Add Address Error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to save address"
        });

    }

});


// EDIT CUSTOMER ADDRESS

app.put("/api/customer/addresses/:id", requireCustomer, async (req, res) => {

    try {

        const validation = validateCustomerAddress(req.body || {});

        if (!validation.valid) {
            return res.status(400).json({
                success: false,
                message: "Please enter valid address details (10 digit mobile and 6 digit PIN code)"
            });
        }

        const db = getDB();
        const customerCollection = db.collection("customers");

        const customer = await customerCollection.findOne({
            id: req.session.customerId
        });

        if (!customer) {
            return res.status(404).json({
                success: false,
                message: "Customer account not found"
            });
        }

        let addresses = Array.isArray(customer.addresses)
            ? customer.addresses.map(normalizeCustomerAddress)
            : [];

        const index = addresses.findIndex(
            item => String(item.id) === String(req.params.id)
        );

        if (index === -1) {
            return res.status(404).json({
                success: false,
                message: "Address not found"
            });
        }

        addresses[index] = {
            ...addresses[index],
            ...validation.address
        };

        await customerCollection.updateOne(
            { id: req.session.customerId },
            { $set: { addresses: addresses } }
        );

        return res.json({
            success: true,
            message: "Address updated successfully",
            address: addresses[index]
        });

    } catch (error) {

        console.error("Edit Address Error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to update address"
        });

    }

});


// DELETE CUSTOMER ADDRESS


app.delete("/api/customer/addresses/:id", requireCustomer, async (req, res) => {

    try {

        const db = getDB();
        const customerCollection = db.collection("customers");

        const customer = await customerCollection.findOne({
            id: req.session.customerId
        });

        if (!customer) {
            return res.status(404).json({
                success: false,
                message: "Customer account not found"
            });
        }

        let addresses = Array.isArray(customer.addresses)
            ? customer.addresses.map(normalizeCustomerAddress)
            : [];

        const index = addresses.findIndex(
            item => String(item.id) === String(req.params.id)
        );

        if (index === -1) {
            return res.status(404).json({
                success: false,
                message: "Address not found"
            });
        }

        const wasDefault = addresses[index].isDefault;

        addresses.splice(index, 1);

        if (wasDefault && addresses.length > 0) {
            addresses.forEach((item, itemIndex) => {
                item.isDefault = itemIndex === 0;
            });
        }

        await customerCollection.updateOne(
            { id: req.session.customerId },
            { $set: { addresses: addresses } }
        );

        return res.json({
            success: true,
            message: "Address deleted successfully"
        });

    } catch (error) {

        console.error("Delete Address Error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to delete address"
        });

    }

});


// SET DEFAULT CUSTOMER ADDRESS


app.put("/api/customer/addresses/:id/default", requireCustomer, async (req, res) => {

    try {

        const db = getDB();
        const customerCollection = db.collection("customers");

        const customer = await customerCollection.findOne({
            id: req.session.customerId
        });

        if (!customer) {
            return res.status(404).json({
                success: false,
                message: "Customer account not found"
            });
        }

        let addresses = Array.isArray(customer.addresses)
            ? customer.addresses.map(normalizeCustomerAddress)
            : [];

        const selected = addresses.find(
            item => String(item.id) === String(req.params.id)
        );

        if (!selected) {
            return res.status(404).json({
                success: false,
                message: "Address not found"
            });
        }

        addresses.forEach(item => {
            item.isDefault = String(item.id) === String(req.params.id);
        });

        await customerCollection.updateOne(
            { id: req.session.customerId },
            { $set: { addresses: addresses } }
        );

        return res.json({
            success: true,
            message: "Default address updated successfully"
        });

    } catch (error) {

        console.error("Default Address Error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to update default address"
        });

    }

});



// CREATE FOLDERS

function ensureFolder(folder) {
    if (!fs.existsSync(folder)) {
        fs.mkdirSync(folder, { recursive: true });
    }
}

ensureFolder(ORDERS_DIR);
ensureFolder(HISTORY_DIR);
ensureFolder(PRODUCTS_DIR);

// READ JSON

function readJSON(file, fallback) {
    if (!fs.existsSync(file)) {
        return fallback;
    }

    try {
        return JSON.parse(fs.readFileSync(file, "utf8"));
    } catch (error) {
        console.error("File Read Error:", error);
        return fallback;
    }
}

// WRITE JSON

function writeJSON(file, data) {
    const tempFile = file + ".tmp";

    fs.writeFileSync(
        tempFile,
        JSON.stringify(data, null, 2),
        "utf8"
    );

    fs.renameSync(tempFile, file);
}
// ==============================
// ADMIN BACKUP RESTORE API
// ==============================

app.post("/api/admin/restore", requireAdmin, (req, res) => {

    try {

        const fileName = req.body.fileName;

        // CHECK BACKUP FILE NAME

        if (
            typeof fileName !== "string" ||
            !/^backup_\d+\.json$/.test(fileName)
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid backup file name"
            });
        }

        const backupPath = path.join(BACKUP_DIR, fileName);

        if (!fs.existsSync(backupPath)) {
            return res.status(404).json({
                success: false,
                message: "Backup file not found"
            });
        }

        const backupData = JSON.parse(
            fs.readFileSync(backupPath, "utf8")
        );

        if (
            !Array.isArray(backupData.orders) ||
            !Array.isArray(backupData.products)
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid backup data"
            });
        }

        // CREATE BACKUP BEFORE RESTORE

        createBackup();

        // RESTORE ORDERS AND PRODUCTS

        writeJSON(ORDERS_FILE, backupData.orders);

        writeJSON(PRODUCTS_FILE, backupData.products);

        console.log("BACKUP RESTORED:", fileName);

        res.json({
            success: true,
            message: "Backup restored successfully"
        });

    } catch (error) {

        console.error("RESTORE ERROR:", error);

        res.status(500).json({
            success: false,
            message: "Backup restore failed"
        });

    }

});


// ==============================
// ORDERS API
// ==============================

// GET ALL ORDERS - ADMIN ONLY


app.get("/api/orders", requireAdmin, async (req, res) => {

    try {

        const db = getDB();

        const orders = await db.collection("orders")
            .find({})
            .toArray();

        const cleanOrders = orders.map(
            ({ _id, _migrationKey, ...order }) => order
        );

        res.json(cleanOrders);

    } catch (error) {

        console.error("MongoDB Admin Orders Error:", error);

        res.status(500).json({
            success: false,
            message: "Unable to load orders"
        });

    }

});




// SAVE NEW ORDER - SECURE VERSION


// SERVER SIDE STOCK VALIDATION AND DEDUCTION

// TEMPORARILY DISABLE ONLINE ORDER CREATION


app.post("/api/orders", async (req, res) => {
    const {
        customerName,
        phone,
        address,
        pincode,
        items
    } = req.body || {};

    // Customer details validation
    if (
        !customerName ||
        !phone ||
        !/^[0-9]{10}$/.test(String(phone)) ||
        !address ||
        !/^[0-9]{6}$/.test(String(pincode)) ||
        !Array.isArray(items) ||
        items.length === 0 ||
        items.length > 50
    ) {
        return res.status(400).json({
            success: false,
            message: "Please enter valid customer and order details."
        });
    }

    // Combine duplicate product IDs
    const quantityMap = new Map();

    for (const item of items) {
        const productId = String(item.id || "");
        const quantity = Number(item.quantity);

        if (
            !productId ||
            !Number.isSafeInteger(quantity) ||
            quantity < 1 ||
            quantity > 100
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid product or quantity."
            });
        }

        const totalQuantity =
            (quantityMap.get(productId) || 0) + quantity;

        if (totalQuantity > 100) {
            return res.status(400).json({
                success: false,
                message: "Maximum quantity per product is 100."
            });
        }

        quantityMap.set(productId, totalQuantity);
    }

    const db = getDB();
    const client = getClient();
    const session = client.startSession();

    let newOrder;

    try {
        await session.withTransaction(async () => {
            const products = await db.collection("products")
                .find({}, { session })
                .toArray();

            const verifiedItems = [];
            let totalCents = 0;

            for (const [productId, quantity] of quantityMap) {
                const product = products.find(
                    p => String(p.id) === productId
                );

                if (!product) {
                    const error = new Error("Product not found.");
                    error.status = 400;
                    throw error;
                }

                const stock = Number(product.stock);

                if (!Number.isSafeInteger(stock) || stock < quantity) {
                    const error = new Error(
                        "Insufficient stock for " + product.name
                    );
                    error.status = 409;
                    throw error;
                }

                const regularPrice = Number(product.price);
                const discountPrice = Number(product.discountPrice);

                const price =
                    Number.isFinite(discountPrice) &&
                    discountPrice > 0
                        ? discountPrice
                        : regularPrice;

                if (!Number.isFinite(price) || price <= 0) {
                    const error = new Error("Invalid product price.");
                    error.status = 400;
                    throw error;
                }

                const priceCents = Math.round(price * 100);
                totalCents += priceCents * quantity;

                if (!Number.isSafeInteger(totalCents)) {
                    const error = new Error("Order total is too large.");
                    error.status = 400;
                    throw error;
                }

                const stockUpdate = await db.collection("products")
                    .updateOne(
                        {
                            _id: product._id,
                            stock: { $gte: quantity }
                        },
                        {
                            $inc: { stock: -quantity }
                        },
                        { session }
                    );

                if (stockUpdate.modifiedCount !== 1) {
                    const error = new Error(
                        "Stock changed. Please try again."
                    );
                    error.status = 409;
                    throw error;
                }

                verifiedItems.push({
                    id: product.id,
                    name: product.name,
                    price: price,
                    quantity: quantity
                });
            }

            const now = new Date();

            let orderId = Date.now();

            while (
                await db.collection("orders").findOne(
                    { id: orderId },
                    { session }
                )
            ) {
                orderId++;
            }

            newOrder = {
                id: orderId,
                customerId: req.session?.customerId || null,
                customerName: String(customerName).trim(),
                phone: String(phone),
                address: String(address).trim(),
                pincode: String(pincode),
                items: verifiedItems,
                total: totalCents / 100,
                status: "Pending",
                date: now.toLocaleString("en-IN")
            };

            await db.collection("orders").insertOne(
                newOrder,
                { session }
            );

            await db.collection("order_history").insertOne(
                {
                    _migrationKey:
                        "live-" + orderId + "-" +
                        Math.random().toString(36).slice(2),
                    orderId: orderId,
                    status: "Pending",
                    date: now.toISOString()
                },
                { session }
            );
        });

        return res.status(201).json({
            success: true,
            message: "Order saved successfully",
            order: newOrder
        });

    } catch (error) {
        console.error("MongoDB Order Create Error:", error);

        return res.status(error.status || 500).json({
            success: false,
            message: error.status
                ? error.message
                : "Order could not be saved. Please try again."
        });

    } finally {
        await session.endSession();
    }
});


// =====================================
// CUSTOMER MY ORDERS API
// =====================================

console.log("MY ORDERS ROUTE REGISTERED");

app.get("/api/customer/orders", requireCustomer, async (req, res) => {

    try {

        const db = getDB();

        const customerOrders = await db.collection("orders")
            .find({
                customerId: String(req.session.customerId)
            })
            .toArray();

        const cleanOrders = customerOrders.map(
            ({ _id, _migrationKey, ...order }) => order
        );

        res.json({
            success: true,
            orders: cleanOrders
        });

    } catch (error) {

        console.error("CUSTOMER ORDERS ERROR:", error);

        res.status(500).json({
            success: false,
            message: "Unable to load your orders"
        });

    }

});


// =====================================
// CUSTOMER ORDER TRACKING API
// =====================================

const trackingLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 100,
    standardHeaders: true,
    legacyHeaders: false
});


app.get("/api/track-order", trackingLimiter, async (req, res) => {

    try {

        const orderId = String(req.query.id || "").trim();
        const phone = String(req.query.phone || "").trim();

        if (!/^\d{10,20}$/.test(phone) || !/^\d+$/.test(orderId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid Tracking ID or Mobile Number"
            });
        }

        const db = getDB();

        const order = await db.collection("orders").findOne({
            $expr: {
                $and: [
                    {
                        $eq: [
                            { $toString: "$id" },
                            orderId
                        ]
                    },
                    {
                        $eq: [
                            {
                                $trim: {
                                    input: { $toString: "$phone" }
                                }
                            },
                            phone
                        ]
                    }
                ]
            }
        });

        if (!order) {
            return res.status(404).json({
                success: false,
                message: "Order not found. Please check your details."
            });
        }

        res.json({
            success: true,
            order: {
                id: order.id,
                customerName: order.customerName,
                status: order.status,
                date: order.date,
                total: order.total,
                items: order.items
            }
        });

    } catch (error) {

        console.error("MongoDB Tracking Error:", error);

        res.status(500).json({
            success: false,
            message: "Unable to track order"
        });

    }

});


// DELETE ORDER - ADMIN ONLY

app.delete("/api/orders/:id", requireAdmin, (req, res) => {

    const orderId = req.params.id;

    const orders = readJSON(ORDERS_FILE, []);

    const updatedOrders = orders.filter(
        order => String(order.id) !== String(orderId)
    );

    if (updatedOrders.length === orders.length) {
        return res.status(404).json({
            success: false,
            message: "Order not found"
        });
    }

    writeJSON(ORDERS_FILE, updatedOrders);

    res.json({
        success: true,
        message: "Order deleted successfully"
    });

});


// UPDATE ORDER STATUS


app.put("/api/orders/:id", requireAdmin, async (req, res) => {

    try {

        const orderId = req.params.id;
        const newStatus = req.body.status;

        const allowedStatuses = [
            "Pending",
            "Confirmed",
            "Shipped",
            "Delivered",
            "Rejected",
            "Cancelled"
        ];

        if (!allowedStatuses.includes(newStatus)) {
            return res.status(400).json({
                success: false,
                message: "Invalid order status"
            });
        }

        const db = getDB();

        const order = await db.collection("orders").findOne({
    $expr: {
        $eq: [
            { $toString: "$id" },
            String(orderId)
        ]
    }
});

        if (!order) {
            return res.status(404).json({
                success: false,
                message: "Order not found"
            });
        }

        await db.collection("orders").updateOne(
            { _id: order._id },
            {
                $set: {
                    status: newStatus
                }
            }
        );

        await db.collection("order_history").insertOne({
    _migrationKey: "live-" + Date.now() + "-" + Math.random().toString(36).slice(2),
    orderId: order.id,
    status: newStatus,
    date: new Date().toISOString()
});

        res.json({
            success: true,
            message: "Order status updated successfully"
        });

    } catch (error) {

        console.error("MongoDB Order Update Error:", error);

        res.status(500).json({
            success: false,
            message: "Unable to update order status"
        });

    }

});



// ==============================
// PRODUCTS API
// ==============================

// GET ALL PRODUCTS

app.get("/api/products", async (req, res) => {

    try {

        const db = getDB();

        const products = await db.collection("products")
            .find({})
            .toArray();

        const cleanProducts = products.map(({ _id, _migrationKey, ...product }) => product);

        res.json(cleanProducts);

    } catch (error) {

        console.error("MongoDB Products Error:", error);

        res.status(500).json({
            success: false,
            message: "Unable to load products"
        });

    }

});


// SAVE ALL PRODUCTS


app.put("/api/products", requireAdmin, async (req, res) => {
    let session;

    try {
        const products = req.body;

        if (
            !Array.isArray(products) ||
            products.length === 0 ||
            products.length > 500
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid or empty products data"
            });
        }

        const cleanProducts = [];
        const productIds = new Set();

        for (const product of products) {
            if (
                !product ||
                typeof product !== "object" ||
                !product.id
            ) {
                return res.status(400).json({
                    success: false,
                    message: "Every product must have a valid ID"
                });
            }

            const { _id, _migrationKey, ...cleanProduct } = product;

            cleanProduct.id = String(product.id).trim();

            if (
                !cleanProduct.id ||
                productIds.has(cleanProduct.id)
            ) {
                return res.status(400).json({
                    success: false,
                    message: "Duplicate or invalid product ID"
                });
            }

            productIds.add(cleanProduct.id);
            cleanProducts.push(cleanProduct);
        }

        const db = getDB();
        const client = getClient();

        session = client.startSession();

        const operations = cleanProducts.map(product => ({
            replaceOne: {
                filter: { id: product.id },
                replacement: product,
                upsert: true
            }
        }));

        await session.withTransaction(async () => {
            await db.collection("products").bulkWrite(
                operations,
                {
                    ordered: true,
                    session
                }
            );
        });

        return res.json({
            success: true,
            message: "Products saved safely in MongoDB",
            saved: cleanProducts.length
        });

    } catch (error) {
        console.error("MongoDB Product Save Error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to save products"
        });

    } finally {
        if (session) {
            await session.endSession();
        }
    }
});



// ==============================
// SERVER TEST API
// ==============================

app.get("/api/test", (req, res) => {

    res.json({
        success: true,
        message: "JAY MAHADEV Server is running!"
    });

});

// =====================================
// JAY MAHADEV CUSTOMER REVIEWS API
// =====================================


const reviewsFile = path.join(__dirname, "reviews.json");

// ADMIN ONLY - GET ALL REVIEWS
app.use((req, res, next) => {
    console.log("REQUEST RECEIVED:", req.method, req.url);
    next();
});
app.get("/api/admin/reviews", requireAdmin, (req, res) => {
    console.log("ADMIN REVIEWS ROUTE HIT");

    try {

        const reviews = JSON.parse(
            fs.readFileSync(reviewsFile, "utf8")
        );

        res.json(reviews);

    } catch (error) {

        console.error("Admin Reviews Error:", error);

        res.status(500).json({
            success: false,
            message: "Unable to load admin reviews"
        });

    }

});


app.get("/api/admin/order-history", requireAdmin, async (req, res) => {

    try {

        const db = getDB();

        const history = await db.collection("order_history")
            .find({})
            .sort({ date: -1 })
            .toArray();

        const cleanHistory = history.map(
            ({ _id, _migrationKey, ...item }) => item
        );

        res.json({
            success: true,
            history: cleanHistory
        });

    } catch (error) {

        console.error("MongoDB Order History Error:", error);

        res.status(500).json({
            success: false,
            message: "Unable to load order history"
        });

    }

});

// ADMIN - APPROVE OR REJECT REVIEW
app.post("/api/admin/reviews/:id", requireAdmin, (req, res) => {

    try {

        const { action } = req.body;

        if (action !== "approve" && action !== "reject") {
            return res.status(400).json({
                success: false,
                message: "Invalid action"
            });
        }

        const reviews = JSON.parse(
            fs.readFileSync(reviewsFile, "utf8")
        );

        const review = reviews.find(
            item => item.id === req.params.id
        );

        if (!review) {
            return res.status(404).json({
                success: false,
                message: "Review not found"
            });
        }

        review.approved = action === "approve";
        review.rejected = action === "reject";

        fs.writeFileSync(
            reviewsFile,
            JSON.stringify(reviews, null, 4)
        );

        res.json({
            success: true,
            message: "Review updated successfully"
        });

    } catch (error) {

        console.error("Review Update Error:", error);

        res.status(500).json({
            success: false,
            message: "Unable to update review"
        });

    }

});

// GET ALL REVIEWS
app.get("/api/reviews", (req, res) => {

    console.log("REVIEWS API ROUTE HIT");

    try {

        const reviews = JSON.parse(
            fs.readFileSync(reviewsFile, "utf8")
        );

        const approvedReviews = reviews.filter(review => review.approved === true);

        res.json(approvedReviews);

    } catch (error) {

        console.error("Review Load Error:", error);
        res.status(500).json({
            message: "Unable to load reviews"
        });

    }

});


// SUBMIT CUSTOMER REVIEW
app.post("/api/reviews", (req, res) => {

    try {

        const name = String(req.body.name || "").trim();
        const rating = Number(req.body.rating);
        const message = String(req.body.message || "").trim();

        if (!name || !message || !Number.isInteger(rating) ||
            rating < 1 || rating > 5) {

            return res.status(400).json({
                message: "Please enter valid review details"
            });

        }

        if (name.length > 60 || message.length > 1000) {

            return res.status(400).json({
                message: "Review details are too long"
            });

        }

        const reviews = JSON.parse(
            fs.readFileSync(reviewsFile, "utf8")
        );

        const newReview = {
            id: Date.now().toString(),
            name: name,
            rating: rating,
            message: message,
            date: new Date().toISOString(),
            approved: false
        };

        reviews.push(newReview);

        fs.writeFileSync(
            reviewsFile,
            JSON.stringify(reviews, null, 4)
        );

        res.status(201).json({
            success: true,
            message: "Review submitted for approval"
        });

    } catch (error) {

        console.error("Review Save Error:", error);

        res.status(500).json({
            message: "Unable to save review"
        });

    }

});

// CUSTOMER MY ORDERS API - NEW + OLD ORDERS

app.get("/api/customer/orders", requireCustomer, (req, res) => {

    console.log("MY ORDERS API HIT");

    try {

        const orders = readJSON(ORDERS_FILE, []);
        console.log("ALL ORDERS DEBUG:", orders.map(order => ({
    id: order.id,
    customerId: order.customerId,
    phone: order.phone,
    customerName: order.customerName
})));
        const customers = readJSON(CUSTOMERS_FILE, []);

        // Logged-in customer find
        const customer = customers.find(item =>
            String(item.id) === String(req.session.customerId)
        );

        if (!customer) {
            return res.status(404).json({
                success: false,
                message: "Customer account not found"
            });
        }

        // Registered mobile number
        const customerPhone = String(customer.phone || "")
            .replace(/\D/g, "");

        // Find customer's orders
        const customerOrders = orders.filter(order => {

            const orderCustomerId = String(order.customerId || "");

            const orderPhone = String(
                order.phone || order.customerPhone || ""
            ).replace(/\D/g, "");

            // New orders: match Customer ID
            if (orderCustomerId === String(customer.id)) {
                return true;
            }

            // Old orders: match mobile number
            if (!orderCustomerId && orderPhone === customerPhone) {
                return true;
            }

            return false;

        });

        return res.json({
            success: true,
            orders: customerOrders
        });

    } catch (error) {

        console.error("MY ORDERS ERROR:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to load customer orders"
        });

    }

});




// BLOCK DIRECT ACCESS TO BACKUPS

app.use("/BACKUPS", (req, res) => {
    return res.sendStatus(404);
});

// BLOCK DIRECT ACCESS TO DATA

app.use("/DATA", (req, res) => {

    res.sendStatus(404);

});


// PROTECT PRIVATE DATA FOLDER

app.use((req, res, next) => {

    if (req.path.startsWith("/DATA")) {
        return res.status(403).send("Access Denied");
    }

    next();

});


// SECURE WEBSITE STATIC FILES

app.use(express.static(__dirname, {
    dotfiles: "deny",
    index: "index.html",
    extensions: ["html"],
    setHeaders: (res, filePath) => {
        if (filePath.includes("\\DATA\\") || filePath.includes("/DATA/")) {
            res.status(403);
        }
    }
}));


// START SERVER
// CHECK REGISTERED ROUTES

console.log("========== REGISTERED ROUTES ==========");

app.router.stack.forEach((layer) => {

    if (layer.route) {

        console.log(
            Object.keys(layer.route.methods).join(",").toUpperCase(),
            layer.route.path
        );

    }

});

console.log("========================================");

// UNKNOWN API ROUTES


app.use("/api", (req, res) => {
    console.log("UNKNOWN API HIT:", req.originalUrl);

    res.status(404).json({
        success: false,
        message: "API route not found"
    });
});

async function startServer() {

    try {

        await connectDB();

        app.listen(PORT, () => {

            console.log("--------------------------------");
            console.log("JAY MAHADEV SERVER STARTED");
            console.log("MONGODB CONNECTED SUCCESSFULLY");
            console.log("Website: http://localhost:3000");
            console.log("Products API: http://localhost:3000/api/products");
            console.log("Orders API: http://localhost:3000/api/orders");
            console.log("Server File:", __filename);
            console.log("--------------------------------");

        });

    } catch (error) {

        console.error("SERVER START FAILED:", error.message);
        process.exit(1);

    }

}

startServer();
