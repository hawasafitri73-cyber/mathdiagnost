import { useState, useEffect, useRef, ChangeEvent, FormEvent } from "react";
import {
  BrainCircuit,
  CheckCircle2,
  XCircle,
  AlertCircle,
  Camera,
  UploadCloud,
  Eraser,
  Undo2,
  PenTool,
  Check,
  RotateCcw,
  Sparkles,
  TrendingUp,
  Award,
  BookOpen,
  Users,
  ArrowRight,
  ChevronRight,
  History,
  User,
  Calendar,
  ChevronLeft,
  HelpCircle,
  Info,
  Lock,
  Plus,
  Grid,
  Menu,
  BarChart3,
  Lightbulb,
  BookMarked,
  FileSpreadsheet
} from "lucide-react";
import { QUESTION_BANK, DiagnosticQuestion } from "./data/questions";

// Simple custom markdown & math renderer to present the output elegantly
function formatMathNotation(text: string): string {
  if (!text) return text;

  let formatted = text;

  // Remove any outer math delimiters like $$ or $
  formatted = formatted.replace(/\$\$(.*?)\$\$/g, "$1");
  formatted = formatted.replace(/\$(.*?)\$/g, "$1");

  // Replace LaTeX symbols with beautiful unicode equivalents
  formatted = formatted.replace(/\\times/g, " × ");
  formatted = formatted.replace(/\\div/g, " ÷ ");
  formatted = formatted.replace(/\\cdot/g, " · ");
  formatted = formatted.replace(/\\pm/g, " ± ");
  formatted = formatted.replace(/\\le/g, " ≤ ");
  formatted = formatted.replace(/\\ge/g, " ≥ ");
  formatted = formatted.replace(/\\neq/g, " ≠ ");
  formatted = formatted.replace(/\\approx/g, " ≈ ");
  formatted = formatted.replace(/\\infty/g, " ∞ ");
  
  // Format square roots √
  formatted = formatted.replace(/\\sqrt\{([^}]+)\}/g, "√$1");
  formatted = formatted.replace(/\\sqrt/g, " √");

  // Handle LaTeX fractions \frac{a}{b} -> a/b
  formatted = formatted.replace(/\\frac\{([^}]+)\}\{([^}]+)\}/g, "<span class='inline-block text-center border-b border-slate-400 px-1'>$1</span>/<span class='inline-block px-1'>$2</span>");

  // Handle subscripts _1 or _{12} -> <sub>1</sub> or <sub>12</sub>
  formatted = formatted.replace(/_([a-zA-Z0-9])/g, "<sub>$1</sub>");
  formatted = formatted.replace(/_\{([^}]+)\}/g, "<sub>$1</sub>");

  // Handle superscripts ^2, ^{2+3}, or ^(2+3) -> <sup>2</sup> or <sup>2+3</sup>
  formatted = formatted.replace(/\^([a-zA-Z0-9])/g, "<sup>$1</sup>");
  formatted = formatted.replace(/\^\{([^}]+)\}/g, "<sup>$1</sup>");
  formatted = formatted.replace(/\^\(([^)]+)\)/g, "<sup>$1</sup>");

  return formatted;
}

