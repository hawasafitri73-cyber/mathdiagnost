import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

// Increase JSON body limits for base64 image and canvas uploads
app.use(express.json({ limit: '20mb' }));
app.use(express.urlencoded({ limit: '20mb', extended: true }));

// Lazy initializer for Gemini Client
let aiClient: GoogleGenAI | null = null;

function getGeminiClient(): GoogleGenAI {
  if (!aiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error("GEMINI_API_KEY tidak dikonfigurasi. Silakan tambahkan kunci API Anda di menu Settings > Secrets.");
    }
    aiClient = new GoogleGenAI({
      apiKey: apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
  }
  return aiClient;
}

// Helper to parse base64 image data
function parseBase64Image(dataUrl: string) {
  const matches = dataUrl.match(/^data:([a-zA-Z0-9]+\/[a-zA-Z0-9-.+]+);base64,(.+)$/);
  if (!matches || matches.length !== 3) {
    return null;
  }
  return {
    mimeType: matches[1],
    data: matches[2]
  };
}

// Endpoint 1: Diagnosa pengerjaan soal matematika siswa
app.post("/api/diagnose", async (req, res) => {
  try {
    const { questionId, questionText, correctAnswer, correctSolution, userAnswerType, userAnswerText, userAnswerImage, grade } = req.body;

    if (!questionText || !correctAnswer) {
      return res.status(400).json({ error: "Data soal (questionText, correctAnswer) tidak lengkap." });
    }

    const ai = getGeminiClient();

    // Prepare prompt components
    const prompt = `
Anda adalah Guru Matematika SMA yang ahli dalam analisis diagnostik kesalahan belajar siswa (menggunakan pendekatan Newman Error Analysis / Taksonomi Kesalahan Matematika).

Analisislah jawaban siswa berikut untuk Soal Matematika ini.
Bandingkan jawaban siswa (baik berupa tulisan tangan/sketsa pada gambar yang diunggah, maupun ketikan teks) dengan Kunci Jawaban yang Benar dan Pembahasan Resmi yang disediakan.

=== DATA SOAL & ACUAN ===
Tingkat Kelas: SMA Kelas ${grade || 10}
Soal: "${questionText}"
Kunci Jawaban Benar: "${correctAnswer}"
Pembahasan Resmi:
"${correctSolution}"

=== JAWABAN SISWA ===
Tipe Input Jawaban: ${userAnswerType}
Jawaban Teks Siswa: ${userAnswerText || "(Tidak ada input teks)"}
${userAnswerImage ? "[Gambar hasil coretan/unggahan siswa dilampirkan]" : "[Tidak ada lampiran gambar]"}

Tugas Anda:
1. Tentukan apakah jawaban akhir siswa Benar atau Salah secara matematis (isCorrect). Jika siswa menjawab benar namun caranya sedikit berbeda, tetap anggap Benar (true).
2. Jika salah, klasifikasikan tipe kesalahan utama siswa menjadi salah satu dari 4 kategori berikut (errorCategory):
   - 'Konsep': Salah memahami definisi, rumus dasar, salah mengaplikasikan teorema, atau tidak tahu cara memulai sama sekali.
   - 'Prosedur': Langkah pengerjaan sudah benar di awal, tetapi salah dalam alur pengerjaan berikutnya, melewati langkah krusial, salah manipulasi aljabar/sifat, atau berhenti di tengah jalan sebelum tuntas.
   - 'Perhitungan': Mengerti rumus dan alur pengerjaan dengan benar, tetapi melakukan kesalahan aritmatika sederhana seperti salah menjumlahkan/mengurangkan/mengalikan/membagi, salah menuliskan nilai angka, atau salah tanda (+/-).
   - 'Pemahaman': Salah membaca soal, menyalahartikan informasi yang diketahui, atau salah menginterpretasikan apa yang ditanyakan oleh soal.
   - Jika benar, isi dengan 'None'.
3. Berikan diagnosis kesalahan siswa (errorExplanation) dalam bahasa Indonesia yang suportif, ramah, dan mendetail. Jelaskan persis di langkah mana mereka melakukan kesalahan agar siswa langsung paham kesalahannya.
4. Berikan pembahasan atau solusi langkah demi langkah (stepByStepSolution) yang disesuaikan khusus untuk menjawab kebingungan siswa tersebut. Tulis dalam Markdown yang rapi. PENTING: Jangan pernah menuliskan rumus matematika menggunakan kode LaTeX, simbol dolar seperti $ atau $$, atau tag LaTeX seperti \times atau \frac. Sebaliknya, gunakan format matematika biasa yang bersih dan ramah pengguna (seperti pecahan a/b, simbol pangkat dengan angka biasa², ³, atau x², x³, akar dengan √). Tebalkan atau beri tanda khusus pada langkah yang menjadi letak kesalahan siswa sebelumnya agar mereka bisa belajar mandiri dengan efektif.
5. Berikan 1 tips singkat (tips) agar siswa tidak mengulangi kesalahan yang sama di masa depan.
`;

    // Construct request contents
    const contents: any[] = [];

    // If an image (upload or canvas sketch) is provided, append it to multi-part request
    if (userAnswerImage) {
      const parsed = parseBase64Image(userAnswerImage);
      if (parsed) {
        contents.push({
          inlineData: {
            mimeType: parsed.mimeType,
            data: parsed.data
          }
        });
      }
    }

    // Append the text prompt
    contents.push({ text: prompt });

    // Use gemini-3.5-flash as default, which is highly efficient, multimodal, and robust for structured parsing
    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: contents,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            isCorrect: { type: Type.BOOLEAN, description: "Apakah jawaban siswa benar atau salah" },
            errorCategory: { 
              type: Type.STRING, 
              description: "Kategori kesalahan utama siswa: 'Konsep', 'Prosedur', 'Perhitungan', 'Pemahaman', atau 'None' (jika benar)." 
            },
            errorExplanation: { 
              type: Type.STRING, 
              description: "Penjelasan diagnosis letak kesalahan siswa secara rinci, ramah, dan edukatif dalam bahasa Indonesia." 
            },
            stepByStepSolution: { 
              type: Type.STRING, 
              description: "Pembahasan lengkap langkah demi langkah untuk soal ini dalam bahasa Indonesia dengan Markdown, menekankan koreksi di bagian kesalahan siswa." 
            },
            tips: {
              type: Type.STRING,
              description: "1 tips singkat agar siswa tidak mengulangi kesalahan yang sama."
            }
          },
          required: ["isCorrect", "errorCategory", "errorExplanation", "stepByStepSolution", "tips"]
        }
      }
    });

    const resultText = response.text;
    if (!resultText) {
      throw new Error("Gagal memperoleh respons dari AI.");
    }

    const diagnosis = JSON.parse(resultText.trim());
    return res.json(diagnosis);

  } catch (error: any) {
    console.error("Error in /api/diagnose:", error);
    return res.status(500).json({ error: error.message || "Terjadi kesalahan pada server saat memproses analisis AI." });
  }
});

