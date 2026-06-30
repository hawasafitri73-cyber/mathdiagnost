export interface DiagnosticQuestion {
  id: number;
  grade: "dasar" | 10 | 11 | 12;
  topic: string;
  questionText: string;
  options?: string[]; // for optional multiple choice or similar
  correctAnswer: string;
  correctSolution: string;
  placeholder: string;
  helpHint: string;
}

export const QUESTION_BANK: DiagnosticQuestion[] = [
  // DIAGNOSTIK DASAR (10 Soal)
  {
    id: 1,
    grade: "dasar",
    topic: "Operasi Hitung Campuran",
    questionText: "Hasil dari 25 + 18 × 3 − 12 = ...",
    correctAnswer: "67",
    correctSolution: "1. Dahulukan operasi perkalian sebelum penjumlahan dan pengurangan:\n   18 × 3 = 54.\n2. Kemudian lakukan penjumlahan:\n   25 + 54 = 79.\n3. Terakhir lakukan pengurangan:\n   79 − 12 = 67.\n\nJadi, hasil akhirnya adalah 67.",
    placeholder: "Contoh: 25 + 54 - 12 = 67",
    helpHint: "Ingat urutan operasi (KABATAKU): kali dan bagi harus dikerjakan terlebih dahulu daripada tambah dan kurang."
  },
  {
    id: 2,
    grade: "dasar",
    topic: "Pecahan Sederhana",
    questionText: "Bentuk pecahan sederhana dari 24/36 adalah ...",
    correctAnswer: "2/3",
    correctSolution: "1. Cari Faktor Persekutuan Terbesar (FPB) dari pembilang (24) dan penyebut (36).\n   - Faktor dari 24: 1, 2, 3, 4, 6, 8, 12, 24.\n   - Faktor dari 36: 1, 2, 3, 4, 6, 9, 12, 18, 36.\n   - FPB dari 24 dan 36 adalah 12.\n2. Bagilah pembilang dan penyebut dengan FPB tersebut (12):\n   - Pembilang: 24 ÷ 12 = 2.\n   - Penyebut: 36 ÷ 12 = 3.\n\nJadi, pecahan sederhananya adalah 2/3.",
    placeholder: "Contoh: Bagi pembilang dan penyebut dengan 12, diperoleh 2/3",
    helpHint: "Bagi pembilang (24) dan penyebut (36) dengan angka yang sama secara bertahap sampai tidak bisa dibagi lagi, atau langsung bagi dengan FPB-nya (12)."
  },
  {
    id: 3,
    grade: "dasar",
    topic: "FPB & KPK",
    questionText: "FPB dari 48 dan 72 adalah ...",
    correctAnswer: "24",
    correctSolution: "1. Faktorisasi prima masing-masing bilangan:\n   - 48 = 2⁴ × 3\n   - 72 = 2³ × 3²\n2. Untuk mencari FPB, ambil faktor prima yang sama dengan pangkat terkecil:\n   - Faktor prima yang sama adalah 2 dan 3.\n   - Pangkat terkecil untuk 2 adalah 2³ (8).\n   - Pangkat terkecil untuk 3 adalah 3¹ (3).\n3. Kalikan faktor-faktor tersebut:\n   - FPB = 2³ × 3 = 8 × 3 = 24.\n\nJadi, FPB dari 48 dan 72 adalah 24.",
    placeholder: "Contoh: Faktorisasi prima: 48 = 2^4 * 3, 72 = 2^3 * 3^2. FPB = 2^3 * 3 = 24",
    helpHint: "Carilah bilangan terbesar yang dapat membagi habis angka 48 dan 72 sekaligus."
  },
  {
    id: 4,
    grade: "dasar",
    topic: "Persamaan Linear Satu Variabel",
    questionText: "Jika 2x + 5 = 13, maka nilai x adalah ...",
    correctAnswer: "4",
    correctSolution: "1. Kurangi kedua ruas dengan 5 untuk mengisolasi suku x:\n   2x + 5 - 5 = 13 - 5\n   2x = 8.\n2. Bagi kedua ruas dengan 2 untuk mendapatkan nilai x:\n   2x / 2 = 8 / 2\n   x = 4.\n\nJadi, nilai x adalah 4.",
    placeholder: "Contoh: 2x = 13 - 5 => 2x = 8 => x = 4",
    helpHint: "Pindahkan konstanta +5 ke ruas kanan menjadi -5, kemudian bagi hasilnya dengan koefisien x (yaitu 2)."
  },
  {
    id: 5,
    grade: "dasar",
    topic: "Perbandingan & Proporsi",
    questionText: "Perbandingan usia Andi dan Budi adalah 3:4. Jika usia Andi 21 tahun, berapa usia Budi?",
    correctAnswer: "28",
    correctSolution: "1. Diketahui perbandingan Andi : Budi = 3 : 4.\n2. Usia Andi adalah 21 tahun, yang mewakili 3 bagian dari perbandingan.\n3. Tentukan nilai 1 bagian perbandingan:\n   1 bagian = 21 tahun ÷ 3 = 7 tahun.\n4. Hitung usia Budi yang memiliki 4 bagian:\n   Usia Budi = 4 bagian × 7 tahun/bagian = 28 tahun.\n\nJadi, usia Budi adalah 28 tahun.",
    placeholder: "Contoh: 4/3 * 21 = 28",
    helpHint: "Karena Andi 3 bagian = 21 tahun, cari dulu nilai satu bagian perbandingan (21 dibagi 3), lalu kalikan dengan bagian Budi (4)."
  },
  {
    id: 6,
    grade: "dasar",
    topic: "Bangun Datar - Luas Persegi Panjang",
    questionText: "Sebuah persegi panjang memiliki panjang 12 cm dan lebar 5 cm. Hitunglah luasnya!",
    correctAnswer: "60",
    correctSolution: "1. Gunakan rumus luas persegi panjang:\n   Luas = panjang × lebar.\n2. Masukkan nilai panjang (12 cm) dan lebar (5 cm):\n   Luas = 12 × 5 = 60 cm².\n\nJadi, luas persegi panjang tersebut adalah 60.",
    placeholder: "Contoh: Luas = p * l = 12 * 5 = 60",
    helpHint: "Luas dari sebuah bangun persegi panjang diperoleh dengan mengalikan sisi panjang dengan sisi lebarnya."
  },
  {
    id: 7,
    grade: "dasar",
    topic: "Persentase",
    questionText: "Berapakah 25% dari 200?",
    correctAnswer: "50",
    correctSolution: "1. Ubah persentase 25% menjadi bentuk pecahan atau desimal:\n   25% = 25/100 = 1/4.\n2. Kalikan dengan jumlah total (200):\n   Hasil = 1/4 × 200 = 50.\n\nJadi, 25% dari 200 adalah 50.",
    placeholder: "Contoh: 25/100 * 200 = 50",
    helpHint: "Persen berarti per seratus. Kalikan 25/100 dengan angka 200 untuk mendapatkan hasilnya."
  },
  {
    id: 8,
    grade: "dasar",
    topic: "Statistika Dasar - Rata-rata (Mean)",
    questionText: "Rata-rata dari data: 7, 8, 6, 9, 5 adalah ...",
    correctAnswer: "7",
    correctSolution: "1. Jumlahkan seluruh nilai data:\n   Jumlah = 7 + 8 + 6 + 9 + 5 = 35.\n2. Hitung jumlah anggota data (n):\n   n = 5.\n3. Hitung rata-rata dengan membagi Jumlah dengan n:\n   Rata-rata = 35 ÷ 5 = 7.\n\nJadi, rata-rata dari data tersebut adalah 7.",
    placeholder: "Contoh: (7+8+6+9+5)/5 = 35/5 = 7",
    helpHint: "Jumlahkan kelima bilangan tersebut terlebih dahulu, lalu bagi hasil penjumlahannya dengan angka 5."
  },
  {
    id: 9,
    grade: "dasar",
    topic: "Eksponen Dasar",
    questionText: "Bentuk sederhana dan nilai hasil dari 3² × 3³ adalah ...",
    correctAnswer: "243",
    correctSolution: "1. Gunakan sifat eksponen perkalian dengan basis yang sama (aᵐ × aⁿ = aᵐ⁺ⁿ):\n   3² × 3³ = 3²⁺³ = 3⁵.\n2. Hitung nilai dari 3⁵:\n   3⁵ = 3 × 3 × 3 × 3 × 3 = 243.\n\nJadi, hasil akhirnya adalah 243.",
    placeholder: "Contoh: 3^(2+3) = 3^5 = 243",
    helpHint: "Jika basis bilangan pangkatnya sama (yaitu 3), maka pangkatnya dapat dijumlahkan: 3^(2+3), lalu hitung hasil pemangkatannya."
  },
  {
    id: 10,
    grade: "dasar",
    topic: "Desimal & Persen",
    questionText: "Bentuk desimal dari pecahan 3/4 adalah ...",
    correctAnswer: "0.75",
    correctSolution: "1. Bagi pembilang (3) dengan penyebut (4) menggunakan pembagian bersusun:\n   3 ÷ 4 = 0,75.\n2. Cara lain adalah dengan mengubah penyebut menjadi 100 dengan mengalikan pembilang dan penyebut dengan 25:\n   (3 × 25) / (4 × 25) = 75/100 = 0,75.\n\nJadi, bentuk desimal dari 3/4 adalah 0,75.",
    placeholder: "Contoh: 3 / 4 = 0,75",
    helpHint: "Lakukan pembagian 3 dibagi 4, atau ubah penyebutnya menjadi 100 agar lebih mudah diubah ke bentuk desimal."
  },

  // KELAS 10: Eksponen, Logaritma, Persamaan Kuadrat, Fungsi
  {
    id: 101,
    grade: 10,
    topic: "Eksponen & Pangkat",
    questionText: "Nilai dari 2⁵ × 2⁻³ adalah ...",
    correctAnswer: "4",
    correctSolution: "1. Gunakan aturan eksponen perkalian: aᵐ × aⁿ = aᵐ⁺ⁿ.\n2. 2⁵ × 2⁻³ = 2⁵⁺⁽⁻³⁾ = 2⁵⁻³ = 2².\n3. Hitung nilai 2² = 4.\n\nJadi, jawabannya adalah 4.",
    placeholder: "Contoh: 2^(5 - 3) = 2^2 = 4",
    helpHint: "Jumlahkan kedua pangkatnya (5 + (-3)), lalu hitung hasil bilangan pangkat barunya."
  },
  {
    id: 102,
    grade: 10,
    topic: "Penyederhanaan Eksponen",
    questionText: "Bentuk sederhana dari (a³b²)⁴ adalah ...",
    correctAnswer: "a¹²b⁸",
    correctSolution: "1. Gunakan sifat pangkat dari perkalian berpangkat: (xᵐyⁿ)ᵖ = xᵐᵖ yⁿᵖ.\n2. Kalikan pangkat di dalam kurung dengan pangkat di luar kurung (4):\n   - Untuk a: 3 × 4 = 12 => a¹².\n   - Untuk b: 2 × 4 = 8 => b⁸.\n3. Hasil akhirnya adalah a¹²b⁸.\n\nJadi, bentuk sederhananya adalah a¹²b⁸.",
    placeholder: "Contoh: a^(3*4) * b^(2*4) = a^12 * b^8",
    helpHint: "Kalikan masing-masing pangkat variabel di dalam kurung dengan pangkat 4 yang berada di luar kurung."
  },
  {
    id: 103,
    grade: 10,
    topic: "Logaritma Dasar",
    questionText: "Nilai dari ²log 32 = ...",
    correctAnswer: "5",
    correctSolution: "1. Nyatakan angka 32 dalam bentuk pangkat dengan basis 2:\n   32 = 2⁵.\n2. Gunakan sifat logaritma ªlog(aⁿ) = n × ªlog a:\n   ²log 32 = ²log(2⁵) = 5 × ²log 2.\n3. Karena ²log 2 = 1, maka:\n   5 × 1 = 5.\n\nJadi, nilai ²log 32 adalah 5.",
    placeholder: "Contoh: 2^5 = 32 maka ²log 32 = 5",
    helpHint: "Cari tahu angka 2 harus dipangkatkan berapa agar hasilnya sama dengan 32."
  },
  {
    id: 104,
    grade: 10,
    topic: "Persamaan Logaritma",
    questionText: "Nilai x yang memenuhi ³log x = 4 adalah ...",
    correctAnswer: "81",
    correctSolution: "1. Gunakan definisi dasar logaritma: jika ªlog x = b, maka x = aᵇ.\n2. Dari ³log x = 4, kita peroleh basis a = 3, dan hasil pangkat b = 4.\n3. Maka, x = 3⁴.\n4. Hitung nilai 3⁴:\n   3 × 3 × 3 × 3 = 81.\n\nJadi, nilai x adalah 81.",
    placeholder: "Contoh: x = 3^4 = 81",
    helpHint: "Ubah bentuk logaritma menjadi bentuk pangkat: basis 3 dipangkatkan 4 sama dengan x."
  },
  {
    id: 105,
    grade: 10,
    topic: "Akar Persamaan Kuadrat",
    questionText: "Akar-akar (nilai x) dari persamaan kuadrat x² − 5x + 6 = 0 adalah ...",
    correctAnswer: "2 dan 3",
    correctSolution: "1. Faktorkan persamaan kuadrat x² - 5x + 6 = 0:\n   Cari dua angka yang hasil kalinya +6 dan hasil jumlahnya -5.\n   Angka tersebut adalah -2 dan -3.\n2. Tulis bentuk pemfaktorannya:\n   (x - 2)(x - 3) = 0.\n3. Selesaikan masing-masing faktor:\n   x - 2 = 0 => x = 2.\n   x - 3 = 0 => x = 3.\n\nJadi, akar-akarnya adalah 2 dan 3.",
    placeholder: "Contoh: (x-2)(x-3) = 0, maka x = 2 dan x = 3",
    helpHint: "Carilah dua bilangan yang jika dijumlahkan menghasilkan -5, dan jika dikalikan menghasilkan 6, lalu ubah ke bentuk (x-p)(x-q)=0."
  },

  // KELAS 11: Trigonometri, Matriks, Barisan & Deret, Limit
  {
    id: 111,
    grade: 11,
    topic: "Trigonometri Sudut Istimewa",
    questionText: "Nilai dari sin 30° + cos 60° = ...",
    correctAnswer: "1",
    correctSolution: "1. Ingat nilai perbandingan trigonometri untuk sudut istimewa:\n   - sin 30° = 1/2\n   - cos 60° = 1/2\n2. Jumlahkan kedua nilai tersebut:\n   1/2 + 1/2 = 1.\n\nJadi, nilainya adalah 1.",
    placeholder: "Contoh: 1/2 + 1/2 = 1",
    helpHint: "Masukkan nilai perbandingan sudut istimewa untuk sin 30° dan cos 60°, lalu jumlahkan."
  },
  {
    id: 112,
    grade: 11,
    topic: "Perkalian Trigonometri",
    questionText: "Nilai dari tan 45° × sin 90° = ...",
    correctAnswer: "1",
    correctSolution: "1. Ingat nilai perbandingan trigonometri sudut istimewa:\n   - tan 45° = 1\n   - sin 90° = 1\n2. Kalikan kedua nilai tersebut:\n   1 × 1 = 1.\n\nJadi, hasilnya adalah 1.",
    placeholder: "Contoh: 1 * 1 = 1",
    helpHint: "Tentukan nilai dari tan 45° dan sin 90° terlebih dahulu, kemudian kalikan keduanya."
  },
  {
    id: 113,
    grade: 11,
    topic: "Trigonometri Segitiga Siku-siku",
    questionText: "Jika sin A = 3/5 pada segitiga siku-siku dengan A adalah sudut lancip, berapakah cos A?",
    correctAnswer: "4/5",
    correctSolution: "1. Sinus adalah perbandingan Sisi Depan / Sisi Miring (de/mi).\n   - Sisi depan A = 3\n   - Sisi miring = 5\n2. Cari sisi samping (sa) menggunakan teorema Pythagoras:\n   Samping = √(Miring² - Depan²)\n   Samping = √(5² - 3²) = √(25 - 9) = √16 = 4.\n3. Cosinus adalah perbandingan Sisi Samping / Sisi Miring (sa/mi).\n   - Sisi samping = 4\n   - Sisi miring = 5\n   - cos A = 4/5.\n\nJadi, cos A adalah 4/5.",
    placeholder: "Contoh: Sisi samping = √(5^2 - 3^2) = 4, maka cos A = 4/5",
    helpHint: "Gunakan hubungan triple Pythagoras (3, 4, 5) untuk mencari sisi samping sudut A, lalu hitung perbandingan cosinus (samping/miring)."
  },
  {
    id: 114,
    grade: 11,
    topic: "Barisan Aritmatika",
    questionText: "Suku ke-10 dari barisan aritmatika: 2, 5, 8, 11, ... adalah ...",
    correctAnswer: "29",
    correctSolution: "1. Tentukan suku pertama (a) dan beda barisan (b):\n   - Suku pertama (a) = 2\n   - Beda (b) = 5 - 2 = 3 (selisih antarsuku)\n2. Gunakan rumus suku ke-n barisan aritmatika: Un = a + (n - 1)b.\n3. Untuk suku ke-10 (n = 10):\n   U₁₀ = 2 + (10 - 1) × 3\n   U₁₀ = 2 + 9 × 3\n   U₁₀ = 2 + 27 = 29.\n\nJadi, suku ke-10 adalah 29.",
    placeholder: "Contoh: a = 2, b = 3. U10 = 2 + 9*3 = 29",
    helpHint: "Identifikasi suku pertama a = 2 dan beda b = 3, lalu masukkan ke dalam rumus Un = a + (n-1)b dengan n = 10."
  },
  {
    id: 115,
    grade: 11,
    topic: "Deret Geometri",
    questionText: "Jumlah 5 suku pertama dari deret geometri: 2 + 4 + 8 + 16 + ... adalah ...",
    correctAnswer: "62",
    correctSolution: "1. Tentukan suku pertama (a) dan rasio (r):\n   - Suku pertama (a) = 2\n   - Rasio (r) = 4 / 2 = 2\n2. Karena rasio r > 1, gunakan rumus jumlah n suku pertama:\n   Sn = a(rⁿ - 1) / (r - 1)\n3. Untuk n = 5 suku pertama:\n   S₅ = 2(2⁵ - 1) / (2 - 1)\n   S₅ = 2(32 - 1) / 1\n   S₅ = 2 × 31 = 62.\n\nJadi, jumlah 5 suku pertamanya adalah 62.",
    placeholder: "Contoh: a = 2, r = 2. S5 = 2*(2^5 - 1)/(2 - 1) = 2*31 = 62",
    helpHint: "Gunakan rumus jumlah deret geometri Sn = a(r^n - 1)/(r - 1) dengan suku pertama a = 2, rasio r = 2, dan jumlah suku n = 5."
  },

  // KELAS 12: Turunan, Integral, Statistika, Peluang
  {
    id: 121,
    grade: 12,
    topic: "Turunan Fungsi Aljabar",
    questionText: "Turunan pertama dari f(x) = 3x² + 2x − 5 adalah ...",
    correctAnswer: "6x + 2",
    correctSolution: "1. Gunakan aturan turunan fungsi pangkat d/dx(axⁿ) = a · n · xⁿ⁻¹:\n   - Turunan dari 3x² adalah 3 × 2x¹ = 6x.\n   - Turunan dari 2x adalah 2 × 1 = 2.\n   - Turunan dari konstanta -5 adalah 0.\n2. Jumlahkan hasil turunan masing-masing suku:\n   f'(x) = 6x + 2.\n\nJadi, turunan pertamanya adalah 6x + 2.",
    placeholder: "Contoh: f'(x) = 3*2x + 2 = 6x + 2",
    helpHint: "Turunkan setiap suku secara mandiri menggunakan aturan pangkat n dikali x pangkat (n-1)."
  },
  {
    id: 122,
    grade: 12,
    topic: "Aturan Rantai Turunan",
    questionText: "Turunan pertama dari f(x) = (2x + 1)³ adalah ...",
    correctAnswer: "6(2x + 1)²",
    correctSolution: "1. Gunakan Aturan Rantai (Chain Rule): jika f(x) = [u(x)]ⁿ, maka f'(x) = n · [u(x)]ⁿ⁻¹ · u'(x).\n2. Misalkan fungsi bagian dalam u(x) = 2x + 1.\n   - Turunannya adalah u'(x) = 2.\n   - Pangkat n = 3.\n3. Terapkan rumus aturan rantai:\n   f'(x) = 3 · (2x + 1)³⁻¹ × u'(x)\n   f'(x) = 3 · (2x + 1)² × 2\n   f'(x) = 6(2x + 1)².\n\nJadi, turunan pertamanya adalah 6(2x + 1)².",
    placeholder: "Contoh: f'(x) = 3*(2x+1)^2 * 2 = 6(2x+1)^2",
    helpHint: "Turunkan bagian luar (pangkat 3 turun ke depan menjadi pengali pangkat 2) lalu kalikan dengan turunan fungsi di dalam kurung (turunan dari 2x+1 adalah 2)."
  },
  {
    id: 123,
    grade: 12,
    topic: "Integral Tak Tentu Aljabar",
    questionText: "Hasil dari ∫ 4x³ dx adalah ...",
    correctAnswer: "x⁴ + C",
    correctSolution: "1. Gunakan rumus integral tak tentu: ∫ axⁿ dx = (a / (n + 1)) * xⁿ⁺¹ + C.\n2. Dari ∫ 4x³ dx, kita memiliki a = 4, n = 3.\n3. Masukkan ke rumus:\n   Hasil = (4 / (3 + 1)) * x³⁺¹ + C\n   Hasil = (4 / 4) * x⁴ + C\n   Hasil = x⁴ + C.\n\nJadi, hasil integralnya adalah x⁴ + C.",
    placeholder: "Contoh: (4/4)*x^(3+1) + C = x^4 + C",
    helpHint: "Tambahkan 1 pada pangkat x (3 + 1 = 4), lalu bagi koefisien depan (4) dengan pangkat baru tersebut, dan jangan lupa tambahkan konstanta + C."
  },
  {
    id: 124,
    grade: 12,
    topic: "Integral Tentu Aljabar",
    questionText: "Hitunglah nilai dari integral tentu: ∫ (2x + 1) dx dengan batas bawah x = 0 sampai batas atas x = 2.",
    correctAnswer: "6",
    correctSolution: "1. Cari anti-turunan (integral tak tentu) dari f(x) = 2x + 1:\n   F(x) = ∫ (2x + 1) dx = x² + x.\n2. Evaluasi hasil integral pada batas atas x = 2:\n   F(2) = (2)² + 2 = 4 + 2 = 6.\n3. Evaluasi hasil integral pada batas bawah x = 0:\n   F(0) = (0)² + 0 = 0.\n4. Hitung nilai integral tentu (F(batas atas) − F(batas bawah)):\n   Hasil = F(2) − F(0) = 6 − 0 = 6.\n\nJadi, nilai integral tentu tersebut adalah 6.",
    placeholder: "Contoh: [x² + x] dari 0 ke 2 = (4+2) - 0 = 6",
    helpHint: "Integralkan fungsinya menjadi x² + x, lalu masukkan angka batas atas 2 dan kurangi dengan saat dimasukkan angka batas bawah 0."
  },
  {
    id: 125,
    grade: 12,
    topic: "Statistika - Median Data Tunggal",
    questionText: "Median (nilai tengah) dari data tunggal berikut: 5, 7, 6, 8, 9, 7, 6 adalah ...",
    correctAnswer: "7",
    correctSolution: "1. Urutkan data terlebih dahulu dari terkecil ke terbesar:\n   5, 6, 6, 7, 7, 8, 9.\n2. Hitung jumlah anggota data (n):\n   n = 7 (ganjil).\n3. Median berada pada data ke-((n + 1)/2):\n   Letak median = data ke-((7 + 1)/2) = data ke-4.\n4. Cari nilai data ke-4 pada urutan data:\n   Data ke-1 = 5\n   Data ke-2 = 6\n   Data ke-3 = 6\n   Data ke-4 = 7 (Median)\n\nJadi, median dari data tersebut adalah 7.",
    placeholder: "Contoh: Urutan data: 5, 6, 6, 7, 7, 8, 9. Suku tengah ke-4 adalah 7",
    helpHint: "Urutkan seluruh data dari yang terkecil sampai terbesar terlebih dahulu, kemudian ambil data yang berada persis di tengah-tengah."
  }
];
