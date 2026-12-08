console.log("JAY MAHADEV NEW SERVER FILE LOADED");

require("dotenv").config();

const express = require("express");
const path = require("path");
const fs = require("fs");
const { ObjectId } = require("mongodb");
const { connectDB, getDB, getClient } = require("./database");

const BACKUP_DIR = path.join(__dirname, "BACKUPS");

if (!fs.existsSync(BACKUP_DIR)) {
    fs.mkdirSync(BACKUP_DIR, { recursive: true });
}

// DATA FOLDERS (For local JSON backup compatibility)
const DATA_DIR = path.join(__dirname, "DATA");
const ORDERS_DIR = path.join(DATA_DIR, "Orders");
const HISTORY_DIR = path.join(DATA_DIR, "Order History");
const PRODUCTS_DIR = path.join(DATA_DIR, "Products");
const CUSTOMERS_DIR = path.join(DATA_DIR, "Customers");

const ORDERS_FILE = path.join(ORDERS_DIR, "orders.json");
const HISTORY_FILE = path.join(HISTORY_DIR, "history.json");
const PRODUCTS_FILE = path.join(PRODUCTS_DIR, "products.json");
const CUSTOMERS_FILE = path.join(CUSTOMERS_DIR, "customers.json");

function ensureFolder(folder) {
    if (!fs.existsSync(folder)) {
        fs.mkdirSync(folder, { recursive: true });
    }
}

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

function writeJSON(file, data) {
    const tempFile = file + ".tmp";
    fs.writeFileSync(tempFile, JSON.stringify(data, null, 2), "utf8");
    fs.renameSync(tempFile, file);
}

ensureFolder(ORDERS_DIR);
ensureFolder(HISTORY_DIR);
ensureFolder(PRODUCTS_DIR);
ensureFolder(CUSTOMERS_DIR);

if (!fs.existsSync(CUSTOMERS_FILE)) {
    writeJSON(CUSTOMERS_FILE, []);
}

// JAY MAHADEV BACKUP SYSTEM (Backs up MongoDB collections safely)
async function createBackup() {
    try {
        const db = getDB();
        const products = await db.collection("products").find({}).toArray();
        const orders = await db.collection("orders").find({}).toArray();

        const backupData = {
            date: new Date().toISOString(),
            orders: orders,
            products: products
        };

        const fileName = "backup_" + Date.now() + ".json";

        fs.writeFileSync(
            path.join(BACKUP_DIR, fileName),
            JSON.stringify(backupData, null, 2)
        );

        console.log("MONGODB BACKUP CREATED:", fileName);
    } catch (error) {
        // Fallback to local files if DB not yet connected
        try {
            const backupData = {
                date: new Date().toISOString(),
                orders: readJSON(ORDERS_FILE, []),
                products: readJSON(PRODUCTS_FILE, [])
            };
            const fileName = "backup_local_" + Date.now() + ".json";
            fs.writeFileSync(
                path.join(BACKUP_DIR, fileName),
                JSON.stringify(backupData, null, 2)
            );
        } catch (err) {
            console.error("BACKUP ERROR:", err.message);
        }
    }
}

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

app.use(express.json({ limit: "50mb" }));
app.use(express.urlencoded({ limit: "50mb", extended: true }));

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

