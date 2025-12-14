const express = require("express");
const mongoose = require("mongoose");
const { nanoid } = require("nanoid");
const cors = require("cors");
const bodyParser = require("body-parser");

const app = express();
app.use(cors());
app.use(bodyParser.json());

mongoose.connect("mongodb://127.0.0.1:27017/url_shortener")
    .then(() => console.log("MongoDB Connected"))
    .catch(err => console.log(err));


const urlSchema = new mongoose.Schema({
    originalUrl: String,
    shortCode: String,
});

const Url = mongoose.model("Url", urlSchema);

app.post("/shorten", async (req, res) => {
    const { originalUrl } = req.body;

    const shortCode = nanoid(6); 

    const newUrl = new Url({
        originalUrl,
        shortCode
    });

    await newUrl.save();

    res.json({
        shortUrl: `http://localhost:5000/${shortCode}`
    });
});


app.get("/:code", async (req, res) => {
    const shortCode = req.params.code;

    const data = await Url.findOne({ shortCode });

    if (!data) {
        return res.status(404).send("Short URL not found");
    }

    return res.redirect(data.originalUrl);
});

app.listen(5000, () => {
    console.log("Server running on port 5000");
});
