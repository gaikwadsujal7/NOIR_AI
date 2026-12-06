const express = require("express");
const router = express.Router();

const { generateAIResponse } = require("../services/aiService");

router.post("/chat", async (req, res) => {
    try {
        const { provider, message, messages } = req.body;

        if (!provider || (!message && !messages?.length)) {
            return res.status(400).json({
                success: false,
                error: "Provider and messages are required."
            });
        }

        const conversation = Array.isArray(messages) && messages.length
            ? messages
            : [{ role: "user", content: message }];

        const answer = await generateAIResponse(provider, conversation);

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