function loginLimiter(req, res, next) {
    const ip = req.ip;
    const record = loginAttempts.get(ip);
    const now = Date.now();

    if (!record) return next();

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

function clearLoginAttempts(req) {
    loginAttempts.delete(req.ip);
}

// ==============================
// ENSURE EVERY PRODUCT HAS A UNIQUE STRING ID
// ==============================
async function ensureProductIds(db) {
    const productsCollection = db.collection("products");
    const allProducts = await productsCollection.find({}).toArray();

    for (const prod of allProducts) {
        if (!prod.id || typeof prod.id !== "string") {
            const safeId = prod.id ? String(prod.id) : ("JM-" + prod._id.toString());
            await productsCollection.updateOne(
                { _id: prod._id },
                { $set: { id: safeId } }
            );
        }
    }
}

// ==============================
// ADMIN AUTHENTICATION
// ==============================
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

app.post("/api/admin/login", loginLimiter, async (req, res) => {
    const identifier = String(req.body.identifier || "").trim();
    const password = req.body.password;

    if (!password || typeof password !== "string") {
        return res.status(400).json({
            success: false,
            message: "Password required"
        });
    }

    try {
        const db = getDB();
        let matchedAdmin = null;
        let passwordMatch = false;

        // 1. Check sub-admins / managers if identifier (mobile or email) is provided
        if (identifier) {
            const subAdmin = await db.collection("admins").findOne({
                $or: [
                    { phone: identifier },
                    { email: identifier.toLowerCase() }
                ]
            });

            if (subAdmin) {
                if (subAdmin.active === false) {
                    return res.status(403).json({
                        success: false,
                        message: "Your admin account is disabled. Contact Super Admin."
                    });
                }
                passwordMatch = await bcrypt.compare(password, subAdmin.passwordHash);
                if (passwordMatch) {
                    matchedAdmin = {
                        id: subAdmin.id,
                        name: subAdmin.name,
                        role: subAdmin.role || "Order Manager",
                        phone: subAdmin.phone || "",
                        email: subAdmin.email || ""
                    };
                }
            }
        }

        // 2. If no identifier or not matched yet, check main Super Admin password
        if (!passwordMatch && !identifier) {
            const adminSetting = await db.collection("admin_settings").findOne({ key: "main_admin" });
            const activeAdminHash = (adminSetting && adminSetting.passwordHash) || process.env.ADMIN_PASSWORD_HASH;
            passwordMatch = await bcrypt.compare(password, activeAdminHash);

            if (passwordMatch) {
                matchedAdmin = {
                    id: "super_admin",
                    name: (adminSetting && adminSetting.fullName) || "Administrator",
                    role: "Super Admin",
                    phone: (adminSetting && adminSetting.phone) || "",
                    email: (adminSetting && adminSetting.email) || ""
                };
            }
        }

        if (!passwordMatch || !matchedAdmin) {
            const attempt = recordFailedLogin(req);
            if (attempt.failedAttempts >= MAX_FAILED_ATTEMPTS) {
                return res.status(429).json({
                    success: false,
                    message: "15 incorrect attempts. Login locked for 15 minutes."
                });
            }
            return res.status(401).json({
                success: false,
                message: "Incorrect login credentials. Attempts: " + attempt.failedAttempts + "/15"
            });
        }

        clearLoginAttempts(req);

        req.session.regenerate((error) => {
            if (error) {
                return res.status(500).json({ success: false, message: "Session creation failed" });
            }

            req.session.admin = true;
            req.session.adminUser = matchedAdmin;
            req.session.lastLogin = new Date().toLocaleString("en-IN");

            req.session.save((saveError) => {
                if (saveError) {
                    return res.status(500).json({ success: false, message: "Session save failed" });
                }

                res.json({
                    success: true,
                    message: "Admin login successful",
                    admin: matchedAdmin
                });
            });
        });
    } catch (error) {
        console.error("Admin Login Error:", error);
        res.status(500).json({ success: false, message: "Login failed" });
    }
});

function requireRole(...allowedRoles) {
    return (req, res, next) => {
        if (!req.session || req.session.admin !== true) {
            return res.status(401).json({ success: false, message: "Admin login required" });
        }
        const userRole = (req.session.adminUser && req.session.adminUser.role) || "Super Admin";
        if (userRole === "Super Admin" || allowedRoles.includes(userRole)) {
            return next();
        }
        return res.status(403).json({
            success: false,
            message: "Access Denied: Only " + allowedRoles.join(" / ") + " can perform this action."
        });
    };
}

app.get("/api/admin/session", (req, res) => {
    res.json({
        loggedIn: req.session?.admin === true,
        admin: req.session?.adminUser || { id: "super_admin", name: "Administrator", role: "Super Admin" }
    });
});

// ==============================
// MULTI-ADMIN & ROLES MANAGEMENT API
// ==============================
app.get("/api/admin/users", requireRole("Super Admin"), async (req, res) => {
    try {
        const db = getDB();
        const admins = await db.collection("admins").find({}).toArray();
        const safeAdmins = admins.map(({ _id, passwordHash, ...admin }) => admin);
        res.json({ success: true, admins: safeAdmins });
    } catch (error) {
        res.status(500).json({ success: false, message: "Unable to load admin users" });
    }
});

app.post("/api/admin/users", requireRole("Super Admin"), async (req, res) => {
    try {
        const name = String(req.body.name || "").trim();
        const phone = String(req.body.phone || "").trim();
        const email = String(req.body.email || "").trim().toLowerCase();
        const role = String(req.body.role || "Order Manager").trim();
        const password = String(req.body.password || "");

        const validRoles = ["Super Admin", "Order Manager", "Product Manager"];
        if (!name || (!phone && !email) || password.length < 6 || !validRoles.includes(role)) {
            return res.status(400).json({
                success: false,
                message: "Name, Mobile/Email, valid Role, and Password (min 6 chars) are required."
            });
        }

        const db = getDB();
        const existing = await db.collection("admins").findOne({
            $or: [
                ...(phone ? [{ phone }] : []),
                ...(email ? [{ email }] : [])
            ]
        });

        if (existing) {
            return res.status(409).json({
                success: false,
                message: "An admin with this mobile number or email already exists."
            });
        }

        const passwordHash = await bcrypt.hash(password, 12);
        const newAdmin = {
            id: "ADM-" + Date.now(),
            name,
            phone,
            email,
            role,
            passwordHash,
            active: true,
            createdAt: new Date().toISOString()
        };

        await db.collection("admins").insertOne(newAdmin);
        res.status(201).json({ success: true, message: "New Admin added successfully!" });
    } catch (error) {
        console.error("Add Admin Error:", error);
        res.status(500).json({ success: false, message: "Unable to add admin" });
    }
});

app.put("/api/admin/users/:id", requireRole("Super Admin"), async (req, res) => {
    try {
        const adminId = String(req.params.id || "").trim();
        const name = String(req.body.name || "").trim();
        const phone = String(req.body.phone || "").trim();
        const email = String(req.body.email || "").trim().toLowerCase();
        const role = String(req.body.role || "Order Manager").trim();
        const active = req.body.active !== false;
        const newPassword = String(req.body.password || "");

        const validRoles = ["Super Admin", "Order Manager", "Product Manager"];
        if (!name || (!phone && !email) || !validRoles.includes(role)) {
            return res.status(400).json({ success: false, message: "Invalid admin details" });
        }

        const updateFields = { name, phone, email, role, active };
        if (newPassword) {
            if (newPassword.length < 6) {
                return res.status(400).json({ success: false, message: "Password must be at least 6 characters" });
            }
            updateFields.passwordHash = await bcrypt.hash(newPassword, 12);
        }

        const db = getDB();
        const result = await db.collection("admins").updateOne(
            { id: adminId },
            { $set: updateFields }
        );

        if (result.matchedCount === 0) {
            return res.status(404).json({ success: false, message: "Admin user not found" });
        }

        res.json({ success: true, message: "Admin updated successfully!" });
    } catch (error) {
        res.status(500).json({ success: false, message: "Unable to update admin" });
    }
});

app.delete("/api/admin/users/:id", requireRole("Super Admin"), async (req, res) => {
    try {
        const adminId = String(req.params.id || "").trim();
        const db = getDB();
        const result = await db.collection("admins").deleteOne({ id: adminId });

        if (result.deletedCount === 0) {
            return res.status(404).json({ success: false, message: "Admin not found" });
        }

        res.json({ success: true, message: "Admin removed successfully!" });
    } catch (error) {
        res.status(500).json({ success: false, message: "Unable to delete admin" });
    }
});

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

// ==============================
// ADMIN PROFILE & SETTINGS API
// ==============================
app.get("/api/admin/profile", requireAdmin, async (req, res) => {
    try {
        const db = getDB();
        let profile = await db.collection("admin_settings").findOne({ key: "main_admin" });

        if (!profile) {
            profile = {
                key: "main_admin",
                fullName: "Administrator",
                role: "Super Admin",
                phone: "9213665010",
                email: "",
                photo: "",
                storeName: "JAY MAHADEV",
                whatsappNumber: "919213665010",
                storeAddress: "",
                gstNumber: "",
                lastLogin: req.session.lastLogin || new Date().toLocaleString("en-IN")
            };
            await db.collection("admin_settings").insertOne(profile);
        }

        const { _id, passwordHash, ...safeProfile } = profile;
        safeProfile.lastLogin = req.session.lastLogin || safeProfile.lastLogin;
        safeProfile.dbStatus = "Connected (MongoDB Atlas)";

        res.json({ success: true, profile: safeProfile });
    } catch (error) {
        console.error("Admin Profile Load Error:", error);
        res.status(500).json({ success: false, message: "Unable to load admin profile" });
    }
});

app.put("/api/admin/profile", requireAdmin, async (req, res) => {
    try {
        const body = req.body || {};
        const updateData = {
            fullName: String(body.fullName || "Administrator").trim().slice(0, 80),
            role: String(body.role || "Super Admin").trim().slice(0, 50),
            phone: String(body.phone || "").trim().slice(0, 20),
            email: String(body.email || "").trim().slice(0, 120),
            photo: String(body.photo || ""),
            storeName: String(body.storeName || "JAY MAHADEV").trim().slice(0, 100),
            whatsappNumber: String(body.whatsappNumber || "919213665010").trim().slice(0, 20),
            storeAddress: String(body.storeAddress || "").trim().slice(0, 300),
            gstNumber: String(body.gstNumber || "").trim().slice(0, 30)
        };

        const db = getDB();
        await db.collection("admin_settings").updateOne(
            { key: "main_admin" },
            { $set: updateData },
            { upsert: true }
        );

        res.json({ success: true, message: "Admin profile updated successfully!" });
    } catch (error) {
        console.error("Admin Profile Update Error:", error);
        res.status(500).json({ success: false, message: "Unable to update admin profile" });
    }
});

app.post("/api/admin/change-password", requireAdmin, async (req, res) => {
    try {
        const { currentPassword, newPassword } = req.body || {};

        if (!currentPassword || !newPassword || String(newPassword).length < 6) {
            return res.status(400).json({
                success: false,
                message: "New password must be at least 6 characters long."
            });
        }

        const db = getDB();
        const adminDoc = await db.collection("admin_settings").findOne({ key: "main_admin" });
        const activeHash = (adminDoc && adminDoc.passwordHash) || process.env.ADMIN_PASSWORD_HASH;

        const isMatch = await bcrypt.compare(String(currentPassword), activeHash);
        if (!isMatch) {
            return res.status(401).json({
                success: false,
                message: "Current password is incorrect!"
            });
        }

        const newHash = await bcrypt.hash(String(newPassword), 12);
        await db.collection("admin_settings").updateOne(
            { key: "main_admin" },
            { $set: { passwordHash: newHash } },
            { upsert: true }
        );

        res.json({
            success: true,
            message: "Password changed successfully! Use the new password for next login."
        });
    } catch (error) {
        console.error("Change Password Error:", error);
        res.status(500).json({ success: false, message: "Unable to change password" });
    }
});

app.get("/api/admin/download-backup", requireAdmin, async (req, res) => {
    try {
        const db = getDB();
        const products = await db.collection("products").find({}).toArray();
        const orders = await db.collection("orders").find({}).toArray();
        const customers = await db.collection("customers").find({}).toArray();
        const orderHistory = await db.collection("order_history").find({}).toArray();

        const backupPayload = {
            exportedAt: new Date().toISOString(),
            website: "JAY MAHADEV",
            counts: {
                products: products.length,
                orders: orders.length,
                customers: customers.length
            },
            products: products.map(({ _id, ...p }) => p),
            orders: orders.map(({ _id, ...o }) => o),
            customers: customers.map(({ _id, passwordHash, ...c }) => c),
            orderHistory: orderHistory.map(({ _id, ...h }) => h)
        };

        res.setHeader("Content-Disposition", `attachment; filename="Jay_Mahadev_Full_Backup_${Date.now()}.json"`);
        res.setHeader("Content-Type", "application/json");
        res.send(JSON.stringify(backupPayload, null, 2));
    } catch (error) {
        console.error("Backup Download Error:", error);
        res.status(500).json({ success: false, message: "Backup download failed" });
    }
});

app.get("/dashboard.html", requireAdmin, (req, res) => {
    res.setHeader("Cache-Control", "no-store, no-cache, must-revalidate, private");
    res.setHeader("Pragma", "no-cache");
    res.setHeader("Expires", "0");
    res.sendFile(path.join(__dirname, "dashboard.html"));
});

// ==============================
// CUSTOMER SESSION SECURITY
// ==============================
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

app.use("/api/customer", customerSession);

function requireCustomer(req, res, next) {
    if (req.session && req.session.customerId) {
        return next();
    }

    return res.status(401).json({
        success: false,
        message: "Customer login required"
    });
}

// ==============================
// CUSTOMER SIGNUP & LOGIN API
// ==============================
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

        const existingCustomer = await customerCollection.findOne({ phone: phone });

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

const customerLoginLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 15,
    standardHeaders: true,
    legacyHeaders: false
});

