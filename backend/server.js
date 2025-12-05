import express from "express";
import cors from "cors";
import mongoose from "mongoose";
import dotenv from "dotenv";
import path from "path";

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

// --- Database Connection ---
mongoose.connect(process.env.MONGO_URI, {
    dbName: "instant_approval",
})
.then(() => console.log("MongoDB Connected"))
.catch((err) => console.error("MongoDB Error:", err));

// --- Sample Route ---
app.get("/", (req, res) => {
    res.json({ message: "Backend API running successfully" });
});

// --- AI Proxy Route ---
app.post("/api/ai/analyze", async (req, res) => {
    try {
        const response = await fetch(`${process.env.AI_SERVICE_URL}/analyze`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(req.body),
        });

        const data = await response.json();
        res.json(data);
    } catch (error) {
        res.status(500).json({ error: "AI Service Unreachable", details: error.message });
    }
});

// --- Verification Proxy ---
app.post("/api/verify/professional", async (req, res) => {
    try {
        const response = await fetch(`${process.env.VERIFICATION_URL}/verify`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(req.body),
        });

        const data = await response.json();
        res.json(data);
    } catch (error) {
        res.status(500).json({ error: "Verification Service Unreachable" });
    }
});

// --- Start Server ---
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Backend running on port ${PORT}`));
