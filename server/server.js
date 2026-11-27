
const express = require("express");
const cors = require("cors");
const path = require("path");
require("dotenv").config();
const { GoogleGenAI } = require("@google/genai");

const app = express();

app.use(cors());
app.use(express.json());

app.use(express.static(path.join(__dirname, "..")));

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY
});

app.get("/api/status", (req, res) => {
  res.send("AUREN AI Server ishlayapti!");
});

app.post("/api/chat", async (req, res) => {
  try {
    const { message } = req.body;

    if (!message || typeof message !== "string") {
      return res.status(400).json({ error: "Xabar yuborilmadi" });
    }

    let response;

    for (let attempt = 0; attempt < 3; attempt++) {
      try {
        response = await ai.models.generateContent({
          model: "gemini-3.5-flash-lite",
          contents: message
        });
        break;
      } catch (error) {
        const temporary = [503, 429, 500].includes(error.status);
        if (!temporary || attempt === 2) throw error;

        await new Promise(resolve =>
          setTimeout(resolve, 2000 * (attempt + 1))
        );
      }
    }

    res.json({ reply: response.text });
  } catch (error) {
    console.error("AI xatosi:", error.message);
    res.status(503).json({
      error: "Google AI hozir band. Keyinroq urinib ko‘ring."
    });
  }
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`AUREN AI server ${PORT} portda ishlayapti`);
});