app.post("/api/customer/login", customerLoginLimiter, async (req, res) => {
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
        const customer = await db.collection("customers").findOne({ phone: phone });

        if (!customer || !(await bcrypt.compare(password, customer.passwordHash))) {
            return res.status(401).json({
                success: false,
                message: "Incorrect mobile number or password"
            });
        }

        if (customer.blocked === true) {
            return res.status(403).json({
                success: false,
                message: "Your account has been blocked by the administrator. Please contact support."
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
            { $set: { name: name, email: email } }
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

// ==============================
// CUSTOMER ADDRESS BOOK API
// ==============================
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
            ? customer.addresses.map(normalizeCustomerAddress)
            : [];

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

// ==============================
// CUSTOMER MY ORDERS API (MONGODB)
// ==============================
app.get("/api/customer/orders", requireCustomer, async (req, res) => {
    try {
        const db = getDB();
        const customer = await db.collection("customers").findOne({
            id: String(req.session.customerId)
        });

        const customerPhone = customer
            ? String(customer.phone || "").replace(/\D/g, "")
            : "";

        const allOrders = await db.collection("orders")
            .find({})
            .sort({ id: -1 })
            .toArray();

        const customerOrders = allOrders
            .filter(order => {
                const orderCustomerId = String(order.customerId || "");
                const orderPhone = String(order.phone || "").replace(/\D/g, "");
                if (orderCustomerId && orderCustomerId === String(req.session.customerId)) {
                    return true;
                }
                if (!orderCustomerId && customerPhone && orderPhone === customerPhone) {
                    return true;
                }
                return false;
            })
            .map(({ _id, _migrationKey, ...order }) => order);

        return res.json({
            success: true,
            orders: customerOrders
        });
    } catch (error) {
        console.error("CUSTOMER ORDERS ERROR:", error);
        return res.status(500).json({
            success: false,
            message: "Unable to load your orders"
        });
    }
});


// ==============================
// ADMIN CUSTOMER MANAGEMENT (CRM) API
// ==============================
app.get("/api/admin/customers", requireRole("Super Admin", "Order Manager"), async (req, res) => {
    try {
        const db = getDB();
        const customers = await db.collection("customers").find({}).toArray();
        const orders = await db.collection("orders").find({}).toArray();

        const enrichedCustomers = customers.map(({ _id, passwordHash, ...c }) => {
            const custId = String(c.id || "");
            const custPhone = String(c.phone || "").replace(/\D/g, "");

            const custOrders = orders
                .filter(o => {
                    const oCustId = String(o.customerId || "");
                    const oPhone = String(o.phone || "").replace(/\D/g, "");
                    return (oCustId && oCustId === custId) || (!oCustId && custPhone && oPhone === custPhone);
                })
                .map(({ _id: oid, _migrationKey, ...cleanOrder }) => cleanOrder)
                .sort((a, b) => Number(b.id) - Number(a.id));

            const validOrders = custOrders.filter(o => o.status !== "Cancelled" && o.status !== "Rejected");
            const totalSpending = validOrders.reduce((sum, o) => sum + (Number(o.total) || 0), 0);

            return {
                ...c,
                blocked: Boolean(c.blocked),
                notes: c.notes || "",
                totalOrders: custOrders.length,
                totalSpending: totalSpending,
                orders: custOrders
            };
        });

        enrichedCustomers.sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));

        res.json({ success: true, customers: enrichedCustomers });
    } catch (error) {
        console.error("Admin Customers Load Error:", error);
        res.status(500).json({ success: false, message: "Unable to load customers" });
    }
});

app.put("/api/admin/customers/:id/block", requireRole("Super Admin"), async (req, res) => {
    try {
        const custId = String(req.params.id || "").trim();
        const blocked = Boolean(req.body.blocked);

        const db = getDB();
        const result = await db.collection("customers").updateOne(
            { id: custId },
            { $set: { blocked: blocked } }
        );

        if (result.matchedCount === 0) {
            return res.status(404).json({ success: false, message: "Customer not found" });
        }

        res.json({
            success: true,
            message: blocked ? "Customer blocked successfully!" : "Customer unblocked successfully!"
        });
    } catch (error) {
        res.status(500).json({ success: false, message: "Unable to update customer status" });
    }
});

app.put("/api/admin/customers/:id/notes", requireRole("Super Admin", "Order Manager"), async (req, res) => {
    try {
        const custId = String(req.params.id || "").trim();
        const notes = String(req.body.notes || "").trim().slice(0, 1000);

        const db = getDB();
        const result = await db.collection("customers").updateOne(
            { id: custId },
            { $set: { notes: notes } }
        );

        if (result.matchedCount === 0) {
            return res.status(404).json({ success: false, message: "Customer not found" });
        }

        res.json({ success: true, message: "Customer notes saved successfully!" });
    } catch (error) {
        res.status(500).json({ success: false, message: "Unable to save notes" });
    }
});


// ==============================
// COUPON & DISCOUNT MANAGEMENT API
// ==============================
async function evaluateCouponForCart(db, rawCode, subtotal, phone, customerId) {
    const code = String(rawCode || "").trim().toUpperCase();
    if (!code) return { valid: false, message: "Please enter a coupon code." };

    const coupon = await db.collection("coupons").findOne({ code });
    if (!coupon) return { valid: false, message: "Invalid coupon code." };
    if (!coupon.active) return { valid: false, message: "This coupon is currently inactive." };

    if (coupon.expiryDate) {
        const expEnd = new Date(coupon.expiryDate + "T23:59:59");
        if (!isNaN(expEnd.getTime()) && Date.now() > expEnd.getTime()) {
            return { valid: false, message: "This coupon has expired." };
        }
    }

    const usageLimit = Number(coupon.usageLimit) || 0;
    const usedCount = Number(coupon.usedCount) || 0;
    if (usageLimit > 0 && usedCount >= usageLimit) {
        return { valid: false, message: "Coupon usage limit has been reached." };
    }

    const minOrder = Number(coupon.minOrderValue) || 0;
    if (subtotal < minOrder) {
        return { valid: false, message: `Minimum order value of ₹${minOrder} is required for this coupon.` };
    }

    if (coupon.firstOrderOnly) {
        const cleanPhone = String(phone || "").replace(/\D/g, "");
        if (!cleanPhone && !customerId) {
            return { valid: false, message: "Enter your mobile number first to verify First Order offer." };
        }
        const previousOrder = await db.collection("orders").findOne({
            $or: [
                ...(cleanPhone ? [{ phone: cleanPhone }] : []),
                ...(customerId ? [{ customerId: String(customerId) }] : [])
            ],
            status: { $nin: ["Cancelled", "Rejected"] }
        });
        if (previousOrder) {
            return { valid: false, message: "This coupon is valid only on your first order." };
        }
    }

    let discount = 0;
    const val = Number(coupon.discountValue) || 0;
    if (coupon.discountType === "percentage") {
        discount = (subtotal * val) / 100;
        const maxCap = Number(coupon.maxDiscount) || 0;
        if (maxCap > 0 && discount > maxCap) discount = maxCap;
    } else {
        discount = val;
    }

    discount = Math.min(subtotal, Math.round(discount * 100) / 100);
    return { valid: true, discount, coupon };
}

// Public: Validate coupon in customer cart
app.post("/api/coupons/apply", customerSession, async (req, res) => {
    try {
        const { code, subtotal, phone } = req.body || {};
        const db = getDB();
        const check = await evaluateCouponForCart(
            db,
            code,
            Number(subtotal) || 0,
            phone,
            req.session?.customerId || null
        );

        if (!check.valid) {
            return res.status(400).json({ success: false, message: check.message });
        }

        res.json({
            success: true,
            code: check.coupon.code,
            festivalTag: check.coupon.festivalTag || "",
            discount: check.discount,
            finalTotal: Math.max(0, (Number(subtotal) || 0) - check.discount),
            message: `Coupon "${check.coupon.code}" applied! You saved ₹${check.discount}.`
        });
    } catch (error) {
        res.status(500).json({ success: false, message: "Unable to apply coupon." });
    }
});

// Admin: Get all coupons
app.get("/api/admin/coupons", requireRole("Super Admin", "Product Manager"), async (req, res) => {
    try {
        const db = getDB();
        const coupons = await db.collection("coupons").find({}).sort({ createdAt: -1 }).toArray();
        res.json({ success: true, coupons: coupons.map(({ _id, ...c }) => c) });
    } catch (error) {
        res.status(500).json({ success: false, message: "Unable to load coupons" });
    }
});

// Admin: Create coupon
app.post("/api/admin/coupons", requireRole("Super Admin"), async (req, res) => {
    try {
        const b = req.body || {};
        const code = String(b.code || "").trim().toUpperCase().replace(/[^A-Z0-9_-]/g, "");
        const discountType = b.discountType === "fixed" ? "fixed" : "percentage";
        const discountValue = Number(b.discountValue) || 0;

        if (!code || discountValue <= 0) {
            return res.status(400).json({ success: false, message: "Valid Coupon Code and Discount Value are required." });
        }

        const db = getDB();
        const exists = await db.collection("coupons").findOne({ code });
        if (exists) {
            return res.status(409).json({ success: false, message: "This coupon code already exists." });
        }

        const newCoupon = {
            id: "CPN-" + Date.now(),
            code,
            discountType,
            discountValue,
            minOrderValue: Math.max(0, Number(b.minOrderValue) || 0),
            maxDiscount: Math.max(0, Number(b.maxDiscount) || 0),
            expiryDate: String(b.expiryDate || "").trim(),
            usageLimit: Math.max(0, Number(b.usageLimit) || 0),
            usedCount: 0,
            firstOrderOnly: Boolean(b.firstOrderOnly),
            festivalTag: String(b.festivalTag || "").trim().slice(0, 60),
            active: b.active !== false,
            createdAt: new Date().toISOString()
        };

        await db.collection("coupons").insertOne(newCoupon);
        res.status(201).json({ success: true, message: "Coupon created successfully!" });
    } catch (error) {
        res.status(500).json({ success: false, message: "Unable to create coupon" });
    }
});

// Admin: Edit coupon
app.put("/api/admin/coupons/:id", requireRole("Super Admin"), async (req, res) => {
    try {
        const id = String(req.params.id || "").trim();
        const b = req.body || {};
        const code = String(b.code || "").trim().toUpperCase().replace(/[^A-Z0-9_-]/g, "");
        const discountType = b.discountType === "fixed" ? "fixed" : "percentage";
        const discountValue = Number(b.discountValue) || 0;

        if (!code || discountValue <= 0) {
            return res.status(400).json({ success: false, message: "Valid Coupon Code and Discount Value are required." });
        }

        const db = getDB();
        const duplicate = await db.collection("coupons").findOne({ code, id: { $ne: id } });
        if (duplicate) {
            return res.status(409).json({ success: false, message: "Another coupon with this code already exists." });
        }

        const updateData = {
            code,
            discountType,
            discountValue,
            minOrderValue: Math.max(0, Number(b.minOrderValue) || 0),
            maxDiscount: Math.max(0, Number(b.maxDiscount) || 0),
            expiryDate: String(b.expiryDate || "").trim(),
            usageLimit: Math.max(0, Number(b.usageLimit) || 0),
            firstOrderOnly: Boolean(b.firstOrderOnly),
            festivalTag: String(b.festivalTag || "").trim().slice(0, 60),
            active: b.active !== false
        };

        const result = await db.collection("coupons").updateOne({ id }, { $set: updateData });
        if (result.matchedCount === 0) {
            return res.status(404).json({ success: false, message: "Coupon not found" });
        }

        res.json({ success: true, message: "Coupon updated successfully!" });
    } catch (error) {
        res.status(500).json({ success: false, message: "Unable to update coupon" });
    }
});

// Admin: Delete coupon
app.delete("/api/admin/coupons/:id", requireRole("Super Admin"), async (req, res) => {
    try {
        const id = String(req.params.id || "").trim();
        const db = getDB();
        const result = await db.collection("coupons").deleteOne({ id });
        if (result.deletedCount === 0) {
            return res.status(404).json({ success: false, message: "Coupon not found" });
        }
        res.json({ success: true, message: "Coupon deleted successfully!" });
    } catch (error) {
        res.status(500).json({ success: false, message: "Unable to delete coupon" });
    }
});


// ==============================
// WEBSITE CMS & SETTINGS API
// ==============================
const defaultCmsSettings = {
    key: "website_cms",
    announcementEnabled: true,
    maintenanceMode: false,
    maintenanceMessage: "We are currently updating our store to serve you better. Please check back shortly! 🙏",
    banners: [],
    privacyPolicy: "Your privacy is important to us. We collect customer name, mobile number, and delivery address solely to process and deliver your orders safely.",
    termsConditions: "All products are genuine. Orders once dispatched cannot be cancelled. Please verify your delivery address and mobile number before placing an order.",
    returnPolicy: "Returns or replacements are accepted within 7 days only for damaged or wrong products delivered with unboxing video proof.",
    socialLinks: {
        instagram: "",
        facebook: "",
        youtube: "",
        whatsapp: "https://wa.me/919213665010"
    }
};

// Public: Load CMS Settings for Customer Store
app.get("/api/website-settings", async (req, res) => {
    try {
        const db = getDB();
        let settings = await db.collection("website_cms").findOne({ key: "website_cms" });
        if (!settings) {
            await db.collection("website_cms").insertOne({ ...defaultCmsSettings });
            settings = defaultCmsSettings;
        }
        const { _id, key, ...cleanSettings } = settings;
        res.json({ success: true, settings: cleanSettings });
    } catch (error) {
        res.json({ success: true, settings: defaultCmsSettings });
    }
});

// Admin: Update Website CMS Settings
app.put("/api/admin/website-settings", requireRole("Super Admin"), async (req, res) => {
    try {
        const b = req.body || {};
        const updatePayload = {
            key: "website_cms",
            announcementEnabled: Boolean(b.announcementEnabled),
            announcementText: String(b.announcementText || "").trim().slice(0, 300),
            maintenanceMode: Boolean(b.maintenanceMode),
            maintenanceMessage: String(b.maintenanceMessage || "").trim().slice(0, 500),
            banners: Array.isArray(b.banners) ? b.banners.slice(0, 10) : [],
            privacyPolicy: String(b.privacyPolicy || "").trim(),
            termsConditions: String(b.termsConditions || "").trim(),
            returnPolicy: String(b.returnPolicy || "").trim(),
            socialLinks: {
                instagram: String(b.socialLinks?.instagram || "").trim(),
                facebook: String(b.socialLinks?.facebook || "").trim(),
                youtube: String(b.socialLinks?.youtube || "").trim(),
                whatsapp: String(b.socialLinks?.whatsapp || "").trim()
            }
        };

        const db = getDB();
        await db.collection("website_cms").updateOne(
            { key: "website_cms" },
            { $set: updatePayload },
            { upsert: true }
        );

        res.json({ success: true, message: "Website settings & CMS updated successfully!" });
    } catch (error) {
        console.error("CMS Update Error:", error);
        res.status(500).json({ success: false, message: "Unable to save website settings" });
    }
});


// ==============================
// WHATSAPP, NOTIFICATIONS & SHIPPING MANAGEMENT API
// ==============================
const defaultOperationsSettings = {
    key: "operations_settings",
    notifications: {
        whatsappOrderEnabled: true,
        newOrderAlert: true,
        customerEnquiryAlert: true,
        adminEmailEnabled: false,
        adminAlertEmail: "",
        smsEnabled: false,
        lowStockAlertEnabled: true,
        templates: {
            confirmed: "🙏 Jay Mahadev {name}! Your Order #{orderId} of ₹{total} has been CONFIRMED. Thank you for shopping with JAY MAHADEV!",
            shipped: "🚚 Jay Mahadev {name}! Your Order #{orderId} has been SHIPPED via {courier}. Tracking ID: {trackingId}. Expected Delivery: {deliveryTime}.",
            delivered: "✅ Jay Mahadev {name}! Your Order #{orderId} has been DELIVERED. We hope you love our Ayurvedic products! 🙏"
        }
    },
    shipping: {
        defaultCharge: 50,
        freeShippingAbove: 499,
        estimatedDeliveryTime: "3-5 Working Days",
        deliveryAreas: "All Gujarat & Major Cities Across India",
        serviceablePincodes: "",
        defaultCourier: "DTDC / Delhivery",
        locationRates: []
    }
};

function calculateShippingFee(shippingCfg, pincode, subtotal) {
    const cfg = shippingCfg || defaultOperationsSettings.shipping;
    const cleanPin = String(pincode || "").trim();

    if (cfg.serviceablePincodes && cfg.serviceablePincodes.trim()) {
        const allowedPins = cfg.serviceablePincodes
            .split(",")
            .map(p => p.trim())
            .filter(Boolean);
        if (allowedPins.length > 0 && cleanPin && !allowedPins.includes(cleanPin)) {
            return {
                serviceable: false,
                charge: 0,
                message: `Sorry, delivery is currently not available for Pincode ${cleanPin}.`
            };
        }
    }

    const freeAbove = Number(cfg.freeShippingAbove) || 0;
    if (freeAbove > 0 && subtotal >= freeAbove) {
        return {
            serviceable: true,
            charge: 0,
            estimatedTime: cfg.estimatedDeliveryTime || "3-5 Working Days",
            message: `🎉 Eligible for FREE Delivery (Orders above ₹${freeAbove})!`
        };
    }

    let charge = Math.max(0, Number(cfg.defaultCharge) || 0);
    if (cleanPin && Array.isArray(cfg.locationRates)) {
        const matchedLoc = cfg.locationRates.find(r =>
            String(r.pincode || "").trim() === cleanPin ||
            (r.prefix && cleanPin.startsWith(String(r.prefix).trim()))
        );
        if (matchedLoc) {
            charge = Math.max(0, Number(matchedLoc.charge) || 0);
        }
    }

    return {
        serviceable: true,
        charge,
        estimatedTime: cfg.estimatedDeliveryTime || "3-5 Working Days",
        message: charge === 0
            ? "🎉 FREE Delivery!"
            : `🚚 Shipping Charge: ₹${charge} (Est. ${cfg.estimatedDeliveryTime || "3-5 Working Days"})`
    };
}

// Public: Get Shipping Rules & Check Pincode
app.get("/api/shipping-info", async (req, res) => {
    try {
        const db = getDB();
        let ops = await db.collection("operations_settings").findOne({ key: "operations_settings" });
        if (!ops) ops = defaultOperationsSettings;

        const pincode = String(req.query.pincode || "").trim();
        const subtotal = Number(req.query.subtotal) || 0;
        const calc = calculateShippingFee(ops.shipping, pincode, subtotal);

        res.json({
            success: true,
            shipping: {
                defaultCharge: ops.shipping?.defaultCharge ?? 50,
                freeShippingAbove: ops.shipping?.freeShippingAbove ?? 499,
                estimatedDeliveryTime: ops.shipping?.estimatedDeliveryTime || "3-5 Working Days",
                deliveryAreas: ops.shipping?.deliveryAreas || ""
            },
            check: calc
        });
    } catch (error) {
        res.status(500).json({ success: false, message: "Unable to check shipping" });
    }
});

// Public: Customer Enquiry Submission
app.post("/api/enquiries", async (req, res) => {
    try {
        const name = String(req.body.name || "").trim().slice(0, 80);
        const phone = String(req.body.phone || "").trim().slice(0, 20);
        const message = String(req.body.message || "").trim().slice(0, 1000);

        if (!name || !phone || !message) {
            return res.status(400).json({ success: false, message: "Name, mobile and message are required." });
        }

        const db = getDB();
        await db.collection("enquiries").insertOne({
            id: "ENQ-" + Date.now(),
            name,
            phone,
            message,
            date: new Date().toLocaleString("en-IN"),
            createdAt: new Date().toISOString()
        });

        res.status(201).json({ success: true, message: "Thank you! Your enquiry has been sent to JAY MAHADEV." });
    } catch (error) {
        res.status(500).json({ success: false, message: "Unable to submit enquiry" });
    }
});

// Admin: Get Operations Settings (Notifications + Shipping) & Enquiries
app.get("/api/admin/operations-settings", requireRole("Super Admin", "Order Manager"), async (req, res) => {
    try {
        const db = getDB();
        let ops = await db.collection("operations_settings").findOne({ key: "operations_settings" });
        if (!ops) {
            await db.collection("operations_settings").insertOne({ ...defaultOperationsSettings });
            ops = defaultOperationsSettings;
        }
        const enquiries = await db.collection("enquiries").find({}).sort({ createdAt: -1 }).limit(50).toArray();
        const { _id, key, ...cleanOps } = ops;

        res.json({
            success: true,
            settings: cleanOps,
            enquiries: enquiries.map(({ _id: eid, ...e }) => e)
        });
    } catch (error) {
        res.status(500).json({ success: false, message: "Unable to load settings" });
    }
});

// Admin: Save Operations Settings
app.put("/api/admin/operations-settings", requireRole("Super Admin"), async (req, res) => {
    try {
        const b = req.body || {};
        const payload = {
            key: "operations_settings",
            notifications: {
                whatsappOrderEnabled: Boolean(b.notifications?.whatsappOrderEnabled),
                newOrderAlert: Boolean(b.notifications?.newOrderAlert),
                customerEnquiryAlert: Boolean(b.notifications?.customerEnquiryAlert),
                adminEmailEnabled: Boolean(b.notifications?.adminEmailEnabled),
                adminAlertEmail: String(b.notifications?.adminAlertEmail || "").trim(),
                smsEnabled: Boolean(b.notifications?.smsEnabled),
                lowStockAlertEnabled: Boolean(b.notifications?.lowStockAlertEnabled),
                templates: {
                    confirmed: String(b.notifications?.templates?.confirmed || defaultOperationsSettings.notifications.templates.confirmed).trim(),
                    shipped: String(b.notifications?.templates?.shipped || defaultOperationsSettings.notifications.templates.shipped).trim(),
                    delivered: String(b.notifications?.templates?.delivered || defaultOperationsSettings.notifications.templates.delivered).trim()
                }
            },
            shipping: {
                defaultCharge: Math.max(0, Number(b.shipping?.defaultCharge) || 0),
                freeShippingAbove: Math.max(0, Number(b.shipping?.freeShippingAbove) || 0),
                estimatedDeliveryTime: String(b.shipping?.estimatedDeliveryTime || "3-5 Working Days").trim(),
                deliveryAreas: String(b.shipping?.deliveryAreas || "").trim(),
                serviceablePincodes: String(b.shipping?.serviceablePincodes || "").trim(),
                defaultCourier: String(b.shipping?.defaultCourier || "DTDC / Delhivery").trim(),
                locationRates: Array.isArray(b.shipping?.locationRates) ? b.shipping.locationRates : []
            }
        };

        const db = getDB();
        await db.collection("operations_settings").updateOne(
            { key: "operations_settings" },
            { $set: payload },
            { upsert: true }
        );

        res.json({ success: true, message: "WhatsApp, Notifications & Shipping settings saved!" });
    } catch (error) {
        res.status(500).json({ success: false, message: "Unable to save settings" });
    }
});

// Admin: Update Order Shipment & Tracking Details
app.put("/api/admin/orders/:id/shipment", requireRole("Super Admin", "Order Manager"), async (req, res) => {
    try {
        const orderId = String(req.params.id || "").trim();
        const courierCompany = String(req.body.courierCompany || "").trim();
        const trackingId = String(req.body.trackingId || "").trim();
        const shipmentStatus = String(req.body.shipmentStatus || "Pending").trim();

        const db = getDB();
        const result = await db.collection("orders").updateOne(
            { id: orderId },
            {
                $set: {
                    courierCompany,
                    trackingId,
                    shipmentStatus,
                    ...(shipmentStatus === "Delivered" ? { status: "Delivered" } : {}),
                    ...(shipmentStatus === "In Transit" || shipmentStatus === "Dispatched" ? { status: "Shipped" } : {})
                }
            }
        );

        if (result.matchedCount === 0) {
            return res.status(404).json({ success: false, message: "Order not found" });
        }

        res.json({ success: true, message: "Shipment & Tracking details updated!" });
    } catch (error) {
        res.status(500).json({ success: false, message: "Unable to update shipment" });
    }
});


// ==============================
// PUBLIC LIVE ORDER TRACKING API
// ==============================
app.get("/api/track-order", async (req, res) => {
    try {
        const query = String(req.query.q || "").trim();
        if (!query) {
            return res.status(400).json({ success: false, message: "Please enter Order ID or Mobile Number." });
        }

        const cleanPhone = query.replace(/\D/g, "");
        const db = getDB();

        const matchedOrders = await db.collection("orders")
            .find({
                $or: [
                    { id: query },
                    ...(cleanPhone.length === 10 ? [{ phone: cleanPhone }] : [])
                ]
            })
            .sort({ id: -1 })
            .limit(10)
            .toArray();

        if (!matchedOrders || matchedOrders.length === 0) {
            return res.status(404).json({
                success: false,
                message: "No order found with this Order ID or Mobile Number."
            });
        }

        const safeOrders = matchedOrders.map(({ _id, _migrationKey, ...o }) => ({
            id: o.id,
            customerName: o.customerName,
            date: o.date,
            status: o.status || "Pending",
            shipmentStatus: o.shipmentStatus || "Pending Dispatch",
            courierCompany: o.courierCompany || "",
            trackingId: o.trackingId || "",
            total: o.total,
            items: (o.items || []).map(i => ({ name: i.name, quantity: i.quantity, price: i.price }))
        }));

        res.json({ success: true, orders: safeOrders });
    } catch (error) {
        console.error("Track Order Error:", error);
        res.status(500).json({ success: false, message: "Unable to track order right now." });
    }
});


// ==============================
// PAYMENT & UPI QR MANAGEMENT API
// ==============================
const defaultPaymentSettings = {
    key: "payment_settings",
    codEnabled: true,
    upiEnabled: true,
    upiId: "9213665010@ybl",
    upiMerchantName: "JAY MAHADEV",
    upiQrImage: "",
    upiInstructions: "Scan the QR code using GPay, PhonePe, Paytm or any UPI app and enter the 12-digit UTR / Reference Number below."
};

// Public: Get Payment Options for Customer Checkout
app.get("/api/payment-settings", async (req, res) => {
    try {
        const db = getDB();
        let pay = await db.collection("payment_settings").findOne({ key: "payment_settings" });
        if (!pay) {
            await db.collection("payment_settings").insertOne({ ...defaultPaymentSettings });
            pay = defaultPaymentSettings;
        }
        const { _id, key, ...cleanPay } = pay;
        res.json({ success: true, payment: cleanPay });
    } catch (error) {
        res.json({ success: true, payment: defaultPaymentSettings });
    }
});

// Admin: Save Payment & UPI Settings
app.put("/api/admin/payment-settings", requireRole("Super Admin"), async (req, res) => {
    try {
        const b = req.body || {};
        const payload = {
            key: "payment_settings",
            codEnabled: b.codEnabled !== false,
            upiEnabled: Boolean(b.upiEnabled),
            upiId: String(b.upiId || "").trim().slice(0, 100),
            upiMerchantName: String(b.upiMerchantName || "JAY MAHADEV").trim().slice(0, 80),
            upiQrImage: String(b.upiQrImage || "").trim(),
            upiInstructions: String(b.upiInstructions || defaultPaymentSettings.upiInstructions).trim().slice(0, 400)
        };

        if (!payload.codEnabled && !payload.upiEnabled) {
            return res.status(400).json({
                success: false,
                message: "At least one payment method (COD or UPI) must remain enabled."
            });
        }

        const db = getDB();
        await db.collection("payment_settings").updateOne(
            { key: "payment_settings" },
            { $set: payload },
            { upsert: true }
        );

        res.json({ success: true, message: "Payment & UPI QR settings saved successfully!" });
    } catch (error) {
        console.error("Save Payment Settings Error:", error);
        res.status(500).json({ success: false, message: "Unable to save payment settings" });
    }
});

// Admin: Verify / Update Order Payment Status
app.put("/api/admin/orders/:id/payment-status", requireRole("Super Admin", "Order Manager"), async (req, res) => {
    try {
        const orderId = String(req.params.id || "").trim();
        const paymentStatus = String(req.body.paymentStatus || "Pending Verification").trim();
        const allowedStatuses = ["COD Pending", "Pending Verification", "Paid", "Failed"];

        if (!allowedStatuses.includes(paymentStatus)) {
            return res.status(400).json({ success: false, message: "Invalid payment status" });
        }

        const db = getDB();
        const result = await db.collection("orders").updateOne(
            { id: orderId },
            { $set: { paymentStatus } }
        );

        if (result.matchedCount === 0) {
            return res.status(404).json({ success: false, message: "Order not found" });
        }

        res.json({ success: true, message: `Payment status updated to "${paymentStatus}"!` });
    } catch (error) {
        res.status(500).json({ success: false, message: "Unable to update payment status" });
    }
});


// ==============================
// LOYALTY WALLET, REFERRAL & ABANDONED CART API
// ==============================
const defaultLoyaltySettings = {
    key: "loyalty_settings",
    walletEnabled: true,
    cashbackPercent: 5,
    maxRedeemPercent: 25,
    referralBonusCoins: 50,
    abandonedReminderTemplate: "🙏 Jay Mahadev {name}! You left items worth ₹{total} in your JAY MAHADEV cart ({items}). Complete your order now before stock runs out!"
};

// Public: Get Loyalty & Referral Info for a Phone/Customer
app.get("/api/loyalty/status", customerSession, async (req, res) => {
    try {
        const db = getDB();
        let cfg = await db.collection("loyalty_settings").findOne({ key: "loyalty_settings" });
        if (!cfg) {
            await db.collection("loyalty_settings").insertOne({ ...defaultLoyaltySettings });
            cfg = defaultLoyaltySettings;
        }

        const phone = String(req.query.phone || "").replace(/\D/g, "");
        const custId = req.session?.customerId || null;

        let customer = null;
        if (custId) {
            customer = await db.collection("customers").findOne({ id: String(custId) });
        } else if (phone.length === 10) {
            customer = await db.collection("customers").findOne({ phone });
        }

        let referralCode = "";
        if (customer) {
            referralCode = customer.referralCode || ("JM" + String(customer.phone || "").slice(-4) + String(customer.id || "").slice(-3)).toUpperCase();
            if (!customer.referralCode && referralCode) {
                await db.collection("customers").updateOne({ id: customer.id }, { $set: { referralCode } });
            }
        }

        res.json({
            success: true,
            walletEnabled: cfg.walletEnabled !== false,
            cashbackPercent: Number(cfg.cashbackPercent) || 0,
            maxRedeemPercent: Number(cfg.maxRedeemPercent) || 25,
            referralBonusCoins: Number(cfg.referralBonusCoins) || 0,
            walletBalance: customer ? (Number(customer.walletBalance) || 0) : 0,
            referralCode
        });
    } catch (error) {
        res.status(500).json({ success: false, message: "Unable to load wallet status" });
    }
});

// Public: Track Abandoned Cart when items exist in cart
app.post("/api/cart/track-abandoned", customerSession, async (req, res) => {
    try {
        const { sessionKey, customerName, phone, items, total } = req.body || {};
        const key = String(sessionKey || "").trim();
        if (!key || !Array.isArray(items) || items.length === 0) {
            return res.json({ success: true });
        }

        const db = getDB();
        await db.collection("abandoned_carts").updateOne(
            { sessionKey: key },
            {
                $set: {
                    sessionKey: key,
                    customerName: String(customerName || "Guest Visitor").trim().slice(0, 80),
                    phone: String(phone || "").replace(/\D/g, "").slice(0, 15),
                    items: items.slice(0, 20).map(i => ({
                        name: String(i.name || "").slice(0, 100),
                        quantity: Number(i.quantity) || 1,
                        price: Number(i.price) || 0
                    })),
                    total: Number(total) || 0,
                    recovered: false,
                    updatedAt: new Date().toISOString(),
                    date: new Date().toLocaleString("en-IN")
                }
            },
            { upsert: true }
        );

        res.json({ success: true });
    } catch (error) {
        res.json({ success: false });
    }
});

// Admin: Get Loyalty Settings & Abandoned Carts
app.get("/api/admin/loyalty-abandoned", requireRole("Super Admin", "Order Manager"), async (req, res) => {
    try {
        const db = getDB();
        let cfg = await db.collection("loyalty_settings").findOne({ key: "loyalty_settings" });
        if (!cfg) {
            await db.collection("loyalty_settings").insertOne({ ...defaultLoyaltySettings });
            cfg = defaultLoyaltySettings;
        }
        const carts = await db.collection("abandoned_carts")
            .find({ recovered: { $ne: true } })
            .sort({ updatedAt: -1 })
            .limit(50)
            .toArray();

        const { _id, key, ...cleanCfg } = cfg;
        res.json({
            success: true,
            settings: cleanCfg,
            abandonedCarts: carts.map(({ _id: cid, ...c }) => c)
        });
    } catch (error) {
        res.status(500).json({ success: false, message: "Unable to load loyalty & abandoned carts" });
    }
});

// Admin: Save Loyalty & Referral Settings
app.put("/api/admin/loyalty-settings", requireRole("Super Admin"), async (req, res) => {
    try {
        const b = req.body || {};
        const payload = {
            key: "loyalty_settings",
            walletEnabled: b.walletEnabled !== false,
            cashbackPercent: Math.min(50, Math.max(0, Number(b.cashbackPercent) || 0)),
            maxRedeemPercent: Math.min(100, Math.max(0, Number(b.maxRedeemPercent) || 0)),
            referralBonusCoins: Math.max(0, Number(b.referralBonusCoins) || 0),
            abandonedReminderTemplate: String(b.abandonedReminderTemplate || defaultLoyaltySettings.abandonedReminderTemplate).trim().slice(0, 500)
        };

        const db = getDB();
        await db.collection("loyalty_settings").updateOne(
            { key: "loyalty_settings" },
            { $set: payload },
            { upsert: true }
        );

        res.json({ success: true, message: "Loyalty Wallet & Referral settings saved!" });
    } catch (error) {
        res.status(500).json({ success: false, message: "Unable to save loyalty settings" });
    }
});

// Admin: Delete / Mark Recovered Abandoned Cart
app.delete("/api/admin/abandoned-carts/:sessionKey", requireRole("Super Admin", "Order Manager"), async (req, res) => {
    try {
        const key = String(req.params.sessionKey || "").trim();
        const db = getDB();
        await db.collection("abandoned_carts").deleteOne({ sessionKey: key });
        res.json({ success: true, message: "Abandoned cart removed!" });
    } catch (error) {
        res.status(500).json({ success: false, message: "Unable to remove abandoned cart" });
    }
});




// ==============================
// ORDERS API (MONGODB)
// ==============================
app.get("/api/orders", requireAdmin, async (req, res) => {
    try {
        const db = getDB();
        const orders = await db.collection("orders").find({}).toArray();
        const cleanOrders = orders.map(({ _id, _migrationKey, ...order }) => order);
        res.json(cleanOrders);
    } catch (error) {
        console.error("MongoDB Admin Orders Error:", error);
        res.status(500).json({
            success: false,
            message: "Unable to load orders"
        });
    }
});

app.post("/api/orders", customerSession, async (req, res) => {
    const {
        customerName,
        phone,
        address,
        pincode,
        items,
        couponCode,
        paymentMethod,
        upiTransactionId,
        useWalletCoins,
        referralCodeUsed,
        cartSessionKey
    } = req.body || {};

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

        const totalQuantity = (quantityMap.get(productId) || 0) + quantity;

        if (totalQuantity > 100) {
            return res.status(400).json({
                success: false,
                message: "Maximum quantity per product is 100."
            });
        }

        quantityMap.set(productId, totalQuantity);
    }

    const db = getDB();
    await ensureProductIds(db);

    const blockedCustomer = await db.collection("customers").findOne({
        $or: [
            { phone: String(phone) },
            ...(req.session?.customerId ? [{ id: String(req.session.customerId) }] : [])
        ],
        blocked: true
    });

    if (blockedCustomer) {
        return res.status(403).json({
            success: false,
            message: "Your account is blocked. You cannot place online orders."
        });
    }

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
                    p => String(p.id) === productId || String(p._id) === productId
                );

                if (!product) {
                    const error = new Error("Product not found.");
                    error.status = 400;
                    throw error;
                }

                const stock = Number(product.stock);

                if (!Number.isSafeInteger(stock) || stock < quantity) {
                    const error = new Error("Insufficient stock for " + product.name);
                    error.status = 409;
                    throw error;
                }

                const regularPrice = Number(product.price);
                const discountPrice = Number(product.discountPrice);

                const price =
                    Number.isFinite(discountPrice) && discountPrice > 0 && discountPrice < regularPrice
                        ? discountPrice
                        : regularPrice;

                if (!Number.isFinite(price) || price <= 0) {
                    const error = new Error("Invalid product price.");
                    error.status = 400;
                    throw error;
                }

                const priceCents = Math.round(price * 100);
                totalCents += priceCents * quantity;

                const stockUpdate = await db.collection("products").updateOne(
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
                    const error = new Error("Stock changed. Please try again.");
                    error.status = 409;
                    throw error;
                }

                verifiedItems.push({
                    id: String(product.id),
                    name: product.name,
                    price: price,
                    quantity: quantity
                });
            }

            const now = new Date();
            let orderId = Date.now();

            while (await db.collection("orders").findOne({ id: orderId }, { session })) {
                orderId++;
            }

            const rawSubtotal = totalCents / 100;
            let appliedDiscount = 0;
            let appliedCouponCode = "";

            if (couponCode && String(couponCode).trim()) {
                const cpnCheck = await evaluateCouponForCart(
                    db,
                    couponCode,
                    rawSubtotal,
                    phone,
                    req.session?.customerId || null
                );
                if (!cpnCheck.valid) {
                    const err = new Error(cpnCheck.message);
                    err.status = 400;
                    throw err;
                }
                appliedDiscount = cpnCheck.discount;
                appliedCouponCode = cpnCheck.coupon.code;

                await db.collection("coupons").updateOne(
                    { id: cpnCheck.coupon.id },
                    { $inc: { usedCount: 1 } },
                    { session }
                );
            }

            const opsDoc = await db.collection("operations_settings").findOne({ key: "operations_settings" });
            const shipCheck = calculateShippingFee(
                opsDoc ? opsDoc.shipping : defaultOperationsSettings.shipping,
                pincode,
                Math.max(0, rawSubtotal - appliedDiscount)
            );

            if (!shipCheck.serviceable) {
                const err = new Error(shipCheck.message);
                err.status = 400;
                throw err;
            }

            const shippingCharge = shipCheck.charge || 0;
            const afterCouponSubtotal = Math.max(0, rawSubtotal - appliedDiscount);

            // Loyalty Wallet Redeem & Earn
            const loyaltyCfg = (await db.collection("loyalty_settings").findOne({ key: "loyalty_settings" })) || defaultLoyaltySettings;
            const cleanPhone = String(phone).replace(/\D/g, "");
            const customerDoc = await db.collection("customers").findOne({
                $or: [
                    ...(req.session?.customerId ? [{ id: String(req.session.customerId) }] : []),
                    ...(cleanPhone ? [{ phone: cleanPhone }] : [])
                ]
            });

            let walletRedeemed = 0;
            if (loyaltyCfg.walletEnabled && useWalletCoins && customerDoc) {
                const availBalance = Math.max(0, Number(customerDoc.walletBalance) || 0);
                const maxAllowed = Math.floor((afterCouponSubtotal * (Number(loyaltyCfg.maxRedeemPercent) || 25)) / 100);
                walletRedeemed = Math.min(availBalance, maxAllowed);
            }

            const finalOrderTotal = Math.max(0, Math.round((afterCouponSubtotal - walletRedeemed + shippingCharge) * 100) / 100);

            let coinsEarned = 0;
            if (loyaltyCfg.walletEnabled && (Number(loyaltyCfg.cashbackPercent) || 0) > 0) {
                coinsEarned = Math.floor((finalOrderTotal * Number(loyaltyCfg.cashbackPercent)) / 100);
            }

            if (customerDoc) {
                const netCoinChange = coinsEarned - walletRedeemed;
                await db.collection("customers").updateOne(
                    { id: customerDoc.id },
                    { $inc: { walletBalance: netCoinChange } },
                    { session }
                );

                // First-order Referral Bonus
                const refInput = String(referralCodeUsed || "").trim().toUpperCase();
                if (refInput && !customerDoc.referralRewarded && (Number(loyaltyCfg.referralBonusCoins) || 0) > 0) {
                    const referrer = await db.collection("customers").findOne({
                        referralCode: refInput,
                        id: { $ne: customerDoc.id }
                    });
                    if (referrer) {
                        const bonus = Number(loyaltyCfg.referralBonusCoins) || 0;
                        await db.collection("customers").updateOne({ id: referrer.id }, { $inc: { walletBalance: bonus } }, { session });
                        await db.collection("customers").updateOne({ id: customerDoc.id }, { $inc: { walletBalance: bonus }, $set: { referralRewarded: true } }, { session });
                    }
                }
            }

            if (cartSessionKey) {
                await db.collection("abandoned_carts").deleteOne({ sessionKey: String(cartSessionKey) }, { session });
            }

            const chosenMethod = paymentMethod === "UPI" ? "UPI" : "COD";
            const cleanUtr = String(upiTransactionId || "").trim().replace(/[^a-zA-Z0-9]/g, "").slice(0, 35);

            if (chosenMethod === "UPI" && cleanUtr.length < 6) {
                const err = new Error("Please enter a valid UPI Transaction / UTR Reference Number (minimum 6 characters).");
                err.status = 400;
                throw err;
            }

            newOrder = {
                id: orderId,
                customerId: req.session?.customerId || null,
                customerName: String(customerName).trim(),
                phone: String(phone),
                address: String(address).trim(),
                pincode: String(pincode),
                items: verifiedItems,
                subtotal: rawSubtotal,
                couponCode: appliedCouponCode,
                discount: appliedDiscount,
                shippingCharge: shippingCharge,
                total: finalOrderTotal,
                paymentMethod: chosenMethod,
                upiTransactionId: chosenMethod === "UPI" ? cleanUtr : "",
                paymentStatus: chosenMethod === "UPI" ? "Pending Verification" : "COD Pending",
                courierCompany: (opsDoc?.shipping?.defaultCourier) || "",
                trackingId: "",
                shipmentStatus: "Pending Dispatch",
                status: "Pending",
                date: now.toLocaleString("en-IN")
            };

            await db.collection("orders").insertOne(newOrder, { session });

            await db.collection("order_history").insertOne(
                {
                    _migrationKey: "live-" + orderId + "-" + Math.random().toString(36).slice(2),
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
            message: error.status ? error.message : "Order could not be saved. Please try again."
        });
    } finally {
        await session.endSession();
    }
});

