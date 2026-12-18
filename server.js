const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const crypto = require("crypto");
const path = require("path");

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.static(__dirname));

const urlSchema = new mongoose.Schema({
    originalUrl: { type: String, required: true },
    shortCode: { type: String, required: true, unique: true },
});

const Url = mongoose.model("Url", urlSchema);

app.post("/shorten", async (req, res) => {
    try {
        const originalUrl = typeof req.body.originalUrl === "string"
            ? req.body.originalUrl.trim()
            : "";

        let parsedUrl;
        try {
            parsedUrl = new URL(originalUrl);
        } catch {
            return res.status(400).json({ error: "Please enter a valid URL." });
        }

        if (!["http:", "https:"].includes(parsedUrl.protocol)) {
            return res.status(400).json({ error: "Only HTTP and HTTPS URLs are supported." });
        }

        let shortCode;
        let isUnique = false;
        while (!isUnique) {
            shortCode = crypto.randomBytes(5).toString("base64url");
            isUnique = !(await Url.exists({ shortCode }));
        }

        await Url.create({
            originalUrl: parsedUrl.toString(),
            shortCode,
        });

        const shortUrl = `${req.protocol}://${req.get("host")}/${shortCode}`;
        return res.status(201).json({ shortUrl });
    } catch (error) {
        console.error("Failed to shorten URL:", error);
        return res.status(500).json({ error: "Could not shorten the URL." });
    }
});


app.get("/:code", async (req, res) => {
    try {
        const data = await Url.findOne({ shortCode: req.params.code });
        if (!data) {
            return res.status(404).send("Short URL not found");
        }
        return res.redirect(data.originalUrl);
    } catch (error) {
        console.error("Failed to redirect URL:", error);
        return res.status(500).send("Could not process the short URL");
    }
});

app.get("/", (req, res) => {
    res.sendFile(path.join(__dirname, "index.html"));
});

app.use((error, req, res, next) => {
    if (error instanceof SyntaxError && "body" in error) {
        return res.status(400).json({ error: "Invalid JSON request body." });
    }
    return next(error);
});

async function start() {
    try {
        await mongoose.connect(process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/url_shortener");
        console.log("MongoDB Connected");

        const port = process.env.PORT || 5000;
        app.listen(port, () => {
            console.log(`Server running on port ${port}`);
        });
    } catch (error) {
        console.error("MongoDB connection failed:", error);
        process.exit(1);
    }
}

start();