function SafeMarkdown({ content }: { content: string }) {
  if (!content) return null;

  const lines = content.split("\n");
  return (
    <div className="space-y-2 text-slate-700 leading-relaxed text-sm md:text-base">
      {lines.map((line, idx) => {
        let trimmed = line.trim();
        if (!trimmed) return <div key={idx} className="h-2" />;

        // Clean any math notations before parsing markdown
        let formattedText = formatMathNotation(trimmed);

        // Check for lists
        const isOrderedList = /^\d+\.\s/.test(trimmed);
        const isUnorderedList = /^([*\-•])\s/.test(trimmed);

        // Process bold markers (**text**) and highlight math markers or core errors
        let html = formattedText
          .replace(/\*\*(.*?)\*\*/g, "<strong class='font-semibold text-slate-900'>$1</strong>")
          .replace(/`([^`]+)`/g, "<code class='px-1.5 py-0.5 bg-slate-100 rounded text-amber-700 font-mono text-xs'>$1</code>")
          .replace(/(Kesalahan\s\w+)/gi, "<span class='px-1.5 py-0.5 bg-rose-50 text-rose-700 border border-rose-100 rounded-md font-semibold'>$1</span>")
          .replace(/(Tanda\s\+\/-|tanda|positif|negatif)/gi, "<span class='bg-amber-50 text-amber-800 px-1 border border-amber-200 rounded font-medium'>$1</span>");

        if (isOrderedList) {
          const listContent = html.replace(/^\d+\.\s/, "");
          const matchNum = trimmed.match(/^(\d+)\.\s/);
          const num = matchNum ? matchNum[1] : "1";
          return (
            <div key={idx} className="flex items-start gap-2.5 pl-2 my-1">
              <span className="flex items-center justify-center bg-indigo-50 text-indigo-700 font-bold rounded-full text-xs w-5 h-5 mt-0.5 shrink-0">
                {num}
              </span>
              <span dangerouslySetInnerHTML={{ __html: listContent }} />
            </div>
          );
        }

        if (isUnorderedList) {
          const listContent = html.replace(/^([*\-•])\s/, "");
          return (
            <div key={idx} className="flex items-start gap-2.5 pl-4 my-1">
              <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 mt-2 shrink-0" />
              <span dangerouslySetInnerHTML={{ __html: listContent }} />
            </div>
          );
        }

        return <p key={idx} dangerouslySetInnerHTML={{ __html: html }} />;
      })}
    </div>
  );
}

interface DiagnosisResult {
  isCorrect: boolean;
  errorCategory: "Konsep" | "Prosedur" | "Perhitungan" | "Pemahaman" | "None";
  errorExplanation: string;
  stepByStepSolution: string;
  tips: string;
}

interface HistoryItem {
  id: string;
  date: string;
  grade: "dasar" | 10 | 11 | 12;
  score: number;
  totalQuestions: number;
  errorCounts: {
    Konsep: number;
    Prosedur: number;
    Perhitungan: number;
    Pemahaman: number;
  };
  details: {
    questionId: number;
    topic: string;
    questionText: string;
    correctAnswer: string;
    correctSolution: string;
    userAnswerType: "canvas" | "text" | "upload";
    userAnswerText: string;
    userAnswerImage?: string;
    isCorrect: boolean;
    errorCategory: string;
    errorExplanation: string;
    stepByStepSolution: string;
    tips: string;
  }[];
}

export default function App() {
  // App states
  const [role, setRole] = useState<"siswa" | "guru">("siswa");
  const [view, setView] = useState<"dashboard" | "diagnosing" | "report" | "creator">("dashboard");
  const [selectedGrade, setSelectedGrade] = useState<"dasar" | 10 | 11 | 12>("dasar");
  const [studentName, setStudentName] = useState<string>(() => {
    return localStorage.getItem("mathdiagnos_student_name") || "";
  });
  const [studentClass, setStudentClass] = useState<string>(() => {
    return localStorage.getItem("mathdiagnos_student_class") || "";
  });
  const [isLoggedIn, setIsLoggedIn] = useState<boolean>(() => {
    return !!localStorage.getItem("mathdiagnos_student_name");
  });
  const [tempName, setTempName] = useState<string>("");
  const [tempClass, setTempClass] = useState<string>("");
  const [history, setHistory] = useState<HistoryItem[]>([]);

  // Teacher/Guru Login and Shared Student Submissions states
  const [isGuruLoggedIn, setIsGuruLoggedIn] = useState<boolean>(() => {
    return !!localStorage.getItem("mathdiagnos_guru_logged_in");
  });
  const [guruUsername, setGuruUsername] = useState<string>("");
  const [guruPassword, setGuruPassword] = useState<string>("");
  const [guruLoginError, setGuruLoginError] = useState<string>("");

  interface StudentSubmission {
    id: string;
    name: string;
    grade: string;
    score: number;
    error: string;
    status: "Selesai" | "Butuh Remedial";
    date: string;
    report: HistoryItem;
  }

  const [sharedSubmissions, setSharedSubmissions] = useState<StudentSubmission[]>([]);

  // Active diagnostic quiz session state
  const [sessionQuestions, setSessionQuestions] = useState<DiagnosticQuestion[]>([]);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState<number>(0);
  const [answers, setAnswers] = useState<{
    [qId: number]: {
      type: "canvas" | "text" | "upload";
      text: string;
      image: string; // base64
    }
  }>({});

  // Active inputs for the CURRENT question index
  const [inputTab, setInputTab] = useState<"canvas" | "text" | "upload">("canvas");
  const [textAnswer, setTextAnswer] = useState<string>("");
  const [uploadedImage, setUploadedImage] = useState<string>("");

  // Canvas Drawing variables
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const isDrawingRef = useRef<boolean>(false);
  const [brushColor, setBrushColor] = useState<string>("#4f46e5"); // indigo
  const [brushSize, setBrushSize] = useState<number>(3);
  const [canvasUndoStack, setCanvasUndoStack] = useState<string[]>([]); // Base64 history stack

  // Camera Snapshot variables
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [cameraActive, setCameraActive] = useState<boolean>(false);
  const [cameraStream, setCameraStream] = useState<MediaStream | null>(null);
  const [cameraError, setCameraError] = useState<string>("");

  // System loading and diagnostic evaluation state
  const [isAnalyzing, setIsAnalyzing] = useState<boolean>(false);
  const [analysisStatus, setAnalysisStatus] = useState<string>("");
  const [activeReport, setActiveReport] = useState<HistoryItem | null>(null);

  // similar practice question state
  const [practicingQuestion, setPracticingQuestion] = useState<DiagnosticQuestion | null>(null);
  const [similarData, setSimilarData] = useState<{
    similarQuestionText: string;
    options: string[];
    correctOptionIndex: number;
    correctAnswerText: string;
    stepByStepSolution: string;
  } | null>(null);
  const [selectedPracticeOption, setSelectedPracticeOption] = useState<number | null>(null);
  const [practiceAnswerChecked, setPracticeAnswerChecked] = useState<boolean>(false);
  const [isGeneratingPractice, setIsGeneratingPractice] = useState<boolean>(false);

  // Guru Assistant states
  const [customTopic, setCustomTopic] = useState<string>("Logaritma");
  const [customGrade, setCustomGrade] = useState<"dasar" | 10 | 11 | 12>(10);
  const [isGeneratingCustom, setIsGeneratingCustom] = useState<boolean>(false);
  const [generatedCustomQuestion, setGeneratedCustomQuestion] = useState<{
    similarQuestionText: string;
    options: string[];
    correctOptionIndex: number;
    correctAnswerText: string;
    stepByStepSolution: string;
  } | null>(null);

  // Load diagnostic history from localStorage on mount
  useEffect(() => {
    const saved = localStorage.getItem("mathdiagnos_history_v2");
    if (saved) {
      try {
        setHistory(JSON.parse(saved));
      } catch (e) {
        console.error("Gagal membaca riwayat lokal", e);
      }
    } else {
      // Seeding dummy past diagnostics to look rich initially
      const sampleHistory: HistoryItem[] = [
        {
          id: "hist-1",
          date: new Date(Date.now() - 14 * 24 * 3600 * 1000).toLocaleDateString("id-ID"),
          grade: "dasar",
          score: 80,
          totalQuestions: 5,
          errorCounts: { Konsep: 0, Prosedur: 1, Perhitungan: 0, Pemahaman: 0 },
          details: [
            {
              questionId: 1,
              topic: "Operasi Hitung Campuran",
              questionText: "Hasil dari 25 + 18 × 3 − 12 = ...",
              correctAnswer: "67",
              correctSolution: "Kerjakan perkalian terlebih dahulu: 18×3=54, lalu 25+54−12=67.",
              userAnswerType: "text",
              userAnswerText: "25 + 18 * 3 - 12 = 43 * 3 - 12 = 129 - 12 = 117",
              isCorrect: false,
              errorCategory: "Prosedur",
              errorExplanation: "Siswa melakukan kesalahan alur pengerjaan (prosedur) dengan menjumlahkan 25 + 18 terlebih dahulu (43) baru mengalikan hasilnya dengan 3. Sesuai aturan Kabataku, operasi perkalian harus didahulukan.",
              stepByStepSolution: "1. Kerjakan perkalian dahulu: 18 × 3 = 54.\n2. Lakukan penjumlahan: 25 + 54 = 79.\n3. Terakhir lakukan pengurangan: 79 - 12 = 67.",
              tips: "Ingatlah singkatan KaBaTaKu (Kali, Bagi, Tambah, Kurang) untuk memprioritaskan operasi matematika yang benar!"
            }
          ]
        },
        {
          id: "hist-2",
          date: new Date(Date.now() - 7 * 24 * 3600 * 1000).toLocaleDateString("id-ID"),
          grade: 10,
          score: 60,
          totalQuestions: 5,
          errorCounts: { Konsep: 1, Prosedur: 0, Perhitungan: 1, Pemahaman: 0 },
          details: [
            {
              questionId: 101,
              topic: "Eksponen & Pangkat",
              questionText: "Nilai dari 2⁵ × 2⁻³ adalah ...",
              correctAnswer: "4",
              userAnswerType: "canvas",
              userAnswerText: "2^5 * 2^-3 = 2^(5 * -3) = 2^-15",
              isCorrect: false,
              errorCategory: "Konsep",
              errorExplanation: "Siswa salah memahami konsep operasi pangkat perkalian. Bukannya menjumlahkan eksponen (5 + (-3)), siswa malah mengalikan kedua eksponen (5 * -3) sehingga mendapatkan hasil 2^-15.",
              correctSolution: "Gunakan aturan pangkat perkalian a^m * a^n = a^(m+n)",
              stepByStepSolution: "1. Sesuai konsep pangkat: 2⁵ × 2⁻³ = 2^(5 + (-3)).\n2. Sederhanakan pangkat: 2².\n3. Hitung hasilnya: 2² = 4.",
              tips: "Bila mengalikan bilangan berpangkat dengan basis yang sama, cukup jumlahkan pangkatnya, jangan dikalikan!"
            },
            {
              questionId: 103,
              topic: "Logaritma Dasar",
              questionText: "Nilai dari ²log 32 = ...",
              correctAnswer: "5",
              userAnswerType: "text",
              userAnswerText: "2log32 = 6 karena 2^6 = 64, eh salah deng 2^5 = 32 jadi 6",
              isCorrect: false,
              errorCategory: "Perhitungan",
              errorExplanation: "Siswa sudah mengerti konsep bahwa 2^5 = 32, tetapi salah menuliskan jawaban akhir dari hasil coretannya, menulis angka 6 alih-alih 5 karena terburu-buru.",
              correctSolution: "²log 32 = ²log(2⁵) = 5",
              stepByStepSolution: "1. Ubah 32 menjadi pangkat basis 2: 32 = 2⁵.\n2. Maka ²log 2⁵ = 5.",
              tips: "Selalu lakukan pengecekan ulang terhadap jawaban akhir Anda sebelum dikirimkan."
            }
          ]
        }
      ];
      setHistory(sampleHistory);
      localStorage.setItem("mathdiagnos_history_v2", JSON.stringify(sampleHistory));
    }

    // Load or seed shared student submissions database
    const savedSubmissions = localStorage.getItem("mathdiagnos_shared_submissions_v2");
    if (savedSubmissions) {
      try {
        const parsed = JSON.parse(savedSubmissions) as StudentSubmission[];
        // Filter out any seed submissions so we start with an empty slate as requested, but keep any real submissions the user made
        const realSubmissions = parsed.filter(sub => !sub.id.startsWith("seed-sub-"));
        setSharedSubmissions(realSubmissions);
        localStorage.setItem("mathdiagnos_shared_submissions_v2", JSON.stringify(realSubmissions));
      } catch (e) {
        console.error("Gagal membaca database siswa", e);
        setSharedSubmissions([]);
      }
    } else {
      setSharedSubmissions([]);
      localStorage.setItem("mathdiagnos_shared_submissions_v2", JSON.stringify([]));
    }
  }, []);

  // Guard role: if student is logged in, they must remain in "siswa" role
  useEffect(() => {
    if (isLoggedIn && role !== "siswa") {
      setRole("siswa");
    }
  }, [isLoggedIn, role]);

  // Save changes to localStorage helper
  const saveHistory = (newHistory: HistoryItem[]) => {
    setHistory(newHistory);
    localStorage.setItem("mathdiagnos_history_v2", JSON.stringify(newHistory));
  };

  const handleLoginSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!tempName.trim() || !tempClass.trim()) return;
    localStorage.setItem("mathdiagnos_student_name", tempName.trim());
    localStorage.setItem("mathdiagnos_student_class", tempClass.trim());
    setStudentName(tempName.trim());
    setStudentClass(tempClass.trim());
    setIsLoggedIn(true);
    setView("dashboard");
  };

  const handleGuruLoginSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (guruUsername.trim() === "hawa.safitri" && guruPassword === "password123") {
      localStorage.setItem("mathdiagnos_guru_logged_in", "true");
      setIsGuruLoggedIn(true);
      setGuruLoginError("");
      setView("dashboard");
    } else {
      setGuruLoginError("Username atau Password salah! (Gunakan hawa.safitri / password123)");
    }
  };

  // Initialize/Clear canvas with light grey background grid
  const initCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // Set high-res scale or fixed dimensions
    canvas.width = canvas.parentElement?.clientWidth || 600;
    canvas.height = 280;

    // Fill white background
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Draw subtle math grid lines
    ctx.strokeStyle = "#f1f5f9";
    ctx.lineWidth = 1;
    const gridSize = 20;
    for (let x = 0; x < canvas.width; x += gridSize) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, canvas.height);
      ctx.stroke();
    }
    for (let y = 0; y < canvas.height; y += gridSize) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(canvas.width, y);
      ctx.stroke();
    }

    // Save initial blank state to undo stack
    setCanvasUndoStack([canvas.toDataURL()]);
  };

  // Re-run canvas init when tab switches to canvas or index changes
  useEffect(() => {
    if (view === "diagnosing" && inputTab === "canvas") {
      // Small timeout to let DOM render
      const timer = setTimeout(initCanvas, 50);
      return () => clearTimeout(timer);
    }
  }, [view, inputTab, currentQuestionIndex]);

  // Handle drawing stroke on Canvas
  const getCoordinates = (e: any) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    
    // Support Touch & Mouse coordinates
    let clientX = e.clientX;
    let clientY = e.clientY;
    if (e.touches && e.touches.length > 0) {
      clientX = e.touches[0].clientX;
      clientY = e.touches[0].clientY;
    }

    return {
      x: clientX - rect.left,
      y: clientY - rect.top
    };
  };

  const startDrawing = (e: any) => {
    e.preventDefault();
    const coords = getCoordinates(e);
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.beginPath();
    ctx.moveTo(coords.x, coords.y);
    ctx.strokeStyle = brushColor;
    ctx.lineWidth = brushSize;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    isDrawingRef.current = true;
  };

  const draw = (e: any) => {
    if (!isDrawingRef.current) return;
    e.preventDefault();
    const coords = getCoordinates(e);
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.lineTo(coords.x, coords.y);
    ctx.stroke();
  };

  const stopDrawing = () => {
    if (!isDrawingRef.current) return;
    isDrawingRef.current = false;

    // Push state to undo stack
    const canvas = canvasRef.current;
    if (canvas) {
      setCanvasUndoStack(prev => [...prev, canvas.toDataURL()]);
    }
  };

  const handleCanvasUndo = () => {
    if (canvasUndoStack.length <= 1) return; // Only initial state left
    const newStack = [...canvasUndoStack];
    newStack.pop(); // Remove current state
    const prevState = newStack[newStack.length - 1];

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const img = new Image();
    img.onload = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0);
    };
    img.src = prevState;
    setCanvasUndoStack(newStack);
  };

  const handleCanvasClear = () => {
    initCanvas();
  };

  // Camera stream activation
  const startCamera = async () => {
    setCameraError("");
    setCameraActive(true);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" } });
      setCameraStream(stream);
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
    } catch (err: any) {
      console.error("Gagal mengakses kamera:", err);
      setCameraError("Gagal menyalakan kamera. Pastikan Anda memberikan izin akses kamera.");
      setCameraActive(false);
    }
  };

  const stopCamera = () => {
    if (cameraStream) {
      cameraStream.getTracks().forEach(track => track.stop());
    }
    setCameraStream(null);
    setCameraActive(false);
  };

  const capturePhoto = () => {
    if (!videoRef.current) return;
    const canvas = document.createElement("canvas");
    canvas.width = videoRef.current.videoWidth || 640;
    canvas.height = videoRef.current.videoHeight || 480;
    const ctx = canvas.getContext("2d");
    if (ctx) {
      ctx.drawImage(videoRef.current, 0, 0, canvas.width, canvas.height);
      const dataUrl = canvas.toDataURL("image/png");
      setUploadedImage(dataUrl);
    }
    stopCamera();
  };

  // Image Upload helper
  const handleImageFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      if (event.target?.result) {
        setUploadedImage(event.target.result as string);
      }
    };
    reader.readAsDataURL(file);
  };

  // Triggered when starting a new diagnostic session
  const startDiagnosticSession = (grade: "dasar" | 10 | 11 | 12) => {
    setSelectedGrade(grade);
    
    // Select questions matching this grade. If "dasar", select 5 random or first 5 out of 10.
    const matchingQuestions = QUESTION_BANK.filter(q => q.grade === grade);
    
    // Shuffle and pick 5 questions for high variety
    const shuffled = [...matchingQuestions].sort(() => 0.5 - Math.random()).slice(0, 5);
    
    setSessionQuestions(shuffled);
    setCurrentQuestionIndex(0);
    setAnswers({});
    setTextAnswer("");
    setUploadedImage("");
    setCanvasUndoStack([]);
    setInputTab("canvas");
    setView("diagnosing");
  };

  // Store active inputs to current answers state, and move to next question
  const saveCurrentAnswerAndAdvance = (isFinalStep: boolean) => {
    let currentImg = "";
    if (inputTab === "canvas" && canvasRef.current) {
      // Retrieve the canvas snapshot
      currentImg = canvasRef.current.toDataURL();
    } else if (inputTab === "upload") {
      currentImg = uploadedImage;
    }

    const currentQuestion = sessionQuestions[currentQuestionIndex];
    const updatedAnswers = {
      ...answers,
      [currentQuestion.id]: {
        type: inputTab,
        text: textAnswer,
        image: currentImg
      }
    };

    setAnswers(updatedAnswers);

    if (!isFinalStep) {
      // Clean states for next question
      setTextAnswer("");
      setUploadedImage("");
      setCurrentQuestionIndex(prev => prev + 1);
      // reset tabs
      setInputTab("canvas");
    } else {
      // Process all answers with Newman Diagnostics!
      submitDiagnostics(updatedAnswers);
    }
  };

  // Submit all answers to API server-side
  const submitDiagnostics = async (finalAnswers: typeof answers) => {
    setIsAnalyzing(true);
    setAnalysisStatus("Mengumpulkan seluruh hasil pengerjaan Anda...");

    try {
      const evaluationDetails: any[] = [];
      const errorCounts = { Konsep: 0, Prosedur: 0, Perhitungan: 0, Pemahaman: 0 };
      let correctCount = 0;

      for (let i = 0; i < sessionQuestions.length; i++) {
        const q = sessionQuestions[i];
        const studentAns = finalAnswers[q.id] || { type: "text", text: "", image: "" };

        setAnalysisStatus(`Sistem sedang menganalisis hasil Soal ${i + 1} dari ${sessionQuestions.length}...`);

        // Call our express server API
        const response = await fetch("/api/diagnose", {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            questionId: q.id,
            questionText: q.questionText,
            correctAnswer: q.correctAnswer,
            correctSolution: q.correctSolution,
            userAnswerType: studentAns.type,
            userAnswerText: studentAns.text,
            userAnswerImage: studentAns.image || null,
            grade: q.grade
          })
        });

        if (!response.ok) {
          throw new Error(`Koneksi terputus saat menganalisis Soal ${i + 1}.`);
        }

        const diagnosis: DiagnosisResult = await response.json();

        if (diagnosis.isCorrect) {
          correctCount++;
        } else {
          const cat = diagnosis.errorCategory;
          if (cat && cat !== "None") {
            errorCounts[cat] = (errorCounts[cat] || 0) + 1;
          }
        }

        evaluationDetails.push({
          questionId: q.id,
          topic: q.topic,
          questionText: q.questionText,
          correctAnswer: q.correctAnswer,
          correctSolution: q.correctSolution,
          userAnswerType: studentAns.type,
          userAnswerText: studentAns.text,
          userAnswerImage: studentAns.image,
          isCorrect: diagnosis.isCorrect,
          errorCategory: diagnosis.errorCategory,
          errorExplanation: diagnosis.errorExplanation,
          stepByStepSolution: diagnosis.stepByStepSolution,
          tips: diagnosis.tips
        });
      }

      setAnalysisStatus("Merangkum laporan diagnostik personal Anda...");

      const finalScore = Math.round((correctCount / sessionQuestions.length) * 100);

      const report: HistoryItem = {
        id: "hist-" + Date.now(),
        date: new Date().toLocaleDateString("id-ID"),
        grade: selectedGrade,
        score: finalScore,
        totalQuestions: sessionQuestions.length,
        errorCounts: errorCounts,
        details: evaluationDetails
      };

      // Add to local history list
      const newHistory = [report, ...history];
      saveHistory(newHistory);

      // Determine top error category for shared teacher dashboard list
      let topError = "None";
      let maxErrorCount = 0;
      Object.entries(errorCounts).forEach(([cat, count]) => {
        if (count > maxErrorCount) {
          maxErrorCount = count;
          topError = cat;
        }
      });

      const newSharedSub: StudentSubmission = {
        id: "sub-" + Date.now(),
        name: studentName || "Siswa Cerdas",
        grade: selectedGrade === "dasar" ? "Dasar" : "Kelas " + selectedGrade,
        score: finalScore,
        error: topError,
        status: finalScore >= 80 ? "Selesai" : "Butuh Remedial",
        date: new Date().toLocaleDateString("id-ID"),
        report: report
      };

      const currentSavedStr = localStorage.getItem("mathdiagnos_shared_submissions_v2");
      let currentShared: StudentSubmission[] = [];
      if (currentSavedStr) {
        try {
          currentShared = JSON.parse(currentSavedStr);
        } catch (e) {
          console.error(e);
        }
      }
      const updatedShared = [newSharedSub, ...currentShared];
      localStorage.setItem("mathdiagnos_shared_submissions_v2", JSON.stringify(updatedShared));
      setSharedSubmissions(updatedShared);

      setActiveReport(report);
      setIsAnalyzing(false);
      setView("report");

    } catch (err: any) {
      console.error(err);
      alert("Error: " + (err.message || "Gagal melakukan proses diagnosa. Pastikan server Anda aktif dan kunci akses sudah terpasang."));
      setIsAnalyzing(false);
    }
  };

  // Generate similar practice question for remediation
  const loadPracticeSimilar = async (detailItem: any) => {
    setIsGeneratingPractice(true);
    setSimilarData(null);
    setSelectedPracticeOption(null);
    setPracticeAnswerChecked(false);
    setPracticingQuestion(detailItem);

    try {
      const response = await fetch("/api/generate-similar", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          questionText: detailItem.questionText,
          correctAnswer: detailItem.correctAnswer,
          correctSolution: detailItem.correctSolution,
          errorCategory: detailItem.errorCategory,
          errorExplanation: detailItem.errorExplanation,
          grade: selectedGrade
        })
      });

      if (!response.ok) {
        throw new Error("Gagal memperoleh latihan soal serupa.");
      }

      const data = await response.json();
      setSimilarData(data);
    } catch (err: any) {
      alert("Gagal membuat soal latihan baru: " + err.message);
    } finally {
      setIsGeneratingPractice(false);
    }
  };

  // Submit similar question practice
  const handleCheckPractice = () => {
    if (selectedPracticeOption === null) return;
    setPracticeAnswerChecked(true);
  };

  // Guru: Generate custom diagnostic question on the fly
  const handleGuruGenerateQuestion = async () => {
    setIsGeneratingCustom(true);
    setGeneratedCustomQuestion(null);
    try {
      const response = await fetch("/api/generate-similar", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          questionText: `Buatlah soal matematika standar tentang materi: ${customTopic}`,
          correctAnswer: "Kunci Jawaban",
          correctSolution: "Pembahasan Langkah demi Langkah",
          errorCategory: "Konsep",
          errorExplanation: "Materi Umum",
          grade: customGrade
        })
      });

      if (!response.ok) {
        throw new Error("Gagal mengenerate soal.");
      }

      const data = await response.json();
      setGeneratedCustomQuestion(data);
    } catch (err: any) {
      alert("Gagal membuat soal: " + err.message);
    } finally {
      setIsGeneratingCustom(false);
    }
  };

  // Aggregate stats from history for Student Dashboard
  const studentStats = () => {
    if (history.length === 0) return { avgScore: 0, completed: 0, topWeakTopic: "Belum Ada", topCategory: "Belum Ada" };
    
    const completed = history.length;
    const sum = history.reduce((acc, curr) => acc + curr.score, 0);
    const avgScore = Math.round(sum / completed);

    // Count categories
    const cats: any = { Konsep: 0, Prosedur: 0, Perhitungan: 0, Pemahaman: 0 };
    history.forEach(h => {
      cats.Konsep += h.errorCounts.Konsep || 0;
      cats.Prosedur += h.errorCounts.Prosedur || 0;
      cats.Perhitungan += h.errorCounts.Perhitungan || 0;
      cats.Pemahaman += h.errorCounts.Pemahaman || 0;
    });

    let topCategory = "Belum Ada";
    let maxCount = 0;
    Object.keys(cats).forEach(key => {
      if (cats[key] > maxCount) {
        maxCount = cats[key];
        topCategory = key;
      }
    });

    // Map Indonesian label for top category
    const mapCategoryLabel: any = {
      Konsep: "Kesalahan Konsep (Rumus/Teori)",
      Prosedur: "Kesalahan Prosedur (Alur Langkah)",
      Perhitungan: "Kesalahan Perhitungan (Aritmatika)",
      Pemahaman: "Kesalahan Pemahaman Soal",
      "Belum Ada": "Belum Terdeteksi"
    };

    return {
      avgScore,
      completed,
      topCategory: mapCategoryLabel[topCategory] || topCategory,
      topWeakTopic: maxCount > 0 ? "Butuh Latihan Lebih Lanjut" : "Pertahankan Prestasi!"
    };
  };

  const stats = studentStats();

  // Aggregate stats from sharedSubmissions for Teacher Dashboard
  const getTeacherStats = () => {
    const totalSubmissions = sharedSubmissions.length;
    const uniqueStudents = Array.from(new Set(sharedSubmissions.map(s => s.name))).length;
    const avgClassScore = totalSubmissions > 0
      ? Math.round(sharedSubmissions.reduce((acc, curr) => acc + curr.score, 0) / totalSubmissions)
      : 0;

    const errorTotals = { Konsep: 0, Prosedur: 0, Perhitungan: 0, Pemahaman: 0 };
    sharedSubmissions.forEach(sub => {
      if (sub.report && sub.report.errorCounts) {
        errorTotals.Konsep += sub.report.errorCounts.Konsep || 0;
        errorTotals.Prosedur += sub.report.errorCounts.Prosedur || 0;
        errorTotals.Perhitungan += sub.report.errorCounts.Perhitungan || 0;
        errorTotals.Pemahaman += sub.report.errorCounts.Pemahaman || 0;
      } else if (sub.error && sub.error !== "None") {
        const errCat = sub.error as keyof typeof errorTotals;
        if (errorTotals[errCat] !== undefined) {
          errorTotals[errCat] += 1;
        }
      }
    });

    let topClassError = "Belum Terdeteksi";
    let topClassErrorCount = 0;
    Object.entries(errorTotals).forEach(([cat, count]) => {
      if (count > topClassErrorCount) {
        topClassErrorCount = count;
        topClassError = cat;
      }
    });

    const mapCategoryLabelIndo: any = {
      Konsep: "Kesalahan Konsep",
      Prosedur: "Kesalahan Prosedur",
      Perhitungan: "Kesalahan Perhitungan",
      Pemahaman: "Kesalahan Pemahaman Soal",
      "Belum Terdeteksi": "Belum Terdeteksi"
    };

    const totalErrors = errorTotals.Konsep + errorTotals.Prosedur + errorTotals.Perhitungan + errorTotals.Pemahaman || 1;
    const pctProsedur = Math.round((errorTotals.Prosedur / totalErrors) * 100);
    const pctKonsep = Math.round((errorTotals.Konsep / totalErrors) * 100);
    const pctPerhitungan = Math.round((errorTotals.Perhitungan / totalErrors) * 100);
    const pctPemahaman = Math.round((errorTotals.Pemahaman / totalErrors) * 100);

    return {
      uniqueStudents,
      avgClassScore,
      topClassError: mapCategoryLabelIndo[topClassError] || topClassError,
      topClassErrorCount,
      pctProsedur,
      pctKonsep,
      pctPerhitungan,
      pctPemahaman
    };
  };

  const teacherStats = getTeacherStats();

  return (
    <div className="min-h-screen bg-slate-50/50 bg-radial-dots text-slate-800 flex flex-col font-sans" id="app-root">
      
      {/* Top Banner & Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-40 shrink-0 h-20 flex items-center shadow-sm" id="main-header">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full flex items-center justify-between">
          <div className="flex items-center gap-3 cursor-pointer" onClick={() => setView("dashboard")} id="brand-logo">
            <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center text-white font-black text-xl shadow-md shadow-indigo-100">
              Σ
            </div>
            <div>
              <h1 className="text-2xl font-display font-black text-slate-800 tracking-tight leading-none">
                Math<span className="text-indigo-600">Diagnos</span>
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-6" id="header-actions">
            {/* Role Switcher tabs */}
            <div className="bg-slate-100 p-1 rounded-xl flex border border-slate-200/60 shadow-inner" id="role-switcher">
              <button
                onClick={() => { setRole("siswa"); setView("dashboard"); }}
                className={`flex items-center gap-2 px-4 py-1.5 rounded-lg text-xs font-bold transition-all ${role === "siswa" ? "bg-white text-indigo-600 shadow-sm" : "text-slate-500 hover:text-slate-800"}`}
                id="btn-role-siswa"
              >
                <User className="w-3.5 h-3.5" />
                Siswa
              </button>
              {!isLoggedIn && (
                <button
                  onClick={() => { setRole("guru"); setView("dashboard"); }}
                  className={`flex items-center gap-2 px-4 py-1.5 rounded-lg text-xs font-bold transition-all ${role === "guru" ? "bg-white text-emerald-600 shadow-sm" : "text-slate-500 hover:text-slate-800"}`}
                  id="btn-role-guru"
                >
                  <Users className="w-3.5 h-3.5" />
                  Guru
                </button>
              )}
            </div>

            {/* Simulated User Profile */}
            {((role === "guru" && isGuruLoggedIn) || (role === "siswa" && isLoggedIn)) && (
              <div className="hidden sm:flex items-center gap-3 border-l border-slate-200 pl-6 animate-fade-in" id="user-profile">
                <div className="text-right">
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                    {role === "guru" ? "Guru Aktif" : `Siswa | Kelas ${studentClass}`}
                  </p>
                  <p className="text-sm font-bold text-slate-700 leading-tight">
                    {role === "guru" ? "Ibu Hawa Safitri, M.Pd" : studentName}
                  </p>
                </div>
                <div className="w-10 h-10 bg-indigo-100 rounded-full flex items-center justify-center border-2 border-indigo-200 shrink-0 font-bold text-indigo-700 text-sm shadow-sm">
                  {role === "guru" ? "HS" : (studentName ? studentName.split(" ").filter(Boolean).map(n => n[0]).join("").substring(0,2).toUpperCase() : "S")}
                </div>
                {role === "siswa" && (
                  <button
                    onClick={() => {
                      localStorage.removeItem("mathdiagnos_student_name");
                      localStorage.removeItem("mathdiagnos_student_class");
                      setStudentName("");
                      setStudentClass("");
                      setIsLoggedIn(false);
                      setTempName("");
                      setTempClass("");
                      setView("dashboard");
                    }}
                    className="p-1.5 hover:bg-slate-100 rounded-xl text-slate-400 hover:text-rose-600 transition-all ml-1 border border-transparent hover:border-slate-200"
                    title="Logout"
                  >
                    <XCircle className="w-4 h-4" />
                  </button>
                )}
                {role === "guru" && (
                  <button
                    onClick={() => {
                      localStorage.removeItem("mathdiagnos_guru_logged_in");
                      setIsGuruLoggedIn(false);
                      setGuruUsername("");
                      setGuruPassword("");
                      setView("dashboard");
                    }}
                    className="p-1.5 hover:bg-slate-100 rounded-xl text-slate-400 hover:text-rose-600 transition-all ml-1 border border-transparent hover:border-slate-200"
                    title="Logout"
                  >
                    <XCircle className="w-4 h-4" />
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full">
        
        {/* VIEW: LOGIN PAGE (Siswa only, when not logged in) */}
        {role === "siswa" && !isLoggedIn && (
          <div className="max-w-md mx-auto my-12 animate-fade-in" id="student-login-container">
            <div className="bg-white rounded-3xl border border-slate-200 shadow-xl overflow-hidden">
              {/* Header/Banner inside Login Box */}
              <div className="bg-gradient-to-br from-indigo-600 via-indigo-900 to-violet-950 p-8 text-white text-center relative overflow-hidden">
                <div className="absolute top-0 right-0 -mt-6 -mr-6 w-32 h-32 bg-indigo-500/20 rounded-full blur-xl pointer-events-none" />
                <div className="absolute bottom-0 left-0 -mb-6 -ml-6 w-32 h-32 bg-emerald-500/10 rounded-full blur-xl pointer-events-none" />
                
                <div className="relative z-10 space-y-2">
                  <div className="w-12 h-12 bg-white/10 rounded-2xl flex items-center justify-center mx-auto border border-white/20 shadow-inner">
                    <BrainCircuit className="w-6 h-6 text-yellow-400 animate-pulse" />
                  </div>
                  <h2 className="text-2xl font-display font-black tracking-tight">Masuk sebagai Siswa</h2>
                  <p className="text-indigo-200 text-xs font-medium max-w-xs mx-auto leading-relaxed">
                    Masukkan nama lengkap dan kelas Anda untuk memulai diagnostik matematika secara mandiri dan mendalam.
                  </p>
                </div>
              </div>

              {/* Form Body */}
              <form onSubmit={handleLoginSubmit} className="p-8 space-y-6">
                <div className="space-y-2">
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider">Nama Lengkap</label>
                  <div className="relative">
                    <span className="absolute inset-y-0 left-0 flex items-center pl-4 text-slate-400">
                      <User className="w-4 h-4" />
                    </span>
                    <input
                      type="text"
                      required
                      placeholder="Masukkan nama lengkap Anda..."
                      value={tempName}
                      onChange={(e) => setTempName(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-3.5 pl-11 pr-4 text-sm font-semibold text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all shadow-sm"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider">Kelas</label>
                  <div className="relative">
                    <span className="absolute inset-y-0 left-0 flex items-center pl-4 text-slate-400">
                      <BookOpen className="w-4 h-4" />
                    </span>
                    <input
                      type="text"
                      required
                      placeholder="Masukkan kelas Anda (contoh: XI-MIPA 1)..."
                      value={tempClass}
                      onChange={(e) => setTempClass(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-3.5 pl-11 pr-4 text-sm font-semibold text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all shadow-sm"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-4 rounded-2xl text-sm transition-all shadow-md shadow-indigo-100 flex items-center justify-center gap-2 hover:-translate-y-0.5 duration-150"
                >
                  Masuk ke Dashboard
                  <ArrowRight className="w-4 h-4" />
                </button>
              </form>
            </div>
          </div>
        )}

        {/* VIEW: TEACHER/GURU LOGIN PAGE */}
        {role === "guru" && !isGuruLoggedIn && (
          <div className="max-w-md mx-auto my-12 animate-fade-in" id="guru-login-container">
            <div className="bg-white rounded-3xl border border-slate-200 shadow-xl overflow-hidden">
              {/* Header/Banner inside Login Box */}
              <div className="bg-gradient-to-br from-emerald-600 via-emerald-900 to-teal-950 p-8 text-white text-center relative overflow-hidden">
                <div className="absolute top-0 right-0 -mt-6 -mr-6 w-32 h-32 bg-emerald-500/20 rounded-full blur-xl pointer-events-none" />
                <div className="absolute bottom-0 left-0 -mb-6 -ml-6 w-32 h-32 bg-teal-500/10 rounded-full blur-xl pointer-events-none" />
                
                <div className="relative z-10 space-y-2">
                  <div className="w-12 h-12 bg-white/10 rounded-2xl flex items-center justify-center mx-auto border border-white/20 shadow-inner">
                    <Users className="w-6 h-6 text-emerald-400 animate-pulse" />
                  </div>
                  <h2 className="text-2xl font-display font-black tracking-tight">Masuk sebagai Guru</h2>
                  <p className="text-emerald-200 text-xs font-medium max-w-xs mx-auto leading-relaxed">
                    Masuk ke portal analisis pendidik untuk melacak kemajuan diagnosa belajar siswa Anda.
                  </p>
                </div>
              </div>

              {/* Form Body */}
              <form onSubmit={handleGuruLoginSubmit} className="p-8 space-y-6">
                {guruLoginError && (
                  <div className="bg-rose-50 border border-rose-100 text-rose-700 p-3.5 rounded-2xl text-xs font-semibold leading-relaxed animate-shake">
                    {guruLoginError}
                  </div>
                )}

                <div className="space-y-2">
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider">Username</label>
                  <div className="relative">
                    <span className="absolute inset-y-0 left-0 flex items-center pl-4 text-slate-400">
                      <User className="w-4 h-4" />
                    </span>
                    <input
                      type="text"
                      required
                      placeholder="Masukkan username guru..."
                      value={guruUsername}
                      onChange={(e) => setGuruUsername(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-3.5 pl-11 pr-4 text-sm font-semibold text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all shadow-sm"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider">Password</label>
                  <div className="relative">
                    <span className="absolute inset-y-0 left-0 flex items-center pl-4 text-slate-400">
                      <Lock className="w-4 h-4" />
                    </span>
                    <input
                      type="password"
                      required
                      placeholder="Masukkan password..."
                      value={guruPassword}
                      onChange={(e) => setGuruPassword(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-3.5 pl-11 pr-4 text-sm font-semibold text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all shadow-sm"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-4 rounded-2xl text-sm transition-all shadow-md shadow-emerald-100 flex items-center justify-center gap-2 hover:-translate-y-0.5 duration-150"
                >
                  Masuk sebagai Pendidik
                  <ArrowRight className="w-4 h-4" />
                </button>

                {/* Helper credentials for quick test */}
                <div className="bg-slate-50 border border-slate-105 rounded-2xl p-4 text-[11px] text-slate-500 space-y-1 leading-relaxed">
                  <p className="font-bold text-slate-700">💡 Info Akun Guru:</p>
                  <p>• Username: <code className="bg-white px-1.5 py-0.5 rounded border text-emerald-700 font-mono font-bold">hawa.safitri</code></p>
                  <p>• Password: <span className="text-slate-400 italic">(Gunakan password rahasia Anda)</span></p>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* VIEW: SISWA DASHBOARD */}
        {role === "siswa" && isLoggedIn && view === "dashboard" && (
          <div className="space-y-8 animate-fade-in" id="siswa-dashboard">
            {/* Banner */}
            <div className="bg-gradient-to-br from-indigo-600 via-indigo-900 to-violet-950 rounded-3xl p-6 sm:p-8 text-white relative overflow-hidden shadow-xl border border-indigo-500/20">
              <div className="absolute top-0 right-0 -mt-6 -mr-6 w-52 h-52 bg-indigo-500/20 rounded-full blur-2xl pointer-events-none" />
              <div className="absolute bottom-0 left-1/3 -mb-12 w-64 h-64 bg-emerald-500/15 rounded-full blur-3xl pointer-events-none" />
              <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div className="space-y-2">
                  <span className="bg-white/10 text-indigo-200 border border-white/10 px-3.5 py-1 rounded-full text-xs font-bold uppercase tracking-wider inline-block">
                    Asisten Diagnostik Newman
                  </span>
                  <h2 className="text-2xl sm:text-3xl font-display font-black tracking-tight leading-tight">
                    Evaluasi Hasil Pekerjaan & Atasi Kesalahan Matematika-mu!
                  </h2>
                  <p className="text-slate-300 max-w-2xl text-sm sm:text-base font-normal leading-relaxed">
                    MathDiagnos Pro mendeteksi kesalahan perhitungan, logika prosedur, hingga kesalahan konsep di lembar pengerjaanmu menggunakan analisis dan diagnosis otomatis.
                  </p>
                </div>
                <div className="shrink-0 flex items-center gap-4">
                  <div className="bg-white/10 backdrop-blur-md p-4 rounded-2xl border border-white/10 text-center shadow-lg">
                    <span className="block text-2xl font-black text-yellow-400">100%</span>
                    <span className="text-[10px] text-slate-300 font-bold uppercase tracking-wider">Akurat & Suportif</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Quick Stats Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4" id="stats-grid">
              <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm flex items-center gap-4 hover:shadow-md transition-shadow">
                <div className="p-3 bg-indigo-50 rounded-2xl text-indigo-600">
                  <Award className="w-6 h-6" />
                </div>
                <div>
                  <p className="text-xs text-slate-400 font-bold uppercase tracking-wider">Rata-rata Nilai</p>
                  <p className="text-2xl font-black text-slate-900">{stats.avgScore}%</p>
                </div>
              </div>

              <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm flex items-center gap-4 hover:shadow-md transition-shadow">
                <div className="p-3 bg-emerald-50 rounded-2xl text-emerald-600">
                  <CheckCircle2 className="w-6 h-6" />
                </div>
                <div>
                  <p className="text-xs text-slate-400 font-bold uppercase tracking-wider">Diagnostik Selesai</p>
                  <p className="text-2xl font-black text-slate-900">{stats.completed} Kali</p>
                </div>
              </div>

              <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm flex items-center gap-4 hover:shadow-md transition-shadow">
                <div className="p-3 bg-rose-50 rounded-2xl text-rose-600">
                  <AlertCircle className="w-6 h-6" />
                </div>
                <div>
                  <p className="text-xs text-slate-400 font-bold uppercase tracking-wider">Kelemahan Dominan</p>
                  <p className="text-sm font-bold text-slate-800 line-clamp-1">{stats.topCategory}</p>
                </div>
              </div>

              <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm flex items-center gap-4 hover:shadow-md transition-shadow">
                <div className="p-3 bg-amber-50 rounded-2xl text-amber-600">
                  <TrendingUp className="w-6 h-6" />
                </div>
                <div>
                  <p className="text-xs text-slate-400 font-bold uppercase tracking-wider">Rekomendasi Utama</p>
                  <p className="text-xs font-bold text-slate-800 line-clamp-2">{stats.topWeakTopic}</p>
                </div>
              </div>
            </div>

            {/* Choose Diagnostic Mode Panels */}
            <div className="space-y-4" id="mode-selection">
              <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                <BookOpen className="w-5 h-5 text-indigo-600" />
                Pilih Mode Diagnostik Mandiri
              </h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* MODE 1: DIAGNOSTIK DASAR */}
                <div className="bg-white rounded-3xl border-2 border-slate-200 hover:border-indigo-500 transition-all p-8 shadow-sm flex flex-col justify-between group">
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="bg-amber-100 text-amber-800 font-bold text-[11px] px-2.5 py-1 rounded-full uppercase tracking-wider">
                        🔢 Kesiapan Dasar
                      </span>
                      <span className="text-xs text-slate-400 font-semibold">10 Soal Tersedia</span>
                    </div>
                    <h4 className="text-2xl font-display font-black text-slate-900 group-hover:text-indigo-600 transition-colors">
                      Diagnostik Matematika Dasar
                    </h4>
                    <p className="text-sm text-slate-500 leading-relaxed font-normal">
                      Sangat cocok untuk mengukur fondasi konsep aritmatika, perbandingan, persen, persamaan linier, pecahan, dan FPB/KPK sebelum masuk ke materi rumit.
                    </p>
                    <div className="pt-2 flex flex-wrap gap-2">
                      <span className="text-[11px] bg-slate-100 text-slate-600 px-3 py-1 rounded-lg font-bold">Aritmatika</span>
                      <span className="text-[11px] bg-slate-100 text-slate-600 px-3 py-1 rounded-lg font-bold">Aljabar Dasar</span>
                      <span className="text-[11px] bg-slate-100 text-slate-600 px-3 py-1 rounded-lg font-bold">Geometri</span>
                    </div>
                  </div>
                  <div className="pt-6">
                    <button
                      onClick={() => startDiagnosticSession("dasar")}
                      className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3.5 px-4 rounded-2xl text-sm shadow-md shadow-indigo-100 transition-all flex items-center justify-center gap-2 hover:-translate-y-0.5 duration-150"
                    >
                      Mulai Diagnostik Dasar
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* MODE 2: DIAGNOSTIK SMA */}
                <div className="bg-white rounded-3xl border-2 border-slate-200 hover:border-emerald-500 transition-all p-8 shadow-sm flex flex-col justify-between group">
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="bg-emerald-100 text-emerald-800 font-bold text-[11px] px-2.5 py-1 rounded-full uppercase tracking-wider">
                        📐 Kurikulum SMA
                      </span>
                      <span className="text-xs text-slate-400 font-semibold">15 Soal Tersedia</span>
                    </div>
                    <h4 className="text-2xl font-display font-black text-slate-900 group-hover:text-emerald-600 transition-colors">
                      Diagnostik Matematika SMA
                    </h4>
                    <p className="text-sm text-slate-500 leading-relaxed font-normal">
                      Pilihlah berdasarkan kelas yang sedang Anda jalani. Didesain khusus menguji kompetensi eksponen, trigonometri, barisan/deret, serta kalkulus.
                    </p>
                    <div className="pt-2 grid grid-cols-3 gap-2">
                      <button
                        onClick={() => startDiagnosticSession(10)}
                        className="bg-slate-50 hover:bg-indigo-50 text-slate-700 hover:text-indigo-600 font-bold py-2.5 px-3 rounded-xl text-xs border border-slate-200 text-center transition-all shadow-sm hover:border-indigo-200"
                      >
                        Kelas 10
                      </button>
                      <button
                        onClick={() => startDiagnosticSession(11)}
                        className="bg-slate-50 hover:bg-indigo-50 text-slate-700 hover:text-indigo-600 font-bold py-2.5 px-3 rounded-xl text-xs border border-slate-200 text-center transition-all shadow-sm hover:border-indigo-200"
                      >
                        Kelas 11
                      </button>
                      <button
                        onClick={() => startDiagnosticSession(12)}
                        className="bg-slate-50 hover:bg-indigo-50 text-slate-700 hover:text-indigo-600 font-bold py-2.5 px-3 rounded-xl text-xs border border-slate-200 text-center transition-all shadow-sm hover:border-indigo-200"
                      >
                        Kelas 12
                      </button>
                    </div>
                  </div>
                  <div className="pt-6">
                    <p className="text-[11px] text-center text-slate-400 font-bold uppercase tracking-wider">
                      Pilih salah satu kelas di atas untuk memulai tes khusus
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Riwayat Diagnostik Terakhir */}
            <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-8 space-y-6" id="riwayat-diagnostik">
              <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                <h3 className="text-lg font-display font-black text-slate-900 flex items-center gap-2">
                  <History className="w-5 h-5 text-indigo-600" />
                  Riwayat Diagnostik Anda
                </h3>
                <span className="text-xs text-slate-400 font-bold uppercase tracking-wider">Data lokal tersimpan</span>
              </div>

              {history.length === 0 ? (
                <div className="text-center py-12 text-slate-400 space-y-3">
                  <div className="w-16 h-16 bg-slate-50 rounded-2xl flex items-center justify-center mx-auto border border-slate-100">
                    <BrainCircuit className="w-8 h-8 text-slate-400 stroke-[1.5]" />
                  </div>
                  <p className="text-sm font-semibold">Belum Ada Riwayat Diagnostik</p>
                  <p className="text-xs max-w-sm mx-auto">Silakan pilih salah satu jenjang matematika di atas untuk memulai tes dan mendeteksi kelemahan konsep Anda.</p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-slate-100 text-xs font-bold text-slate-400 uppercase tracking-wider">
                        <th className="py-3 px-4">Tanggal</th>
                        <th className="py-3 px-4">Jenjang</th>
                        <th className="py-3 px-4 text-center">Skor Akhir</th>
                        <th className="py-3 px-4">Dominasi Kesalahan</th>
                        <th className="py-3 px-4 text-right">Aksi</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 text-sm">
                      {history.map((item) => {
                        const entries = Object.entries(item.errorCounts) as [string, number][];
                        const topErr = entries.sort((a, b) => b[1] - a[1])[0];
                        const errLabel = topErr && topErr[1] > 0 ? topErr[0] : "Sempurna";
                        return (
                          <tr key={item.id} className="hover:bg-slate-50/50 transition-colors">
                            <td className="py-4 px-4 font-medium text-slate-600 flex items-center gap-1.5">
                              <Calendar className="w-3.5 h-3.5 text-slate-400" />
                              {item.date}
                            </td>
                            <td className="py-4 px-4 font-bold text-slate-700">
                              {item.grade === "dasar" ? "Matematika Dasar" : `SMA Kelas ${item.grade}`}
                            </td>
                            <td className="py-4 px-4 text-center">
                              <span className={`px-3 py-1 rounded-full font-bold text-xs ${item.score >= 80 ? "bg-emerald-50 text-emerald-700 border border-emerald-100" : item.score >= 60 ? "bg-amber-50 text-amber-700 border border-amber-100" : "bg-rose-50 text-rose-700 border border-rose-100"}`}>
                                {item.score} / 100
                              </span>
                            </td>
                            <td className="py-4 px-4">
                              <span className={`px-2 py-1 rounded text-xs font-semibold ${errLabel === "Sempurna" ? "bg-emerald-50 text-emerald-700 border border-emerald-100" : "bg-rose-50 text-rose-700 border border-rose-100"}`}>
                                {errLabel === "Sempurna" ? "Tidak Ada Kesalahan ✨" : `Kesalahan ${errLabel}`}
                              </span>
                            </td>
                            <td className="py-4 px-4 text-right">
                              <button
                                onClick={() => { setActiveReport(item); setView("report"); }}
                                className="bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-bold text-xs px-3.5 py-1.5 rounded-xl transition-all inline-flex items-center gap-1"
                              >
                                Lihat Laporan
                                <ChevronRight className="w-3.5 h-3.5" />
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}

        {/* VIEW: SISWA SEDANG MENGERJAKAN DIAGNOSTIK */}
        {role === "siswa" && isLoggedIn && view === "diagnosing" && sessionQuestions.length > 0 && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 animate-fade-in" id="diagnostik-pengerjaan">
            
            {/* Left Side: Question, Prompt & Hints (2 cols) */}
            <div className="lg:col-span-2 space-y-6">
              <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
                <div className="bg-slate-900 px-6 py-5 flex items-center justify-between text-white">
                  <div>
                    <span className="text-[10px] bg-indigo-500/30 text-indigo-300 border border-indigo-500/20 px-3 py-1 rounded-full font-bold uppercase tracking-widest">
                      {selectedGrade === "dasar" ? "MATEMATIKA DASAR" : `KELAS ${selectedGrade} SMA`}
                    </span>
                    <h3 className="text-sm font-bold text-slate-300 mt-2">
                      Topik: {sessionQuestions[currentQuestionIndex].topic}
                    </h3>
                  </div>
                  <span className="text-xs font-black bg-slate-800 text-slate-300 px-3.5 py-1.5 rounded-xl">
                    Soal {currentQuestionIndex + 1} dari {sessionQuestions.length}
                  </span>
                </div>

                <div className="p-8 space-y-4">
                  <p className="text-xl sm:text-2xl font-display font-black text-slate-900 leading-tight" id="current-question-text">
                    {sessionQuestions[currentQuestionIndex].questionText}
                  </p>

                  <div className="bg-indigo-50/50 p-5 rounded-2xl border border-indigo-100 flex items-start gap-3">
                    <HelpCircle className="w-5 h-5 text-indigo-600 shrink-0 mt-0.5" />
                    <div>
                      <p className="text-xs font-bold text-indigo-900 uppercase tracking-wider">Petunjuk Pembelajaran:</p>
                      <p className="text-xs text-indigo-800/95 mt-1 font-medium">{sessionQuestions[currentQuestionIndex].helpHint}</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Answer Workspace Tabs */}
              <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
                <div className="bg-slate-50 border-b border-slate-200 px-6 flex items-center justify-between">
                  <div className="flex">
                    <button
                      onClick={() => setInputTab("canvas")}
                      className={`px-5 py-4 text-xs font-bold border-b-2 transition-all flex items-center gap-1.5 ${inputTab === "canvas" ? "border-indigo-600 text-indigo-600 font-extrabold" : "border-transparent text-slate-500 hover:text-slate-800"}`}
                      id="tab-canvas"
                    >
                      <PenTool className="w-3.5 h-3.5" />
                      Tulis Coretan (Papan Tulis)
                    </button>
                    <button
                      onClick={() => setInputTab("text")}
                      className={`px-5 py-4 text-xs font-bold border-b-2 transition-all flex items-center gap-1.5 ${inputTab === "text" ? "border-indigo-600 text-indigo-600 font-extrabold" : "border-transparent text-slate-500 hover:text-slate-800"}`}
                      id="tab-text"
                    >
                      <Grid className="w-3.5 h-3.5" />
                      Ketik Jawaban
                    </button>
                    <button
                      onClick={() => setInputTab("upload")}
                      className={`px-5 py-4 text-xs font-bold border-b-2 transition-all flex items-center gap-1.5 ${inputTab === "upload" ? "border-indigo-600 text-indigo-600 font-extrabold" : "border-transparent text-slate-500 hover:text-slate-800"}`}
                      id="tab-upload"
                    >
                      <Camera className="w-3.5 h-3.5" />
                      Unggah Gambar / Kamera
                    </button>
                  </div>
                </div>

                <div className="p-8">
                  {/* WORKSPACE: CANVAS DRAWING */}
                  {inputTab === "canvas" && (
                    <div className="space-y-4 animate-fade-in">
                      <div className="flex items-center justify-between flex-wrap gap-2 bg-slate-50 p-2 rounded-lg border border-slate-200 text-xs">
                        {/* Colors Swatch */}
                        <div className="flex items-center gap-1.5">
                          <span className="font-semibold text-slate-500">Warna:</span>
                          {["#000000", "#4f46e5", "#ef4444", "#10b981"].map((c) => (
                            <button
                              key={c}
                              onClick={() => setBrushColor(c)}
                              className={`w-6 h-6 rounded-full border transition-transform ${brushColor === c ? "scale-125 border-slate-900" : "border-transparent"}`}
                              style={{ backgroundColor: c }}
                            />
                          ))}
                        </div>

                        {/* Brush Sizes */}
                        <div className="flex items-center gap-2">
                          <span className="font-semibold text-slate-500">Tebal Pen:</span>
                          <input
                            type="range"
                            min="1"
                            max="8"
                            value={brushSize}
                            onChange={(e) => setBrushSize(parseInt(e.target.value))}
                            className="w-20 accent-indigo-600"
                          />
                          <span className="font-mono text-slate-700 w-4">{brushSize}px</span>
                        </div>

                        {/* Actions */}
                        <div className="flex items-center gap-1">
                          <button
                            onClick={handleCanvasUndo}
                            disabled={canvasUndoStack.length <= 1}
                            className="p-1.5 hover:bg-slate-200 rounded text-slate-600 disabled:opacity-40 transition-colors"
                            title="Undo Stroke"
                          >
                            <Undo2 className="w-4 h-4" />
                          </button>
                          <button
                            onClick={handleCanvasClear}
                            className="p-1.5 hover:bg-rose-100 hover:text-rose-700 rounded text-slate-600 transition-colors flex items-center gap-1 font-bold text-[10px]"
                            title="Clear Blackboard"
                          >
                            <Eraser className="w-4 h-4" />
                            Hapus Semua
                          </button>
                        </div>
                      </div>

                      <div className="relative border border-slate-300 rounded-xl overflow-hidden bg-white shadow-inner cursor-crosshair">
                        <canvas
                          ref={canvasRef}
                          onMouseDown={startDrawing}
                          onMouseMove={draw}
                          onMouseUp={stopDrawing}
                          onMouseLeave={stopDrawing}
                          onTouchStart={startDrawing}
                          onTouchMove={draw}
                          onTouchEnd={stopDrawing}
                          className="w-full block touch-none"
                        />
                      </div>
                      <p className="text-[10px] text-slate-400 text-center">
                        💡 Tuliskan coretan rumus dan jawaban Anda menggunakan mouse atau layar sentuh. Sistem akan mendeteksi tulisan tangan Anda.
                      </p>
                    </div>
                  )}

                  {/* WORKSPACE: TEXT ANSWER */}
                  {inputTab === "text" && (
                    <div className="space-y-4 animate-fade-in">
                      <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider">
                        Ketikkan Cara Pengerjaan Anda secara Rinci:
                      </label>
                      <textarea
                        value={textAnswer}
                        onChange={(e) => setTextAnswer(e.target.value)}
                        placeholder="Tuliskan langkah-langkah pengerjaan dan jawaban akhir Anda di sini..."
                        rows={8}
                        className="w-full border border-slate-300 rounded-xl p-4 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none font-mono text-sm shadow-inner"
                      />
                      <div className="bg-amber-50 p-3 rounded-lg text-[11px] text-amber-800 border border-amber-100">
                        ✨ <strong>Tips Penulisan:</strong> Tuliskan setiap baris langkah secara runut. Anda bisa mengetik pangkat dengan tombol ^ (misal: <code>x^2</code>), pecahan dengan garis miring (<code>/</code>), atau simbol matematika lainnya.
                      </div>
                    </div>
                  )}

                  {/* WORKSPACE: IMAGE UPLOAD / SNAPSHOT */}
                  {inputTab === "upload" && (
                    <div className="space-y-4 animate-fade-in">
                      {/* Webcam options */}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {/* File Upload zone */}
                        <div className="border-2 border-dashed border-slate-300 hover:border-indigo-500 rounded-xl p-6 text-center cursor-pointer transition-colors relative bg-slate-50">
                          <input
                            type="file"
                            accept="image/*"
                            onChange={handleImageFileChange}
                            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                          />
                          <div className="space-y-2 pointer-events-none">
                            <UploadCloud className="w-10 h-10 mx-auto text-slate-400" />
                            <p className="text-xs font-bold text-slate-700">Tarik gambar ke sini, atau klik untuk unggah</p>
                            <p className="text-[10px] text-slate-400">Mendukung file gambar pengerjaan hasil foto (PNG, JPG)</p>
                          </div>
                        </div>

                        {/* Webcam Capture Box */}
                        <div className="border border-slate-200 rounded-xl p-4 bg-slate-50 flex flex-col justify-between h-48">
                          {cameraActive ? (
                            <div className="relative flex-1 bg-black rounded overflow-hidden h-28">
                              <video ref={videoRef} autoPlay playsInline className="w-full h-full object-cover" />
                              <button
                                onClick={capturePhoto}
                                className="absolute bottom-2 left-1/2 -translate-x-1/2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-full p-2 shadow-lg transition-transform hover:scale-105"
                                title="Ambil Gambar"
                              >
                                <Camera className="w-5 h-5" />
                              </button>
                            </div>
                          ) : (
                            <div className="flex-1 flex flex-col items-center justify-center gap-2">
                              <Camera className="w-8 h-8 text-slate-400" />
                              <p className="text-xs font-bold text-slate-600">Ambil foto coretan kertas langsung</p>
                              {cameraError && <p className="text-[10px] text-rose-600 text-center">{cameraError}</p>}
                            </div>
                          )}

                          <div className="pt-2 flex justify-end gap-2">
                            {cameraActive ? (
                              <button
                                onClick={stopCamera}
                                className="px-3 py-1 bg-slate-300 hover:bg-slate-400 text-slate-800 text-xs font-bold rounded-lg transition-colors"
                              >
                                Batalkan
                              </button>
                            ) : (
                              <button
                                onClick={startCamera}
                                className="px-3 py-1.5 bg-slate-900 hover:bg-indigo-600 text-white text-xs font-bold rounded-lg transition-colors flex items-center gap-1"
                              >
                                Aktifkan Kamera
                              </button>
                            )}
                          </div>
                        </div>
                      </div>

                      {/* Display Image Preview */}
                      {uploadedImage && (
                        <div className="space-y-2">
                          <p className="text-xs font-bold text-slate-600">Pratinjau Foto Lampiran Anda:</p>
                          <div className="relative border border-slate-200 rounded-lg overflow-hidden max-h-48 flex justify-center bg-white">
                            <img src={uploadedImage} alt="Uploaded homework" className="max-h-48 object-contain" />
                            <button
                              onClick={() => setUploadedImage("")}
                              className="absolute top-2 right-2 bg-rose-600 hover:bg-rose-700 text-white p-1 rounded-full shadow"
                              title="Hapus Lampiran"
                            >
                              <XCircle className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>

              {/* Action Navigators */}
              <div className="flex items-center justify-between">
                <button
                  onClick={() => {
                    if (confirm("Apakah Anda yakin ingin membatalkan tes diagnostik ini? Progres tidak akan disimpan.")) {
                      setView("dashboard");
                    }
                  }}
                  className="px-5 py-2.5 bg-slate-200 hover:bg-slate-300 text-slate-700 text-xs font-bold rounded-2xl transition-all"
                >
                  Keluar / Batal
                </button>

                <button
                  onClick={() => saveCurrentAnswerAndAdvance(currentQuestionIndex === sessionQuestions.length - 1)}
                  className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3 px-6 rounded-2xl text-sm transition-all flex items-center gap-2 shadow-md shadow-indigo-100 hover:-translate-y-0.5 duration-150"
                >
                  {currentQuestionIndex === sessionQuestions.length - 1 ? (
                    <>
                      Kirim & Diagnosa Jawaban ✨
                    </>
                  ) : (
                    <>
                      Soal Berikutnya
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Right Side: Quiz Navigation Sidebar (1 col) */}
            <div className="space-y-6">
              <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-8 space-y-6">
                <h4 className="text-sm font-bold text-slate-900 border-b border-slate-100 pb-3 flex items-center gap-2">
                  <Grid className="w-4 h-4 text-indigo-600" />
                  Navigasi Soal Diagnostik
                </h4>

                <div className="grid grid-cols-5 gap-2.5">
                  {sessionQuestions.map((_, idx) => (
                    <button
                      key={idx}
                      onClick={() => setCurrentQuestionIndex(idx)}
                      className={`w-10 h-10 rounded-2xl font-bold text-xs flex items-center justify-center transition-all ${currentQuestionIndex === idx ? "bg-indigo-600 text-white shadow-md shadow-indigo-100 scale-105" : "bg-slate-50 text-slate-500 border border-slate-200/45 hover:bg-slate-100"}`}
                    >
                      {idx + 1}
                    </button>
                  ))}
                </div>

                <div className="space-y-3 text-xs text-slate-500 pt-5 border-t border-slate-100 leading-relaxed">
                  <p className="flex items-center gap-1.5 font-bold text-slate-700 uppercase tracking-wider text-[10px]">
                    <Info className="w-3.5 h-3.5 text-indigo-500" />
                    Tips Diagnosa yang Akurat:
                  </p>
                  <ul className="list-disc pl-4 space-y-2 font-medium">
                    <li>Gunakan mode <strong className="text-slate-700">Papan Tulis</strong> untuk melatih coretan rumus secara real-time.</li>
                    <li>Sistem deteksi teks otomatis akan mengekstrak tulisan dari foto jika Anda menggunakan mode <strong className="text-slate-700">Unggah Gambar</strong>.</li>
                    <li>Jangan khawatir salah! Sistem akan membantu menganalisis kesalahan Anda secara ramah.</li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* LOADING DIALOG DURING SYSTEM PROCESSING */}
        {isAnalyzing && (
          <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl max-w-md w-full p-8 shadow-2xl text-center space-y-6 border border-slate-100 animate-scale-up">
              <div className="relative w-20 h-20 mx-auto">
                {/* Spinning loader */}
                <div className="absolute inset-0 rounded-full border-4 border-slate-100" />
                <div className="absolute inset-0 rounded-full border-4 border-indigo-600 border-t-transparent animate-spin" />
                <div className="absolute inset-0 flex items-center justify-center">
                  <BrainCircuit className="w-8 h-8 text-indigo-600 animate-pulse" />
                </div>
              </div>

              <div className="space-y-2">
                <h3 className="text-lg font-black text-slate-900">Menganalisis Jawaban...</h3>
                <p className="text-sm text-indigo-600 font-semibold animate-pulse">{analysisStatus}</p>
                <p className="text-xs text-slate-400">
                  Sistem analisis digital sedang memindai pengerjaan Anda, membandingkan kunci jawaban, serta mengelompokkan kategori kesalahan Newman Anda. Harap tunggu beberapa detik...
                </p>
              </div>

              {/* Step indicator animations */}
              <div className="bg-slate-50 rounded-xl p-3 text-left space-y-2 text-xs border border-slate-200">
                <div className="flex items-center gap-2 text-emerald-600 font-semibold">
                  <Check className="w-3.5 h-3.5" />
                  <span>Mengambil data pengerjaan</span>
                </div>
                <div className="flex items-center gap-2 text-emerald-600 font-semibold">
                  <Check className="w-3.5 h-3.5" />
                  <span>Mengekstrak coretan & teks (OCR)</span>
                </div>
                <div className="flex items-center gap-2 text-slate-400">
                  <span className="w-3.5 h-3.5 border-2 border-slate-300 border-t-transparent animate-spin rounded-full shrink-0" />
                  <span>Menganalisis kesalahan pemahaman & aritmatika</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* VIEW: COMPREHENSIVE DIAGNOSTIC REPORT REPORT */}
        {((role === "siswa" && isLoggedIn) || role === "guru") && view === "report" && activeReport && (
          <div className="space-y-8 animate-fade-in" id="laporan-hasil">
            
            {/* Header / Summary Card */}
            <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-8 space-y-6">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-100 pb-6">
                <div className="space-y-1">
                  <button
                    onClick={() => { setView("dashboard"); setActiveReport(null); }}
                    className="bg-slate-100 hover:bg-slate-200 text-slate-600 font-bold text-xs px-3 py-1.5 rounded-xl flex items-center gap-1 transition-all mb-3 w-fit"
                  >
                    <ChevronLeft className="w-4 h-4" />
                    Kembali ke Dashboard
                  </button>
                  <h3 className="text-2xl sm:text-3xl font-display font-black text-slate-900 flex items-center gap-2">
                    Laporan Hasil Diagnostik Matematika
                  </h3>
                  <p className="text-xs text-slate-400 font-bold uppercase tracking-wider">
                    Selesai pada: {activeReport.date} | Tingkat: {activeReport.grade === "dasar" ? "Matematika Dasar" : `Kelas ${activeReport.grade} SMA`}
                  </p>
                </div>

                <div className="flex items-center gap-4">
                  {/* Score big display */}
                  <div className="flex items-center gap-3">
                    <div className="text-right">
                      <span className="block text-[10px] text-slate-400 uppercase font-black tracking-widest">Skor Akhir</span>
                      <span className="text-2xl font-black text-slate-900">{activeReport.score} / 100</span>
                    </div>
                    <div className={`w-14 h-14 rounded-full flex items-center justify-center font-black text-lg text-white shadow-md bg-gradient-to-tr ${activeReport.score >= 80 ? "from-emerald-500 to-teal-400 shadow-emerald-100" : activeReport.score >= 60 ? "from-amber-500 to-orange-400 shadow-amber-100" : "from-rose-500 to-red-400 shadow-rose-100"}`}>
                      {activeReport.score}%
                    </div>
                  </div>
                </div>
              </div>

              {/* Taxonomy Error analysis breakdown */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4" id="report-error-breakdown">
                <div className="bg-rose-50/50 border border-rose-100 rounded-2xl p-5 space-y-2">
                  <div className="flex items-center justify-between text-rose-800">
                    <span className="text-xs font-bold uppercase tracking-wider">Kesalahan Konsep</span>
                    <span className="text-lg font-extrabold bg-rose-100/50 px-2.5 py-0.5 rounded-full">{activeReport.errorCounts.Konsep || 0}</span>
                  </div>
                  <p className="text-[11px] text-rose-700/80 leading-relaxed font-medium">
                    Kesalahan memahami rumus dasar, definisi materi, atau syarat pengerjaan.
                  </p>
                </div>

                <div className="bg-amber-50/50 border border-amber-100 rounded-2xl p-5 space-y-2">
                  <div className="flex items-center justify-between text-amber-800">
                    <span className="text-xs font-bold uppercase tracking-wider">Kesalahan Prosedur</span>
                    <span className="text-lg font-extrabold bg-amber-100/50 px-2.5 py-0.5 rounded-full">{activeReport.errorCounts.Prosedur || 0}</span>
                  </div>
                  <p className="text-[11px] text-amber-700/80 leading-relaxed font-medium">
                    Kesalahan penataan langkah, mengabaikan aturan aljabar, atau pengerjaan tak tuntas.
                  </p>
                </div>

                <div className="bg-blue-50/50 border border-blue-100 rounded-2xl p-5 space-y-2">
                  <div className="flex items-center justify-between text-blue-800">
                    <span className="text-xs font-bold uppercase tracking-wider">Kesalahan Hitung</span>
                    <span className="text-lg font-extrabold bg-blue-100/50 px-2.5 py-0.5 rounded-full">{activeReport.errorCounts.Perhitungan || 0}</span>
                  </div>
                  <p className="text-[11px] text-blue-700/80 leading-relaxed font-medium">
                    Kesalahan aritmatika dasar, penjumlahan, pembagian, penulisan tanda (+/-).
                  </p>
                </div>

                <div className="bg-purple-50/50 border border-purple-100 rounded-2xl p-5 space-y-2">
                  <div className="flex items-center justify-between text-purple-800">
                    <span className="text-xs font-bold uppercase tracking-wider">Kesalahan Pemahaman</span>
                    <span className="text-lg font-extrabold bg-purple-100/50 px-2.5 py-0.5 rounded-full">{activeReport.errorCounts.Pemahaman || 0}</span>
                  </div>
                  <p className="text-[11px] text-purple-700/80 leading-relaxed font-medium">
                    Kesalahan menangkap esensi soal, salah menginterpretasi variabel yang diketahui.
                  </p>
                </div>
              </div>

              {/* Personalized Learning Recommendation Section based on diagnostic findings */}
              <div className="bg-gradient-to-tr from-indigo-50 to-emerald-50 rounded-2xl border border-indigo-100 p-6 space-y-3">
                <h4 className="text-sm font-bold text-indigo-950 flex items-center gap-1.5 uppercase tracking-wider">
                  <Lightbulb className="w-4 h-4 text-emerald-600" />
                  Rekomendasi Pemulihan Belajar (Remediasi):
                </h4>
                <div className="space-y-2 text-xs md:text-sm text-indigo-900/90 leading-relaxed">
                  {activeReport.score === 100 ? (
                    <p className="font-semibold text-emerald-800">
                      Sempurna! Anda menguasai seluruh konsep diagnostik ini dengan sangat baik. Anda siap melanjutkan ke jenjang materi yang lebih tinggi!
                    </p>
                  ) : (
                    <div className="space-y-1.5 font-medium">
                      <p>Berdasarkan analisis diagnostik, berikut adalah jalur belajar yang disarankan untuk memperkuat pemahaman Anda:</p>
                      <ul className="list-disc pl-5 space-y-1">
                        {activeReport.errorCounts.Konsep > 0 && (
                          <li><strong>Fokus pada Dasar Teori:</strong> Anda perlu membuka kembali buku teks materi terkait, merangkum definisi rumus, dan memahami mengapa rumus tersebut digunakan.</li>
                        )}
                        {activeReport.errorCounts.Prosedur > 0 && (
                          <li><strong>Latihan Alur Berstruktur:</strong> Berlatihlah menulis langkah pengerjaan secara perlahan baris demi baris, jangan langsung melompati langkah pengerjaan yang krusial.</li>
                        )}
                        {activeReport.errorCounts.Perhitungan > 0 && (
                          <li><strong>Meningkatkan Ketelitian Aritmatika:</strong> Sering-seringlah melakukan pembuktian ulang (pengecekan terbalik) terhadap jawaban akhir Anda sebelum diserahkan, terutama terkait perubahan tanda (+/-) dan operasi pecahan.</li>
                        )}
                        {activeReport.errorCounts.Pemahaman > 0 && (
                          <li><strong>Analisis Soal Cerita:</strong> Berlatihlah menuliskan daftar komponen 'Diketahui', 'Ditanyakan', 'Model Matematika' dari soal sebelum memulai perhitungan numeris.</li>
                        )}
                      </ul>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Detailed Questions Evaluation Breakdown */}
            <div className="space-y-6">
              <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                <BookMarked className="w-5 h-5 text-indigo-600" />
                Detail Diagnosa per Soal
              </h3>

              <div className="space-y-6">
                {activeReport.details.map((detail, idx) => (
                  <div
                    key={idx}
                    className={`bg-white rounded-3xl border p-8 space-y-6 shadow-sm transition-all ${detail.isCorrect ? "border-emerald-200 bg-emerald-50/10" : "border-slate-200"}`}
                  >
                    {/* Header bar of question detail */}
                    <div className="flex items-center justify-between flex-wrap gap-2 border-b border-slate-100 pb-3">
                      <div className="flex items-center gap-2.5">
                        <span className="font-bold text-sm text-slate-400">Soal {idx + 1}</span>
                        <span className="text-xs bg-slate-100 text-slate-600 px-2.5 py-0.5 rounded-full font-semibold">
                          {detail.topic}
                        </span>
                      </div>

                      <div className="flex items-center gap-2">
                        {detail.isCorrect ? (
                          <span className="bg-emerald-100 text-emerald-800 font-bold text-xs px-3 py-1 rounded-full flex items-center gap-1">
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            Jawaban Benar
                          </span>
                        ) : (
                          <div className="flex items-center gap-1.5">
                            <span className="bg-rose-100 text-rose-800 font-bold text-xs px-3 py-1 rounded-full flex items-center gap-1">
                              <XCircle className="w-3.5 h-3.5" />
                              Jawaban Salah
                            </span>
                            <span className="bg-slate-100 text-slate-800 font-bold text-xs px-3 py-1 rounded-full">
                              Kesalahan: {detail.errorCategory}
                            </span>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Question and student input presentation */}
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                      
                      {/* Left: Original Question & Student Answer */}
                      <div className="space-y-4">
                        <div>
                          <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Pertanyaan:</p>
                          <p className="font-extrabold text-slate-800 text-sm md:text-base">{detail.questionText}</p>
                        </div>

                        <div>
                          <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Coretan/Jawaban Anda:</p>
                          <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 min-h-[100px] space-y-3 relative overflow-hidden">
                            {detail.userAnswerText ? (
                              <p className="font-mono text-sm text-slate-700 whitespace-pre-wrap leading-relaxed">{detail.userAnswerText}</p>
                            ) : (
                              <p className="text-xs text-slate-400 italic">Tidak ada ketikan jawaban teks.</p>
                            )}

                            {detail.userAnswerImage && (
                              <div className="pt-2 border-t border-slate-200/60 mt-2">
                                <span className="text-[10px] text-slate-400 block mb-1 font-semibold">Lampiran gambar coretan/kamera:</span>
                                <div className="max-w-[280px] border border-slate-200 rounded overflow-hidden bg-white">
                                  <img src={detail.userAnswerImage} alt="Coretan siswa" className="w-full max-h-40 object-contain" />
                                </div>
                              </div>
                            )}
                          </div>
                        </div>

                        {/* Reference Key and Solution */}
                        <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-2">
                          <p className="text-xs font-bold text-slate-600">Kunci Jawaban Benar: <span className="font-mono bg-indigo-50 text-indigo-700 px-1.5 py-0.5 rounded font-bold">{detail.correctAnswer}</span></p>
                        </div>
                      </div>

                      {/* Right: Newman Diagnosis & Personalised step-by-step guidance */}
                      <div className="space-y-4 bg-indigo-50/10 border border-indigo-100 rounded-xl p-5">
                        <div>
                          <h5 className="text-xs font-black text-indigo-950 uppercase tracking-wider mb-2 flex items-center gap-1">
                            <BrainCircuit className="w-4 h-4 text-indigo-600" />
                            Hasil Diagnosis Newman:
                          </h5>
                          <p className="text-sm text-slate-700 leading-relaxed font-medium">
                            {detail.errorExplanation || "Jawaban Anda sempurna! Alur pengerjaan dan perhitungan Anda sudah tepat."}
                          </p>
                        </div>

                        <div>
                          <h5 className="text-xs font-black text-indigo-950 uppercase tracking-wider mb-2">
                            Pembahasan & Koreksi Langkah-demi-Langkah:
                          </h5>
                          <div className="bg-white border border-slate-200 rounded-lg p-3.5 shadow-inner">
                            <SafeMarkdown content={detail.stepByStepSolution} />
                          </div>
                        </div>

                        {detail.tips && (
                          <div className="border-t border-slate-200/80 pt-3 mt-3 flex items-start gap-2 text-xs text-indigo-950 bg-amber-50/50 p-2.5 rounded border border-amber-200/50">
                            <Lightbulb className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                            <div>
                              <strong className="font-bold">Tips Pencegahan:</strong> {detail.tips}
                            </div>
                          </div>
                        )}

                        {/* Remedi Practice Button */}
                        {!detail.isCorrect && (
                          <div className="pt-3 flex justify-end">
                            <button
                              onClick={() => loadPracticeSimilar(detail)}
                              className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-2 px-4 rounded-xl text-xs transition-all flex items-center gap-1.5 shadow-sm"
                            >
                              <Sparkles className="w-3.5 h-3.5 animate-bounce" />
                              Latih Soal Serupa (Latihan Mandiri)
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* DIALOG: LATIHAN SOAL SERUPA (REMEDIATION PRACTICE) */}
        {practicingQuestion && (
          <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
            <div className="bg-white rounded-2xl max-w-2xl w-full p-6 sm:p-8 shadow-2xl space-y-6 border border-slate-100 my-8">
              
              <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                <div>
                  <span className="text-[10px] bg-indigo-100 text-indigo-700 px-2.5 py-0.5 rounded-full font-bold">
                    REMEDIASI MANDIRI
                  </span>
                  <h3 className="text-lg font-black text-slate-900 mt-1">
                    Latihan Pemulihan Konsep
                  </h3>
                </div>
                <button
                  onClick={() => setPracticingQuestion(null)}
                  className="text-slate-400 hover:text-slate-700 font-bold"
                >
                  <XCircle className="w-6 h-6" />
                </button>
              </div>

              {isGeneratingPractice ? (
                <div className="py-12 text-center space-y-3">
                  <span className="w-10 h-10 border-4 border-indigo-600 border-t-transparent animate-spin rounded-full inline-block" />
                  <p className="text-sm font-semibold text-slate-600 animate-pulse">Sistem sedang merancang soal serupa khusus untuk Anda...</p>
                </div>
              ) : similarData ? (
                <div className="space-y-6">
                  {/* Similar Question */}
                  <div className="bg-slate-50 p-5 rounded-xl border border-slate-200">
                    <p className="text-xs font-bold text-indigo-700 uppercase mb-1">Soal Analog Baru:</p>
                    <p className="font-extrabold text-slate-900 text-base">{similarData.similarQuestionText}</p>
                  </div>

                  {/* Multiple Choice Options */}
                  <div className="space-y-2">
                    <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">Pilih salah satu jawaban:</p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {similarData.options.map((option, idx) => {
                        const isSelected = selectedPracticeOption === idx;
                        const isCorrectOption = idx === similarData.correctOptionIndex;
                        let optionStyle = "border-slate-200 hover:bg-slate-50 text-slate-700";

                        if (isSelected) {
                          optionStyle = "border-indigo-600 bg-indigo-50/50 text-indigo-900 font-semibold";
                        }
                        if (practiceAnswerChecked) {
                          if (isCorrectOption) {
                            optionStyle = "border-emerald-500 bg-emerald-50 text-emerald-800 font-bold ring-2 ring-emerald-300";
                          } else if (isSelected) {
                            optionStyle = "border-rose-500 bg-rose-50 text-rose-800 ring-2 ring-rose-300 line-through";
                          }
                        }

                        return (
                          <button
                            key={idx}
                            disabled={practiceAnswerChecked}
                            onClick={() => setSelectedPracticeOption(idx)}
                            className={`p-4 rounded-xl border text-left text-sm transition-all flex items-center justify-between ${optionStyle}`}
                          >
                            <span>{option}</span>
                            {practiceAnswerChecked && isCorrectOption && <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />}
                            {practiceAnswerChecked && isSelected && !isCorrectOption && <XCircle className="w-4 h-4 text-rose-600 shrink-0" />}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Results Display */}
                  {practiceAnswerChecked && (
                    <div className="bg-slate-50 rounded-xl p-5 border border-slate-200 space-y-3 animate-scale-up">
                      <div className="flex items-center gap-2">
                        {selectedPracticeOption === similarData.correctOptionIndex ? (
                          <span className="bg-emerald-100 text-emerald-800 px-3 py-1 rounded-full font-bold text-xs flex items-center gap-1">
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            Hebat! Jawaban Anda Benar!
                          </span>
                        ) : (
                          <span className="bg-rose-100 text-rose-800 px-3 py-1 rounded-full font-bold text-xs flex items-center gap-1">
                            <XCircle className="w-3.5 h-3.5" />
                            Oops, Belum Tepat.
                          </span>
                        )}
                        <span className="text-xs font-bold text-slate-500">
                          Kunci Jawaban: {similarData.correctAnswerText}
                        </span>
                      </div>

                      <div className="space-y-2 border-t border-slate-200/80 pt-3">
                        <h4 className="text-xs font-black text-slate-900 uppercase">Pembahasan Lengkap:</h4>
                        <div className="bg-white border border-slate-200 rounded-lg p-3 shadow-inner">
                          <SafeMarkdown content={similarData.stepByStepSolution} />
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Submit / Finish */}
                  <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
                    {!practiceAnswerChecked ? (
                      <button
                        onClick={handleCheckPractice}
                        disabled={selectedPracticeOption === null}
                        className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-2.5 px-6 rounded-xl text-sm transition-all disabled:opacity-50"
                      >
                        Periksa Jawaban
                      </button>
                    ) : (
                      <button
                        onClick={() => setPracticingQuestion(null)}
                        className="bg-slate-900 hover:bg-slate-800 text-white font-bold py-2.5 px-6 rounded-xl text-sm transition-all"
                      >
                        Selesai Latihan
                      </button>
                    )}
                  </div>
                </div>
              ) : (
                <p className="text-center text-slate-500 text-xs py-8">Gagal mengolah latihan soal serupa.</p>
              )}
            </div>
          </div>
        )}

        {/* VIEW: GURU ANALYTICS & DIAGNOSTICS CREATOR */}
        {role === "guru" && isGuruLoggedIn && (
          <div className="space-y-8 animate-fade-in" id="guru-dashboard">
            {/* Class overview metrics banner */}
            <div className="bg-gradient-to-br from-emerald-600 via-emerald-900 to-teal-950 rounded-3xl p-6 sm:p-8 text-white relative overflow-hidden shadow-xl border border-emerald-500/20">
              <div className="absolute top-0 right-0 -mt-6 -mr-6 w-52 h-52 bg-emerald-500/20 rounded-full blur-2xl pointer-events-none" />
              <div className="absolute bottom-0 left-1/3 -mb-12 w-64 h-64 bg-teal-500/15 rounded-full blur-3xl pointer-events-none" />
              <div className="relative z-10 space-y-2">
                <span className="bg-white/10 text-emerald-200 border border-white/10 px-3.5 py-1 rounded-full text-xs font-bold uppercase tracking-wider inline-block">
                  Panel Guru / Pendidik
                </span>
                <h2 className="text-2xl sm:text-3xl font-display font-black tracking-tight leading-tight">
                  Halo, Ibu Hawa Safitri, M.Pd!
                </h2>
                <p className="text-slate-300 max-w-2xl text-sm font-normal leading-relaxed">
                  Pantau sebaran kelemahan kognitif siswa Anda di materi Matematika berdasarkan Taksonomi Newman, dan rancang soal diagnostik baru secara otomatis.
                </p>
              </div>
            </div>

            {/* Guru Stats Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm flex items-center gap-4 hover:shadow-md transition-all duration-150">
                <div className="p-3 bg-emerald-50 rounded-2xl text-emerald-600">
                  <Users className="w-6 h-6" />
                </div>
                <div>
                  <p className="text-xs text-slate-400 font-bold uppercase tracking-wider">Siswa Terdaftar</p>
                  <p className="text-2xl font-black text-slate-900">{teacherStats.uniqueStudents} Siswa</p>
                </div>
              </div>

              <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm flex items-center gap-4 hover:shadow-md transition-all duration-150">
                <div className="p-3 bg-indigo-50 rounded-2xl text-indigo-600">
                  <BarChart3 className="w-6 h-6" />
                </div>
                <div>
                  <p className="text-xs text-slate-400 font-bold uppercase tracking-wider">Rata-rata Kelas</p>
                  <p className="text-2xl font-black text-slate-900">{teacherStats.avgClassScore} / 100</p>
                </div>
              </div>

              <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm flex items-center gap-4 hover:shadow-md transition-all duration-150">
                <div className="p-3 bg-rose-50 rounded-2xl text-rose-600">
                  <AlertCircle className="w-6 h-6" />
                </div>
                <div>
                  <p className="text-xs text-slate-400 font-bold uppercase tracking-wider">Kelemahan Terbesar Kelas</p>
                  <p className="text-sm font-black text-rose-700">
                    {teacherStats.topClassError} {teacherStats.topClassErrorCount > 0 ? `(${Math.round(teacherStats.pctProsedur + teacherStats.pctKonsep + teacherStats.pctPerhitungan + teacherStats.pctPemahaman ? (Math.max(teacherStats.pctProsedur, teacherStats.pctKonsep, teacherStats.pctPerhitungan, teacherStats.pctPemahaman)) : 0)}%)` : ""}
                  </p>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              {/* Left Column: List of Students and Grades (2 cols) */}
              <div className="lg:col-span-2 space-y-6">
                
                {/* Classroom Diagnostics list */}
                <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-8 space-y-6">
                  <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                    <h3 className="text-lg font-display font-black text-slate-900 flex items-center gap-2">
                      <FileSpreadsheet className="w-5 h-5 text-emerald-600" />
                      Hasil Diagnostik Siswa Terakhir
                    </h3>
                    <span className="text-xs text-slate-400 font-bold uppercase tracking-wider">Semua Kelas Terdata</span>
                  </div>

                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm border-collapse">
                      <thead>
                        <tr className="border-b border-slate-100 text-xs font-bold text-slate-400 uppercase tracking-wider">
                          <th className="py-3 px-2">Nama Siswa</th>
                          <th className="py-3 px-2">Diagnostik</th>
                          <th className="py-3 px-2 text-center">Nilai</th>
                          <th className="py-3 px-2 text-center">Error Terbanyak</th>
                          <th className="py-3 px-2 text-center">Tanggal</th>
                          <th className="py-3 px-2 text-right">Aksi</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 text-xs">
                        {sharedSubmissions.length === 0 ? (
                          <tr>
                            <td colSpan={6} className="py-8 text-center text-slate-400 font-semibold">
                              Belum ada pengerjaan diagnostik dari siswa.
                            </td>
                          </tr>
                        ) : (
                          sharedSubmissions.map((student, idx) => (
                            <tr key={student.id || idx} className="hover:bg-slate-50/50 transition-colors">
                              <td className="py-4 px-2 font-bold text-slate-800">{student.name}</td>
                              <td className="py-4 px-2 text-slate-600 font-medium">{student.grade}</td>
                              <td className="py-4 px-2 text-center">
                                <span className={`px-2.5 py-1 rounded-full font-bold ${student.score >= 80 ? "bg-emerald-50 text-emerald-700 border border-emerald-100" : student.score >= 60 ? "bg-amber-50 text-amber-700 border border-amber-100" : "bg-rose-50 text-rose-700 border border-rose-100"}`}>
                                  {student.score}%
                                </span>
                              </td>
                              <td className="py-4 px-2 text-center text-slate-600 font-semibold">
                                {student.error === "None" ? (
                                  <span className="text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-100">Tidak ada ✨</span>
                                ) : (
                                  <span className="text-rose-600 bg-rose-50 px-2 py-0.5 rounded border border-rose-100">{student.error}</span>
                                )}
                              </td>
                              <td className="py-4 px-2 text-center text-slate-500 font-medium">
                                {student.date}
                              </td>
                              <td className="py-4 px-2 text-right">
                                <button
                                  onClick={() => {
                                    setActiveReport(student.report);
                                    setView("report");
                                  }}
                                  className="bg-emerald-50 hover:bg-emerald-100 text-emerald-700 font-bold px-3 py-1.5 rounded-xl transition-all text-[11px]"
                                >
                                  Lihat Laporan
                                </button>
                              </td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Analytical chart concept mapping of student weaknesses */}
                <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-8 space-y-6">
                  <h3 className="text-lg font-display font-black text-slate-900 border-b border-slate-100 pb-4 flex items-center gap-2">
                    <BarChart3 className="w-5 h-5 text-indigo-600" />
                    Sebaran Jenis Kesalahan Belajar Newman
                  </h3>
                  
                  <div className="space-y-4 pt-2">
                    <div>
                      <div className="flex justify-between text-xs font-bold text-slate-600 mb-1">
                        <span>A. Kesalahan Prosedur (Alur pengerjaan salah)</span>
                        <span>{teacherStats.pctProsedur}%</span>
                      </div>
                      <div className="w-full bg-slate-100 h-2.5 rounded-full overflow-hidden">
                        <div className="bg-amber-500 h-2.5 rounded-full" style={{ width: `${teacherStats.pctProsedur}%` }} />
                      </div>
                    </div>

                    <div>
                      <div className="flex justify-between text-xs font-bold text-slate-600 mb-1">
                        <span>B. Kesalahan Konsep (Tidak paham rumus/definisi)</span>
                        <span>{teacherStats.pctKonsep}%</span>
                      </div>
                      <div className="w-full bg-slate-100 h-2.5 rounded-full overflow-hidden">
                        <div className="bg-rose-500 h-2.5 rounded-full" style={{ width: `${teacherStats.pctKonsep}%` }} />
                      </div>
                    </div>

                    <div>
                      <div className="flex justify-between text-xs font-bold text-slate-600 mb-1">
                        <span>C. Kesalahan Perhitungan (Salah hitung aritmatika)</span>
                        <span>{teacherStats.pctPerhitungan}%</span>
                      </div>
                      <div className="w-full bg-slate-100 h-2.5 rounded-full overflow-hidden">
                        <div className="bg-blue-500 h-2.5 rounded-full" style={{ width: `${teacherStats.pctPerhitungan}%` }} />
                      </div>
                    </div>

                    <div>
                      <div className="flex justify-between text-xs font-bold text-slate-600 mb-1">
                        <span>D. Kesalahan Pemahaman Soal (Salah tafsir info)</span>
                        <span>{teacherStats.pctPemahaman}%</span>
                      </div>
                      <div className="w-full bg-slate-100 h-2.5 rounded-full overflow-hidden">
                        <div className="bg-purple-500 h-2.5 rounded-full" style={{ width: `${teacherStats.pctPemahaman}%` }} />
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Right Column: Diagnostik Question Generator (1 col) */}
              <div className="space-y-6">
                <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6 space-y-4">
                  <div className="space-y-1">
                    <span className="bg-indigo-100 text-indigo-700 font-bold text-[10px] px-2 py-0.5 rounded-full uppercase tracking-widest">
                      Asisten Guru Mandiri
                    </span>
                    <h3 className="text-base font-black text-slate-900">
                      Pembuat Soal Diagnostik Baru
                    </h3>
                    <p className="text-xs text-slate-400">
                      Ketikkan topik atau bab matematika, dan sistem akan merancang soal diagnostik berserta kunci jawaban dan pembahasan runut.
                    </p>
                  </div>

                  <div className="space-y-3 pt-3">
                    <div>
                      <label className="block text-xs font-bold text-slate-500 mb-1">Materi / Sub-bab:</label>
                      <input
                        type="text"
                        value={customTopic}
                        onChange={(e) => setCustomTopic(e.target.value)}
                        placeholder="Contoh: Logaritma, Turunan Rantai, dll"
                        className="w-full border border-slate-300 rounded-lg p-2 text-xs focus:ring-1 focus:ring-emerald-500 outline-none font-medium"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-500 mb-1">Tingkat Kelas:</label>
                      <select
                        value={customGrade}
                        onChange={(e: any) => setCustomGrade(e.target.value)}
                        className="w-full border border-slate-300 rounded-lg p-2 text-xs focus:ring-1 focus:ring-emerald-500 outline-none font-medium"
                      >
                        <option value="dasar">Matematika Dasar</option>
                        <option value="10">Kelas 10 SMA</option>
                        <option value="11">Kelas 11 SMA</option>
                        <option value="12">Kelas 12 SMA</option>
                      </select>
                    </div>

                    <button
                      onClick={handleGuruGenerateQuestion}
                      disabled={isGeneratingCustom || !customTopic}
                      className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-2 px-4 rounded-xl text-xs transition-all flex items-center justify-center gap-1 shadow-sm disabled:opacity-50"
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      {isGeneratingCustom ? "Sedang Merancang..." : "Buat Soal Diagnostik ✨"}
                    </button>
                  </div>
                </div>

                {/* Display generated question */}
                {generatedCustomQuestion && (
                  <div className="bg-slate-900 text-white rounded-xl p-5 space-y-4 border border-slate-800 shadow-md animate-scale-up">
                    <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                      <span className="text-[10px] bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 px-2.5 py-0.5 rounded-full font-bold">
                        Soal Terancang
                      </span>
                      <button
                        onClick={() => {
                          navigator.clipboard.writeText(
                            `Soal: ${generatedCustomQuestion.similarQuestionText}\n\nKunci Jawaban: ${generatedCustomQuestion.correctAnswerText}\n\nPembahasan:\n${generatedCustomQuestion.stepByStepSolution}`
                          );
                          alert("Soal berhasil disalin ke clipboard!");
                        }}
                        className="text-[10px] text-slate-300 hover:text-white underline font-bold"
                      >
                        Salin Soal
                      </button>
                    </div>

                    <div className="space-y-3 text-xs">
                      <div>
                        <strong className="block text-slate-400 font-bold uppercase tracking-wider text-[9px] mb-1">Soal:</strong>
                        <p className="font-semibold text-slate-100">{generatedCustomQuestion.similarQuestionText}</p>
                      </div>

                      <div>
                        <strong className="block text-slate-400 font-bold uppercase tracking-wider text-[9px] mb-1">Opsi Jawaban:</strong>
                        <ul className="space-y-1 list-disc pl-4 text-slate-300">
                          {generatedCustomQuestion.options.map((opt, i) => (
                            <li key={i}>{opt}</li>
                          ))}
                        </ul>
                      </div>

                      <div>
                        <strong className="block text-slate-400 font-bold uppercase tracking-wider text-[9px] mb-1">Kunci Jawaban:</strong>
                        <p className="font-bold text-emerald-400 font-mono">{generatedCustomQuestion.correctAnswerText}</p>
                      </div>

                      <div>
                        <strong className="block text-slate-400 font-bold uppercase tracking-wider text-[9px] mb-1">Pembahasan:</strong>
                        <div className="bg-slate-850 p-2.5 rounded border border-slate-800 text-[11px] text-slate-300 leading-relaxed font-mono whitespace-pre-wrap max-h-40 overflow-y-auto">
                          {generatedCustomQuestion.stepByStepSolution}
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

      </main>

      {/* Footer copyright */}
      <footer className="bg-white border-t border-slate-200 py-6 mt-12 text-center text-xs text-slate-400 font-medium" id="main-footer">
        <p>© 2026 MathDiagnos Pro. Hak Cipta Dilindungi. Didukung oleh Analisis Newman Multimodal.</p>
        <p className="mt-1 text-[10px]">Sistem Taksonomi Kesalahan Newman untuk Diagnostik Pembelajaran Matematika.</p>
      </footer>

    </div>
  );
}
