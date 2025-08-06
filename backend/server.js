const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");
const connectDB = require("./db");

const app = express();
app.use(cors());
app.use(express.json());

// connect database
connectDB();

const Schema = mongoose.Schema;
const recordSchema = new Schema({
    domain: String,
    duration: Number,
    date: { type: Date, default: Date.now }
});
const Record = mongoose.model("Record", recordSchema);

// Save browsing data
app.post("/api/track", async (req, res) => {
    const { domain, duration } = req.body;
    try {
        await Record.create({ domain, duration });
        res.json({ message: "Data saved successfully" });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: "Error saving data" });
    }
});

// Fetch today's stats
app.get("/api/stats/today", async (req, res) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    function getBaseDomain(hostname) {
        const parts = hostname.split('.');
        if (parts.length > 2) {
            return parts.slice(parts.length - 2).join('.');
        }
        return hostname;
    }

    try {
        const records = await Record.find({ date: { $gte: today } });
        const stats = {};

        records.forEach(r => {
            const domain = getBaseDomain(r.domain);
            if (!stats[domain]) stats[domain] = 0;
            stats[domain] += r.duration;
        });

        res.json(stats);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: "Error fetching stats" });
    }
});

app.listen(5000, () => console.log("🚀 Backend running on http://localhost:5000"));
