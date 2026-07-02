require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { createClient } = require('@supabase/supabase-js');
const { GoogleGenAI } = require('@google/genai');

const app = express();
const corsOptions = {
  origin: 'https://meridian.virusinferno.xyz',
  methods: 'GET,POST',
  optionsSuccessStatus: 200
};

app.use(cors(corsOptions));
app.use(express.json());

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_ANON_KEY
);

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

app.post('/api/tickets', async (req, res) => {
  try {
    const { customer_name, customer_message } = req.body;

    if (!customer_name || !customer_message) {
      return res.status(400).json({ error: "Missing customer_name or customer_message" });
    }

    console.log(`Processing new ticket from: ${customer_name}...`);

    const prompt = `
      You are an expert IT Support AI for a tech company. Read the following customer support ticket and analyze it.
      Return ONLY a raw JSON object with the following three keys. Do not include markdown formatting like \`\`\`json.
      
      - "ai_category": Choose exactly one of the following: "Billing", "Technical", "Account", or "General".
      - "ai_summary": Write a concise, 1-sentence summary of the user's issue.
      - "ai_draft_reply": Write a polite, professional draft reply to the customer to start troubleshooting or resolve the issue.

      Customer Message: "${customer_message}"
    `;

    const aiResponse = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        responseMimeType: "application/json",
      }
    });

    const cleanText = aiResponse.text.replace(/```json\n|```/g, '').trim();
    const aiData = JSON.parse(cleanText);

    const { data: dbData, error: dbError } = await supabase
      .from('tickets')
      .insert([
        {
          customer_name: customer_name,
          customer_message: customer_message,
          ai_category: aiData.ai_category,
          ai_summary: aiData.ai_summary,
          ai_draft_reply: aiData.ai_draft_reply
        }
      ])
      .select();

    if (dbError) throw dbError;

    console.log("Ticket processed and saved successfully!");

    res.status(201).json({ success: true, ticket: dbData[0] });

  } catch (error) {
    console.error("Error processing the ticket:", error);
    res.status(500).json({ error: "Internal Server Error" });
  }
});

const PORT = process.env.PORT || 3000;
app.get('/api/tickets', async (req, res) => {
  try {
    console.log("Fetching tickets for the dashboard...");
    
    const { data, error } = await supabase
      .from('tickets')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) throw error;

    res.status(200).json(data);

  } catch (error) {
    console.error("Error fetching tickets:", error);
    res.status(500).json({ error: "Internal Server Error" });
  }
});
app.get('/api/ping', (req, res) => {
  res.status(200).json({ status: 'awake' });
});

const pingInterval = 10 * 60 * 1000;
setInterval(() => {
  const url = process.env.RENDER_EXTERNAL_URL || `http://localhost:${PORT}`;
  fetch(`${url}/api/ping`)
    .then(res => console.log(`[Keep-Awake] Pinged successfully: ${res.status}`))
    .catch(err => console.error('[Keep-Awake] Ping failed:', err));
}, pingInterval);
app.listen(PORT, () => {
  console.log(` AI Support Backend running on port ${PORT}`);
});