// Endpoint 2: Generate Soal Serupa (Latihan Pemulihan)
app.post("/api/generate-similar", async (req, res) => {
  try {
    const { questionText, correctAnswer, correctSolution, errorCategory, errorExplanation, grade } = req.body;

    if (!questionText) {
      return res.status(400).json({ error: "Data soal asli tidak lengkap." });
    }

    const ai = getGeminiClient();

    const prompt = `
Anda adalah Guru Matematika SMA yang suportif.
Berdasarkan Soal Matematika SMA Kelas ${grade || 10} berikut dan kesalahan yang baru saja dilakukan siswa, rancanglah sebuah soal matematika baru yang secara konsep dan tingkat kesulitan SERUPA atau ANALOGI dengan soal asli. 

=== SOAL ASLI ===
Soal: "${questionText}"
Kunci Jawaban: "${correctAnswer}"
Pembahasan Asli: "${correctSolution}"

=== INFO KESALAHAN SISWA SEBELUMNYA ===
Kategori Kesalahan: "${errorCategory || 'Tidak spesifik'}"
Penjelasan Kesalahan: "${errorExplanation || 'Tidak spesifik'}"

Tugas Anda:
1. Buatlah Soal Serupa Baru (similarQuestionText) dalam bahasa Indonesia. Soal harus memiliki angka/variabel yang berbeda tetapi menguji kompetensi/topik yang persis sama, agar siswa dapat menguji kembali pemahamannya.
2. Buatlah 4 pilihan ganda (options) yang berlabel A, B, C, D (berupa string, contoh: ["A. 2", "B. 4", "C. 6", "D. 8"]). Salah satu opsi harus berupa kunci jawaban yang benar. Buatlah opsi pengecoh (distractor) yang masuk akal (misalnya mencerminkan kesalahan perhitungan atau tanda yang umum).
3. Tentukan indeks dari opsi yang benar (correctOptionIndex, nilai 0 sampai 3).
4. Tuliskan jawaban singkat dari opsi yang benar (correctAnswerText).
5. Buat Pembahasan Langkah demi Langkah (stepByStepSolution) untuk soal serupa ini secara lengkap dan mudah dipahami dalam format Markdown.

Kembalikan jawaban dalam bentuk JSON terstruktur.
`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            similarQuestionText: { type: Type.STRING, description: "Pertanyaan soal serupa baru dalam bahasa Indonesia." },
            options: { 
              type: Type.ARRAY, 
              items: { type: Type.STRING }, 
              description: "4 pilihan jawaban ganda, berlabel A, B, C, D." 
            },
            correctOptionIndex: { type: Type.INTEGER, description: "Indeks pilihan jawaban yang benar (0-3)." },
            correctAnswerText: { type: Type.STRING, description: "Teks jawaban yang benar." },
            stepByStepSolution: { type: Type.STRING, description: "Pembahasan lengkap langkah-demi-langkah soal serupa dalam bahasa Indonesia menggunakan Markdown." }
          },
          required: ["similarQuestionText", "options", "correctOptionIndex", "correctAnswerText", "stepByStepSolution"]
        }
      }
    });

    const resultText = response.text;
    if (!resultText) {
      throw new Error("Gagal mengenerate soal latihan dari AI.");
    }

    const similarQuestion = JSON.parse(resultText.trim());
    return res.json(similarQuestion);

  } catch (error: any) {
    console.error("Error in /api/generate-similar:", error);
    return res.status(500).json({ error: error.message || "Terjadi kesalahan pada server saat membuat latihan soal serupa." });
  }
});

// Setup Vite Dev Middleware or Serve Production Static Build Files
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    // Serve index.html for SPA router fallback
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[SolvMath SMA Server] Berjalan pada http://localhost:${PORT}`);
  });
}

startServer();