// CUSTOMER ORDER TRACKING API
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
                    { $eq: [{ $toString: "$id" }, orderId] },
                    { $eq: [{ $trim: { input: { $toString: "$phone" } } }, phone] }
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

// DELETE ORDER - MONGODB ADMIN ONLY
app.delete("/api/orders/:id", requireAdmin, async (req, res) => {
    try {
        const orderId = String(req.params.id || "").trim();
        const db = getDB();

        const result = await db.collection("orders").deleteOne({
            $expr: {
                $eq: [{ $toString: "$id" }, orderId]
            }
        });

        if (result.deletedCount === 0) {
            return res.status(404).json({
                success: false,
                message: "Order not found"
            });
        }

        res.json({
            success: true,
            message: "Order deleted successfully"
        });
    } catch (error) {
        console.error("Delete Order Error:", error);
        res.status(500).json({
            success: false,
            message: "Unable to delete order"
        });
    }
});

// UPDATE ORDER STATUS
app.put("/api/orders/:id", requireAdmin, async (req, res) => {
    try {
        const orderId = String(req.params.id || "").trim();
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
                $eq: [{ $toString: "$id" }, orderId]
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
            { $set: { status: newStatus } }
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
// PRODUCTS API (PROTECTED & ISOLATED PER PRODUCT)
// ==============================

// GET ALL PRODUCTS
app.get("/api/products", async (req, res) => {
    try {
        const db = getDB();
        await ensureProductIds(db);

        const products = await db.collection("products").find({}).toArray();

        const cleanProducts = products.map(({ _id, _migrationKey, ...product }) => ({
            ...product,
            id: String(product.id || _id.toString())
        }));

        res.json(cleanProducts);
    } catch (error) {
        console.error("MongoDB Products Error:", error);
        res.status(500).json({
            success: false,
            message: "Unable to load products"
        });
    }
});

// ADD NEW PRODUCT

// ADD NEW PRODUCT
app.post("/api/products", requireAdmin, async (req, res) => {
    try {
        const product = req.body;

        if (!product || typeof product !== "object" || Array.isArray(product)) {
            return res.status(400).json({
                success: false,
                message: "Invalid product data"
            });
        }

        const { _id, _migrationKey, ...cleanProduct } = product;

        cleanProduct.id = String(cleanProduct.id || ("JM-" + Date.now())).trim();
        cleanProduct.name = String(cleanProduct.name || "").trim();
        cleanProduct.price = Number(cleanProduct.price) || 0;
        cleanProduct.stock = Number(cleanProduct.stock) || 0;
        cleanProduct.discountPrice = Number(cleanProduct.discountPrice) || 0;
        cleanProduct.category = String(cleanProduct.category || "other").trim();
        cleanProduct.description = String(cleanProduct.description || "").trim();
        cleanProduct.terms = String(cleanProduct.terms || "").trim();
        cleanProduct.manufacturer = String(cleanProduct.manufacturer || "").trim();
        cleanProduct.images = Array.isArray(cleanProduct.images) ? cleanProduct.images : [];

        if (!cleanProduct.name || cleanProduct.price <= 0) {
            return res.status(400).json({
                success: false,
                message: "Product name and valid price are required"
            });
        }

        const db = getDB();
        const productsCol = db.collection("products");

        // જો MongoDB માં કોઈ જૂનો duplicate index હોય તો તેને સાફ કરો
        try {
            const indexes = await productsCol.indexes();
            for (const idx of indexes) {
                if (idx.name !== "_id_" && idx.unique) {
                    await productsCol.dropIndex(idx.name);
                }
            }
        } catch (idxErr) {
            console.log("Index check note:", idxErr.message);
        }

        const existing = await productsCol.findOne({ id: cleanProduct.id });
        if (existing) {
            cleanProduct.id = "JM-" + Date.now() + "-" + Math.floor(Math.random() * 10000);
        }

        await productsCol.insertOne(cleanProduct);

        return res.json({
            success: true,
            message: "Product added successfully"
        });

    } catch (error) {
        console.error("FULL ADD PRODUCT ERROR:", error);

        return res.status(500).json({
            success: false,
            message: "DB Error: " + (error.message || "Unknown Error")
        });
    }
});


// EDIT ONLY ONE PRODUCT (NEVER AFFECTS OTHER PRODUCTS)
app.put("/api/products/:id", requireAdmin, async (req, res) => {
    try {
        const productId = String(req.params.id || "").trim();
        const product = req.body;

        if (!productId || !product || typeof product !== "object" || Array.isArray(product)) {
            return res.status(400).json({
                success: false,
                message: "Invalid product data"
            });
        }

        const { _id, _migrationKey, id, ...updateFields } = product;

        if (updateFields.name === undefined || !String(updateFields.name).trim()) {
            return res.status(400).json({
                success: false,
                message: "Product name is required"
            });
        }

        updateFields.name = String(updateFields.name).trim();
        updateFields.price = Number(updateFields.price) || 0;
        updateFields.stock = Number(updateFields.stock) || 0;
        updateFields.discountPrice = Number(updateFields.discountPrice) || 0;
        updateFields.category = String(updateFields.category || "other").trim();

        const db = getDB();
        await ensureProductIds(db);

        // Match by string id, numeric id, or MongoDB _id safely
        const filterConditions = [
            { id: productId }
        ];

        if (/^\d+$/.test(productId)) {
            filterConditions.push({ id: Number(productId) });
        }

        if (ObjectId.isValid(productId)) {
            filterConditions.push({ _id: new ObjectId(productId) });
        }

        const result = await db.collection("products").updateOne(
            { $or: filterConditions },
            { $set: updateFields }
        );

        if (result.matchedCount === 0) {
            return res.status(404).json({
                success: false,
                message: "Product not found"
            });
        }

        return res.json({
            success: true,
            message: "Product updated successfully"
        });
    } catch (error) {
        console.error("Edit Product Error:", error);
        return res.status(500).json({
            success: false,
            message: "Unable to update product"
        });
    }
});

// DELETE ONLY ONE PRODUCT
app.delete("/api/products/:id", requireAdmin, async (req, res) => {
    try {
        const productId = String(req.params.id || "").trim();

        if (!productId) {
            return res.status(400).json({
                success: false,
                message: "Invalid product ID"
            });
        }

        const db = getDB();

        const filterConditions = [
            { id: productId }
        ];

        if (/^\d+$/.test(productId)) {
            filterConditions.push({ id: Number(productId) });
        }

        if (ObjectId.isValid(productId)) {
            filterConditions.push({ _id: new ObjectId(productId) });
        }

        const result = await db.collection("products").deleteOne({
            $or: filterConditions
        });

        if (result.deletedCount === 0) {
            return res.status(404).json({
                success: false,
                message: "Product not found"
            });
        }

        return res.json({
            success: true,
            message: "Product deleted successfully"
        });
    } catch (error) {
        console.error("Delete Product Error:", error);
        return res.status(500).json({
            success: false,
            message: "Unable to delete product"
        });
    }
});

// ==============================
// SERVER TEST & ORDER HISTORY API
// ==============================
app.get("/api/test", (req, res) => {
    res.json({
        success: true,
        message: "JAY MAHADEV Server is running!"
    });
});

app.get("/api/admin/order-history", requireAdmin, async (req, res) => {
    try {
        const db = getDB();

        const history = await db.collection("order_history")
            .find({})
            .sort({ date: -1 })
            .toArray();

        const cleanHistory = history.map(({ _id, _migrationKey, ...item }) => item);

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


app.delete("/api/admin/order-history", async (req, res) => {
    try {
        await OrderHistory.deleteMany({}); // જો JSON ફાઈલ હોય તો fs.writeFileSync("order-history.json", "[]")
        res.json({ success: true, message: "All order history cleared!" });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
});


// ==============================
// CUSTOMER REVIEWS API
// ==============================
const reviewsFile = path.join(__dirname, "reviews.json");
if (!fs.existsSync(reviewsFile)) {
    fs.writeFileSync(reviewsFile, "[]", "utf8");
}

app.get("/api/admin/reviews", requireAdmin, (req, res) => {
    try {
        const reviews = JSON.parse(fs.readFileSync(reviewsFile, "utf8"));
        res.json(reviews);
    } catch (error) {
        console.error("Admin Reviews Error:", error);
        res.status(500).json({
            success: false,
            message: "Unable to load admin reviews"
        });
    }
});

app.post("/api/admin/reviews/:id", requireAdmin, (req, res) => {
    try {
        const { action } = req.body;

        if (action !== "approve" && action !== "reject") {
            return res.status(400).json({
                success: false,
                message: "Invalid action"
            });
        }

        const reviews = JSON.parse(fs.readFileSync(reviewsFile, "utf8"));
        const review = reviews.find(item => item.id === req.params.id);

        if (!review) {
            return res.status(404).json({
                success: false,
                message: "Review not found"
            });
        }

        review.approved = action === "approve";
        review.rejected = action === "reject";

        fs.writeFileSync(reviewsFile, JSON.stringify(reviews, null, 4));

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

// ADMIN - DELETE REVIEW
app.delete("/api/admin/reviews/:id", requireAdmin, (req, res) => {
    try {
        const reviews = JSON.parse(fs.readFileSync(reviewsFile, "utf8"));
        const updatedReviews = reviews.filter(
            item => String(item.id) !== String(req.params.id)
        );

        if (updatedReviews.length === reviews.length) {
            return res.status(404).json({
                success: false,
                message: "Review not found"
            });
        }

        fs.writeFileSync(reviewsFile, JSON.stringify(updatedReviews, null, 4));

        res.json({
            success: true,
            message: "Review deleted successfully"
        });
    } catch (error) {
        console.error("Review Delete Error:", error);
        res.status(500).json({
            success: false,
            message: "Unable to delete review"
        });
    }
});

app.get("/api/reviews", (req, res) => {
    try {
        const reviews = JSON.parse(fs.readFileSync(reviewsFile, "utf8"));
        const approvedReviews = reviews.filter(review => review.approved === true);
        res.json(approvedReviews);
    } catch (error) {
        console.error("Review Load Error:", error);
        res.status(500).json({
            message: "Unable to load reviews"
        });
    }
});

app.post("/api/reviews", (req, res) => {
    try {
        const name = String(req.body.name || "").trim();
        const rating = Number(req.body.rating);
        const message = String(req.body.message || "").trim();

        if (!name || !message || !Number.isInteger(rating) || rating < 1 || rating > 5) {
            return res.status(400).json({
                message: "Please enter valid review details"
            });
        }

        if (name.length > 60 || message.length > 1000) {
            return res.status(400).json({
                message: "Review details are too long"
            });
        }

        const reviews = JSON.parse(fs.readFileSync(reviewsFile, "utf8"));

        const newReview = {
            id: Date.now().toString(),
            name: name,
            rating: rating,
            message: message,
            date: new Date().toISOString(),
            approved: false
        };

        reviews.push(newReview);
        fs.writeFileSync(reviewsFile, JSON.stringify(reviews, null, 4));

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

// BLOCK DIRECT ACCESS TO BACKUPS & DATA
app.use("/BACKUPS", (req, res) => res.sendStatus(404));
app.use("/DATA", (req, res) => res.sendStatus(404));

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

// UNKNOWN API ROUTES
app.use("/api", (req, res) => {
    res.status(404).json({
        success: false,
        message: "API route not found"
    });
});

async function startServer() {
    try {
        await connectDB();
        const db = getDB();
        await ensureProductIds(db);
        await createBackup();

        app.listen(PORT, () => {
            console.log("--------------------------------");
            console.log("JAY MAHADEV SERVER STARTED");
            console.log("MONGODB CONNECTED SUCCESSFULLY");
            console.log("Website: http://localhost:3000");
            console.log("Admin Login: http://localhost:3000/admin.html");
            console.log("Products API: http://localhost:3000/api/products");
            console.log("Orders API: http://localhost:3000/api/orders");
            console.log("--------------------------------");
        });
    } catch (error) {
        console.error("SERVER START FAILED:", error.message);
        process.exit(1);
    }
}

startServer();