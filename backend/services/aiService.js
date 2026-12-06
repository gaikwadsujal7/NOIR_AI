async function generateAIResponse(provider, messages) {

    if (!Array.isArray(messages) || messages.length === 0) {
        throw new Error("Conversation cannot be empty.");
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
        - Use previous conversation messages to understand context.
        - Maintain continuity throughout the conversation.

        Never invent book information.
        If you don't know something, admit it.
    `;

    const conversation = messages
        .filter(msg =>
            msg &&
            ["user", "assistant"].includes(msg.role) &&
            typeof msg.content === "string" &&
            msg.content.trim()
        )
        .slice(-20);

    if (conversation.length === 0) {
        throw new Error("No valid conversation messages.");
    }

    // CLOUDFLARE AI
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
                        { role: "system", content: systemPrompt },
                        ...conversation
                    ],
                    max_tokens: Number(process.env.MAX_OUTPUT_TOKENS) || 2048,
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

        const answer = data.choices?.[0]?.message?.content;

        if (!answer) {
            throw new Error("Cloudflare returned an empty response.");
        }

        return answer;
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
                    { role: "system", content: systemPrompt },
                    ...conversation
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

    throw new Error("Unsupported AI provider.");
}

module.exports = { generateAIResponse };