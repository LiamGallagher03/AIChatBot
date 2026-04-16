const express = require("express");
const cors = require("cors");
const path = require("path");
require("dotenv").config({ path: path.join(__dirname, ".env") });

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.static("../frontend"));

app.post("/chat", async (req, res) => {
    const userMessage = req.body.message;
    //checks if the OpenAI API key is set in the environment variables
    if (!process.env.OPENAI_API_KEY) {
        console.error("Missing OPENAI_API_KEY environment variable");
        return res.status(500).json({ reply: "Server configuration error: missing API key." });
    }

    try {
        const botPrompt = process.env.BOT_PROMPT || "You should recommend movies to users based on their preferences. You should ask them about their favorite genres, actors, directors, and any specific movies they like. Based on their responses, you should provide personalized movie recommendations. You can also ask follow-up questions to better understand their tastes and refine your recommendations. Always be friendly and engaging in your interactions with users.";
        const response = await fetch("https://api.openai.com/v1/responses", {
            method: "POST",
            headers: {
                "Authorization": `Bearer ${process.env.OPENAI_API_KEY}`,
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                model: "gpt-4.1-mini",
                input: [
                    { role: "system", content: botPrompt },
                    { role: "user", content: userMessage }
                ]
            })
        });

        const data = await response.json();

        if (!response.ok) {
            const errorMessage = data.error?.message || JSON.stringify(data);
            console.error("OpenAI API error:", response.status, errorMessage);
            return res.status(response.status).json({ reply: `OpenAI API error: ${errorMessage}` });
        }

        const reply = data.output_text ||
            data.output?.[0]?.content?.[0]?.text ||
            data.output?.map(item => item.content?.map(c => c.text || "").join(" ")).join(" ") ||
            "Unable to parse OpenAI response.";

        res.json({ reply });

    } catch (error) {
        //logs any errors that occur while trying to get a response from the OpenAI API
        console.error("Chat request failed:", error);
        res.status(500).json({ reply: "Error getting response" });
    }
});
//hosted locally on port 3000
app.listen(3000, () => console.log("Server running on http://localhost:3000"));