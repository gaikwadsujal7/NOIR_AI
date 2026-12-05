const express = require("express");
const router = express.Router();

const { searchBooks } = require("../services/bookService");

router.get("/search", async (req, res) => {
    try {
        const query = req.query.q;

        if (!query || !query.trim()) {
            return res.status(400).json({
                error: "Please enter a book title, author or topic."
            });
        }

        const books = await searchBooks(query);

        res.json({
            success: true,
            total: books.length,
            books
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            error: "Unable to search books right now."
        });
    }
});

module.exports = router;