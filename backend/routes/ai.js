const express = require("express");
const router = express.Router();

const { generateAIResponse } = require("../services/aiService");

router.post("/chat", async (req, res) => {
    try {
        const { provider, message } = req.body;

        if (!provider || !message) {
            return res.status(400).json({
                success: false,
                error: "Provider and message are required."
            });
        }

        const answer = await generateAIResponse(provider, message);

        res.json({
            success: true,
            provider,
            answer
        });

    } catch (error) {
        console.error("AI ERROR:", error);

        res.status(500).json({
            success: false,
            error: error.message
        });
    }
});

module.exports = router;