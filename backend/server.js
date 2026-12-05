
const express = require("express");
const cors = require("cors");
const path = require("path");
require("dotenv").config();

const bookRoutes = require("./routes/books");
const aiRoutes = require("./routes/ai");

const app = express();

app.use(cors());
app.use(express.json());

// Serve frontend
app.use(express.static(path.join(__dirname, "../public")));

// Health check
app.get("/api/health", (req, res) => {
    res.json({
        status: "online",
        application: "NOIR AI",
        message: "Book Intelligence API is running."
    });
});

// Book routes
app.use("/api/books", bookRoutes);

// AI routes
app.use("/api/ai", aiRoutes);

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`NOIR AI running at http://localhost:${PORT}`);
});
