async function generateAIResponse(provider, message) {

    if (!message || !message.trim()) {
        throw new Error("Message cannot be empty.");
    }

    // NOIR SYSTEM INSTRUCTIONS
    const systemPrompt = `
        You are NOIR AI, an intelligent book research assistant.

        Your responsibilities:
        - Help users discover books.
        - Explain concepts from books.
        - Discuss authors and their ideas.
        - Compare books and philosophies.
        - Provide accurate and clear answers.

        Never invent book information.
        If you don't know something, admit it.
    `;

        // CLOUDFLARE AI - CLOUD INFERENCE
    if (provider === "cloudflare") {

        const accountId = process.env.CLOUDFLARE_ACCOUNT_ID;
        const apiToken = process.env.CLOUDFLARE_API_TOKEN;

        if (!accountId || !apiToken) {
            throw new Error("Cloudflare credentials are missing.");
        }

        const response = await fetch(
            `https://api.cloudflare.com/client/v4/accounts/${accountId}/ai/v1/chat/completions`,
            {
                method: "POST",

                headers: {
                    "Authorization": `Bearer ${apiToken}`,
                    "Content-Type": "application/json"
                },

                body: JSON.stringify({
                    model: "@cf/meta/llama-3.1-8b-instruct-fast",

                    messages: [
                        {
                            role: "system",
                            content: systemPrompt
                        },
                        {
                            role: "user",
                            content: message
                        }
                    ],

                    stream: false
                })
            }
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(
                data.errors?.[0]?.message || `Cloudflare error: ${response.status}`
            );
        }

        return data.choices?.[0]?.message?.content;
    }

    // OLLAMA - QWEN
    if (provider === "ollama") {

        const response = await fetch("http://localhost:11434/api/chat", {
            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify({
                model: process.env.OLLAMA_MODEL || "qwen2.5:3b",

                messages: [
                    {
                        role: "system",
                        content: systemPrompt
                    },
                    {
                        role: "user",
                        content: message
                    }
                ],

                stream: false
            })
        });

        if (!response.ok) {
            throw new Error(`Ollama error: ${response.status}`);
        }

        const data = await response.json();

        return data.message.content;
    }

    // OPENAI
    if (provider === "openai") {

        const OpenAI = require("openai");

        const openai = new OpenAI({
            apiKey: process.env.OPENAI_API_KEY
        });

        const response = await openai.responses.create({
            model: process.env.OPENAI_MODEL || "gpt-4.1",
            instructions: systemPrompt,
            input: message
        });

        return response.output_text;
    }

    // GEMINI
    if (provider === "gemini") {

        const { GoogleGenAI } = require("@google/genai");

        const gemini = new GoogleGenAI({
            apiKey: process.env.GEMINI_API_KEY
        });

        const response = await gemini.models.generateContent({
            model: process.env.GEMINI_MODEL || "gemini-2.5-flash",
            contents: `${systemPrompt}\n\nUser: ${message}`
        });

        return response.text;
    }

    throw new Error("Unsupported AI provider.");
}

module.exports = { generateAIResponse };