const express = require("express");
const cors = require("cors");
const fs = require("fs");

const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json());

const DATA_FILE = "./data.json";
app.get("/", (req, res) => {
    res.send("Backend is running successfully 🚀");
});


// Helper function
function readData() {
    return JSON.parse(fs.readFileSync(DATA_FILE));
}

function writeData(data) {
    fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2));
}

/* ---------- AUTH ---------- */

// Register
app.post("/register", (req, res) => {
    const { username, password } = req.body;
    const data = readData();

    if (data.users.find(u => u.username === username)) {
        return res.status(400).json({ message: "User already exists" });
    }

    data.users.push({ username, password });
    writeData(data);
    res.json({ message: "Registration successful" });
});

// Login
app.post("/login", (req, res) => {
    const { username, password } = req.body;
    const data = readData();

    const user = data.users.find(
        u => u.username === username && u.password === password
    );

    if (!user) {
        return res.status(401).json({ message: "Invalid credentials" });
    }

    res.json({ message: "Login successful", username });
});

/* ---------- RESOURCES ---------- */

// Add resource
app.post("/resources", (req, res) => {
    const data = readData();
    data.resources.push(req.body);
    writeData(data);
    res.json({ message: "Resource added" });
});

// Get resources
app.get("/resources", (req, res) => {
    const data = readData();
    res.json(data.resources);
});

/* ---------- REQUESTS ---------- */

// Request resource
app.post("/request", (req, res) => {
    const data = readData();
    data.notifications.push({ ...req.body, status: "Pending" });
    writeData(data);
    res.json({ message: "Request sent" });
});

// Get notifications
app.get("/notifications/:owner", (req, res) => {
    const data = readData();
    const owner = req.params.owner;
    const result = data.notifications.filter(n => n.owner === owner);
    res.json(result);
});

// Update request status
app.put("/notifications/:index", (req, res) => {
    const data = readData();
    const index = req.params.index;
    data.notifications[index].status = req.body.status;
    writeData(data);
    res.json({ message: "Status updated" });
});

app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});
