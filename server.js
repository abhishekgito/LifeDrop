// LifeDrop project backend
// Node.js and Express are used to handle the website data.

const express = require("express");
const session = require("express-session");
const bcrypt = require("bcryptjs");
const fs = require("fs");
const path = require("path");

const app = express();
const port = 3000;

// Read form data sent from the website.
app.use(express.json({ limit: "16kb" }));
app.use(express.urlencoded({ extended: false, limit: "16kb" }));

// Keep the login information for the user.
app.use(session({
    secret: process.env.SESSION_SECRET || require("crypto").randomBytes(32).toString("hex"),
    resave: false,
    saveUninitialized: false,
    cookie: { httpOnly: true, sameSite: "lax" }
}));

// Website files are kept inside the public folder.
app.use(express.static(path.join(__dirname, "public")));

// JSON file is used as a small database for this college demo.
const fileName = path.join(__dirname, "data", "db.json");

function getData() {
    let data = fs.readFileSync(fileName, "utf8");
    return JSON.parse(data);
}

function saveData(data) {
    fs.writeFileSync(fileName, JSON.stringify(data, null, 4));
}

// ---------------- USER SIGN UP ----------------
app.post("/api/signup", async function (req, res) {
    if (!req.body || Array.isArray(req.body)) return res.status(400).json({ message: "Invalid signup data." });
    if (Object.values(req.body).some(value => typeof value !== "string")) return res.status(400).json({ message: "Invalid signup data." });
    let name = req.body.name;
    let email = req.body.email;
    let phone = req.body.phone;
    let blood = req.body.blood;
    let city = req.body.city;
    let address = req.body.address;
    let password = req.body.password;
    let confirm = req.body.confirm;

    if (!name || !email || !phone || !blood || !city || !address || !password) {
        return res.status(400).json({ message: "Please fill all fields." });
    }

    if (password.length < 6) {
        return res.status(400).json({ message: "Password must be at least 6 characters." });
    }

    if (password !== confirm) {
        return res.status(400).json({ message: "Both passwords are not same." });
    }

    // Password is converted into a hash before saving.
    let hashPassword = await bcrypt.hash(password, 10);
    let data = getData();

    let oldUser = data.users.find(function (user) {
        return user.email === email.toLowerCase();
    });

    if (oldUser) {
        return res.status(400).json({ message: "Email is already registered." });
    }


    let newUser = {
        id: Date.now().toString(),
        name: name,
        email: email.toLowerCase(),
        phone: phone,
        blood: blood,
        city: city,
        address: address,
        password: hashPassword,
        available: true,
        role: "user"
    };

    data.users.push(newUser);
    saveData(data);

    req.session.user = {
        id: newUser.id,
        name: newUser.name,
        role: "user"
    };

    res.json({ message: "Registration successful." });
});

// ---------------- USER LOGIN ----------------
app.post("/api/login", async function (req, res) {
    if (!req.body || typeof req.body.email !== "string" || typeof req.body.password !== "string") return res.status(400).json({ message: "Invalid login data." });
    let email = (req.body.email || "").toLowerCase();
    let password = req.body.password || "";

    let data = getData();

    let user = data.users.find(function (item) {
        return item.email === email;
    });

    if (!user) {
        return res.status(401).json({ message: "Email or password is wrong." });
    }

    let result = await bcrypt.compare(password, user.password);

    if (!result) {
        return res.status(401).json({ message: "Email or password is wrong." });
    }

    req.session.user = {
        id: user.id,
        name: user.name,
        role: "user"
    };

    res.json({ message: "Login successful." });
});

// ---------------- ADMIN LOGIN ----------------
app.post("/api/admin-login", function (req, res) {
    // Demo admin details for college project.
    let adminEmail = "admin@lifedrop.local";
    let adminPassword = "admin123";

    if (req.body.email === adminEmail && req.body.password === adminPassword) {
        req.session.user = {
            id: "admin",
            name: "Admin",
            role: "admin"
        };

        return res.json({ message: "Admin login successful." });
    }

    res.status(401).json({ message: "Wrong admin details." });
});

// ---------------- CHECK LOGIN ----------------
app.get("/api/me", function (req, res) {
    if (req.session.user) {
        res.json({ user: req.session.user });
    } else {
        res.json({ user: null });
    }
});

// ---------------- LOGOUT ----------------
app.post("/api/logout", function (req, res) {
    req.session.destroy(function () {
        res.json({ message: "Logout successful." });
    });
});

// ---------------- SEARCH DONORS ----------------
app.get("/api/donors", function (req, res) {
    let data = getData();

    let blood = req.query.blood || "";
    let city = req.query.city || "";
    let keyword = (req.query.keyword || "").toLowerCase();
    let area = typeof req.query.area === "string" ? req.query.area.trim().toLowerCase() : "";

    let result = data.users.filter(function (user) {
        return user.role === "user" && user.available === true;
    });

    if (blood !== "") {
        result = result.filter(function (user) {
            return user.blood === blood;
        });
    }

    if (city !== "") {
        result = result.filter(function (user) {
            return user.city === city;
        });
    }
    if (area !== "") {
        result = result.filter(user => String(user.address || "").toLowerCase().includes(area));
    }

    if (keyword !== "") {
        result = result.filter(function (user) {
            return user.name.toLowerCase().includes(keyword) ||
                   user.city.toLowerCase().includes(keyword);
        });
    }

    // Send only required details, not the password.
    let donors = result.map(function (user) {
        return {
            id: user.id,
            name: user.name,
            phone: user.phone,
            blood: user.blood,
            city: user.city,
            address: user.address,
            available: user.available
        };
    });

    res.json(donors);
});

// ---------------- ADD BLOOD REQUEST ----------------
app.post("/api/requests", function (req, res) {
    if (!req.session.user) {
        return res.status(401).json({ message: "Please login first." });
    }

    let patient = req.body.patient;
    let group = req.body.group;
    let hospital = req.body.hospital;
    let city = req.body.city;
    let units = Number(req.body.units);

    if (!patient || !group || !hospital || !city || !Number.isInteger(units) || units < 1) {
        return res.status(400).json({ message: "Please enter correct details." });
    }

    let data = getData();

    let request = {
        id: Date.now().toString(),
        patient: patient,
        blood: group,
        hospital: hospital,
        city: city,
        units: units,
        status: "Pending",
        createdBy: req.session.user.name,
        date: new Date().toLocaleDateString("en-IN")
    };

    data.requests.push(request);
    saveData(data);

    res.json({ message: "Blood request added." });
});

// ---------------- SHOW REQUESTS ----------------
app.get("/api/requests", function (req, res) {
    let data = getData();
    res.json(data.requests);
});

// ---------------- DASHBOARD NUMBERS ----------------
app.get("/api/stats", function (req, res) {
    let data = getData();

    let totalDonors = data.users.filter(function (user) {
        return user.role === "user";
    }).length;

    let availableDonors = data.users.filter(function (user) {
        return user.role === "user" && user.available === true;
    }).length;

    res.json({
        total: totalDonors,
        available: availableDonors,
        requests: data.requests.length
    });
});

// Start the website.
app.listen(port, "127.0.0.1", function () {
    console.log("LifeDrop demo is running at http://127.0.0.1:" + port);
});
