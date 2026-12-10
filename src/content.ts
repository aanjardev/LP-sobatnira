export const repository = 'https://github.com/ayiinee/SobatNira';
export const sourceCommit = 'fa5f8163ca2e81018fc41a15068c28ff261679bc';

// Fixture acceptance repo: truck.png + production.png; nilai laporan dari acceptance E2E.
// Satu kloter dan satu batch yang sama dipakai di seluruh preview.
export const example = {
  lot: 'DEMO-A', batch: 'BATCH-A01', supplier: 'PEMASOK DEMO', caneType: 'BL',
  receivedAt: '16 November 2026', caneKg: 1250, juiceLiters: 90, usedLiters: 40,
  sugarKg: 25, grade: 'A', value: 500000, cost: 125000, margin: 375000,
};

export const number = (value: number) => new Intl.NumberFormat('id-ID').format(value);
export const rupiah = (value: number) => `Rp${number(value)}`;

export const productTabs = [
  { id: 'nota', label: 'Nota & Validasi',
    title: 'Foto nota jadi draf.',
    description: 'Admin atau owner memeriksa hasil OCR sebelum data disahkan.',
    points: ['Klarifikasi informasi yang belum lengkap', 'Riwayat revisi dan pengesahan'] },
  { id: 'kloter', label: 'Kloter & Batch',
    title: 'Telusuri asal hasil gula.',
    description: 'Hubungkan tebu masuk, nira, dan batch pemasakan.',
    points: ['Asal nira tetap tercatat saat dicampur', 'Rujukan batch dan nota sumber'] },
  { id: 'laporan', label: 'Laporan Produksi',
    title: 'Pantau margin produksi.',
    description: 'Lihat hasil, grade, nilai, dan biaya dari data yang disahkan.',
    points: ['Ringkasan hasil dan distribusi grade', 'Laporan PDF dan XLSX'] },
  { id: 'insight', label: 'Insight Owner',
    title: 'Baca pola produksi.',
    description: 'Telusuri temuan ke sumbernya, lalu eksplorasi simulasi dan target.',
    points: ['Rujukan kloter dan batch', 'Simulasi mengikuti ketersediaan data'] },
] as const;

export const faqs = [
  ['SobatNira cocok untuk siapa?', 'Pabrik gula merah tebu. Operator mengirim catatan, admin meninjau, dan owner memantau produksi sesuai hak akses.'],
  ['Apa peran WhatsApp?', 'Untuk mengirim foto nota dan mengklarifikasi informasi. Peninjauan dilakukan lewat aplikasi. Preview ini tidak tersambung ke WhatsApp.'],
  ['Apakah AI langsung mengesahkan nota?', 'Tidak. Hasil OCR berupa draf. Peninjau yang berwenang memeriksa dan mengesahkannya; backend memvalidasi aturan bisnis.'],
  ['Apa bedanya kloter dan batch?', 'Kloter mengelompokkan tebu masuk. Batch menandai proses pemasakan dan hasilnya. Satu kloter bisa terkait beberapa batch.'],
  ['Apakah margin produksi sama dengan laba bersih?', 'Tidak. Margin produksi hanya menghitung nilai dan biaya dalam cakupan produksi. Margin kloter yang masih terbuka dapat bersifat sementara.'],
  ['Bagaimana cara mencoba SobatNira?', 'Demo dan aplikasi SobatNira segera hadir. Sementara itu, jelajahi preview fitur di halaman ini tanpa akun.'],
] as const;
