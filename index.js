// import library yang dibutuhkan
import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

//tambahan setup untuk import style
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// memasukkan express ke variable app
const app = express();

//mengakses GoogleGenAI dengan API key dari file .env lalu dialiasan dengan variable ini
const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

//memasukkan gemini 2.5 flash ke variabel GEMINI_MODEL
const GEMINI_MODEL = "gemini-2.5-flash"

//menggunakan library cors , karena akan kita akses express api dari front end
app.use(cors());

//menggunakan expess.json() karena akan kita akses nput dan outpu json
app.use(express.json());

//tambahan middleware untuk serve file static front end
app.use(express.static(path.join(__dirname, 'public')));

//memasukkan 3000 sebagai nomor portnya
const PORT = process.env.PORT || 3000;

//ketika dijalankan dia akan menulis di console: server is running on ....
app.listen(PORT, () => console.log(`Server is running on http://localhost:${PORT}`));


//fungsi pengecekan isi response dari gemini sdk
function extractText(resp) {
    try {
        const text =
                resp?.response?.candidates?.[0]?.content?.parts?.[0]?.text ??
                resp?.candidates?.[0]?.content?.parts?.[0]?.text ??
                resp?.response?.candidates?.[0]?.content?.text;
        return text ?? JSON.stringify(resp, null, 2);
    } catch (err) {
        console.error("Error extracting text:", err);
        return JSON.stringify(resp, null, 2);
    }
}

app.post('/api/chat', async (req, res) => { 
    try {
        const { messages } = req.body;
        if(!Array.isArray(messages)) throw new Error('Messages must be an array');
        const contents = messages.map(msg => ({
            role: msg.role,
            parts: [{ text: msg.content }]
        }));
        const resp = await ai.models.generateContent({
            model: GEMINI_MODEL,
            contents
        });
        res.json({ result: extractText(resp) });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
})
