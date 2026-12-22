<script setup>
import { ref } from 'vue';
import { Head, router, useForm } from '@inertiajs/vue3';
import Sidebar from '@/Components/Sidebar.vue';

const props = defineProps({
    books: Array,
    loans: Array,
    categories: Array,
    students: Array,
    filters: Object,
    stats: Object,
    finePerDay: Number,
    flashStatus: String,
});

const activeTab = ref('books'); // books | loans | rfid
const showBookModal = ref(false);
const showBorrowModal = ref(false);
const editingBook = ref(null);
const readerBook = ref(null);

const filterState = ref({
    search: props.filters?.search || '',
    category: props.filters?.category || '',
    loan_status: props.filters?.loan_status || '',
});

const bookForm = useForm({
    code: '',
    isbn: '',
    title: '',
    author: '',
    publisher: '',
    publish_year: '',
    category: 'Umum',
    shelf_location: '',
    total_copies: 1,
    ebook: null,
    description: '',
});

const borrowForm = useForm({
    student_profile_id: '',
    library_book_id: '',
    due_date: new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 10),
    notes: '',
});

// RFID Desk state
const rfidInput = ref('');
const rfidBookCode = ref('');
const rfidLoading = ref(false);
const rfidError = ref('');
const rfidSuccess = ref('');
const rfidStudent = ref(null);
const rfidActiveLoans = ref([]);

const csrfToken = () => document.querySelector('meta[name="csrf-token"]')?.getAttribute('content') || '';

const applyFilters = () => {
    router.get(route('library.index'), filterState.value, {
        preserveState: true,
        preserveScroll: true,
        replace: true,
    });
};

const formatRupiah = (val) =>
    new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(Number(val || 0));

const openCreateBook = () => {
    editingBook.value = null;
    bookForm.reset();
    bookForm.clearErrors();
    bookForm.category = 'Umum';
    bookForm.total_copies = 1;
    showBookModal.value = true;
};

const openEditBook = (book) => {
    editingBook.value = book;
    bookForm.clearErrors();
    bookForm.code = book.code;
    bookForm.isbn = book.isbn || '';
    bookForm.title = book.title;
    bookForm.author = book.author || '';
    bookForm.publisher = book.publisher || '';
    bookForm.publish_year = book.publish_year || '';
    bookForm.category = book.category;
    bookForm.shelf_location = book.shelf_location || '';
    bookForm.total_copies = book.total_copies;
    bookForm.ebook = null;
    bookForm.description = book.description || '';
    showBookModal.value = true;
};

const submitBook = () => {
    if (editingBook.value) {
        bookForm
            .transform((d) => ({ ...d, _method: 'put' }))
            .post(route('library.books.update', editingBook.value.hashid), {
                forceFormData: true,
                onSuccess: () => {
                    showBookModal.value = false;
                    bookForm.reset();
                },
            });
    } else {
        bookForm
            .transform((d) => d)
            .post(route('library.books.store'), {
                forceFormData: true,
                onSuccess: () => {
                    showBookModal.value = false;
                    bookForm.reset();
                },
            });
    }
};

const deleteBook = (book) => {
    if (!confirm(`Hapus buku "${book.title}" dari katalog?`)) return;
    router.delete(route('library.books.destroy', book.hashid), { preserveScroll: true });
};

const openBorrowModal = (book = null) => {
    borrowForm.reset();
    borrowForm.clearErrors();
    borrowForm.due_date = new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 10);
    if (book) borrowForm.library_book_id = book.id;
    showBorrowModal.value = true;
};

const submitBorrow = () => {
    borrowForm.post(route('library.loans.borrow'), {
        preserveScroll: true,
        onSuccess: () => {
            showBorrowModal.value = false;
            borrowForm.reset();
        },
    });
};

const returnLoan = (loan) => {
    if (!confirm(`Konfirmasi pengembalian buku "${loan.book_title}" oleh ${loan.student_name}?`)) return;
    router.post(route('library.loans.return', loan.hashid), {}, { preserveScroll: true });
};

const lookupRfid = async () => {
    if (!rfidInput.value.trim()) return;
    rfidLoading.value = true;
    rfidError.value = '';
    rfidSuccess.value = '';
    try {
        const res = await fetch(route('library.rfid.lookup'), {
            method: 'POST',
            credentials: 'same-origin',
            headers: {
                Accept: 'application/json',
                'Content-Type': 'application/json',
                'X-CSRF-TOKEN': csrfToken(),
                'X-Requested-With': 'XMLHttpRequest',
            },
            body: JSON.stringify({ rfid_uid: rfidInput.value.trim() }),
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) throw new Error(data?.message || 'Siswa tidak ditemukan.');
        rfidStudent.value = data.student;
        rfidActiveLoans.value = data.active_loans || [];
    } catch (err) {
        rfidStudent.value = null;
        rfidActiveLoans.value = [];
        rfidError.value = err?.message || 'Gagal mencari kartu RFID.';
    } finally {
        rfidLoading.value = false;
    }
};

const borrowByRfid = async () => {
    if (!rfidStudent.value || !rfidBookCode.value.trim()) return;
    rfidLoading.value = true;
    rfidError.value = '';
    rfidSuccess.value = '';
    try {
        const res = await fetch(route('library.loans.borrow'), {
            method: 'POST',
            credentials: 'same-origin',
            headers: {
                Accept: 'application/json',
                'Content-Type': 'application/json',
                'X-CSRF-TOKEN': csrfToken(),
                'X-Requested-With': 'XMLHttpRequest',
            },
            body: JSON.stringify({
                rfid_uid: rfidStudent.value.rfid_uid || rfidStudent.value.nisn,
                book_code: rfidBookCode.value.trim(),
            }),
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) {
            const firstErr = Object.values(data?.errors || {})?.[0]?.[0];
            throw new Error(firstErr || data?.message || 'Gagal mencatat peminjaman.');
        }
        rfidSuccess.value = data.message || 'Peminjaman berhasil.';
        rfidBookCode.value = '';
        await lookupRfid();
        router.reload({ only: ['books', 'loans', 'stats'] });
    } catch (err) {
        rfidError.value = err?.message || 'Gagal meminjam buku.';
    } finally {
        rfidLoading.value = false;
    }
};

const returnByRfid = async (loan) => {
    rfidLoading.value = true;
    rfidError.value = '';
    rfidSuccess.value = '';
    try {
        const res = await fetch(route('library.loans.return', loan.hashid), {
            method: 'POST',
            credentials: 'same-origin',
            headers: {
                Accept: 'application/json',
                'Content-Type': 'application/json',
                'X-CSRF-TOKEN': csrfToken(),
                'X-Requested-With': 'XMLHttpRequest',
            },
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) throw new Error(data?.message || 'Gagal mengembalikan buku.');
        rfidSuccess.value = data.message || 'Buku berhasil dikembalikan.';
        await lookupRfid();
        router.reload({ only: ['books', 'loans', 'stats'] });
    } catch (err) {
        rfidError.value = err?.message || 'Gagal mengembalikan buku.';
    } finally {
        rfidLoading.value = false;
    }
};
</script>

<template>
    <Head title="Perpustakaan Digital & Sirkulasi RFID" />

    <div class="min-h-screen bg-slate-50 font-sans text-slate-800 flex">
        <Sidebar sectionTitle="Operasional Sekolah" />

        <div class="flex-1 lg:pl-64 flex flex-col min-w-0 pt-14 lg:pt-0">
            <header class="h-auto min-h-16 py-3 border-b border-slate-200 bg-white sticky top-14 lg:top-0 z-20 px-4 sm:px-6 flex flex-wrap items-center justify-between gap-4 shadow-sm">
                <div class="flex items-center gap-3 min-w-0">
                    <div class="w-10 h-10 rounded-xl bg-indigo-50 border border-indigo-200 text-indigo-700 flex items-center justify-center shrink-0">
                        <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                        </svg>
                    </div>
                    <div class="min-w-0">
                        <h1 class="text-base sm:text-lg font-bold text-slate-900 truncate">Perpustakaan Digital</h1>
                        <p class="text-xs text-slate-500 truncate">
                            Katalog buku fisik, sirkulasi pinjam/kembali RFID, dan pembaca e-book PDF
                        </p>
                    </div>
                </div>

                <div class="flex flex-wrap items-center gap-2">
                    <a :href="route('library.export-csv')" class="px-3 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-bold">
                        Export CSV
                    </a>
                    <button type="button" @click="openBorrowModal()" class="px-3 py-2 rounded-xl border border-indigo-200 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-xs font-bold">
                        Pinjam Buku
                    </button>
                    <button type="button" @click="openCreateBook" class="px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold">
                        + Tambah Buku / E-Book
                    </button>
                </div>
            </header>

            <main class="flex-1 p-4 sm:p-6 space-y-6 max-w-7xl w-full mx-auto">
                <div v-if="flashStatus" class="rounded-2xl border border-emerald-200 bg-emerald-50 text-emerald-800 px-4 py-3 text-xs font-bold">
                    {{ flashStatus }}
                </div>

                <!-- 5 KPI Cards -->
                <div class="grid grid-cols-2 lg:grid-cols-5 gap-4">
                    <div class="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm">
                        <span class="text-[11px] font-bold uppercase tracking-wider text-slate-400">Judul Buku</span>
                        <div class="text-2xl font-black text-slate-900 mt-1">{{ stats.total_titles }}</div>
                    </div>
                    <div class="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm">
                        <span class="text-[11px] font-bold uppercase tracking-wider text-emerald-600">Stok Tersedia</span>
                        <div class="text-2xl font-black text-emerald-700 mt-1">{{ stats.available_copies }}</div>
                    </div>
                    <div class="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm">
                        <span class="text-[11px] font-bold uppercase tracking-wider text-sky-600">Sedang Dipinjam</span>
                        <div class="text-2xl font-black text-sky-700 mt-1">{{ stats.active_loans }}</div>
                    </div>
                    <div class="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm">
                        <span class="text-[11px] font-bold uppercase tracking-wider text-rose-600">Terlambat</span>
                        <div class="text-2xl font-black text-rose-700 mt-1">{{ stats.overdue_loans }}</div>
                    </div>
                    <div class="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm col-span-2 lg:col-span-1">
                        <span class="text-[11px] font-bold uppercase tracking-wider text-indigo-600">E-Book PDF</span>
                        <div class="text-2xl font-black text-indigo-700 mt-1">{{ stats.total_ebooks }}</div>
                    </div>
                </div>

                <!-- Tabs & Filters -->
                <div class="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm flex flex-wrap items-center justify-between gap-3">
                    <div class="inline-flex rounded-xl bg-slate-100 p-1 text-xs font-bold">
                        <button type="button" @click="activeTab = 'books'" :class="['px-3.5 py-1.5 rounded-lg transition', activeTab === 'books' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600']">
                            Katalog Buku ({{ books.length }})
                        </button>
                        <button type="button" @click="activeTab = 'loans'" :class="['px-3.5 py-1.5 rounded-lg transition', activeTab === 'loans' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600']">
                            Sirkulasi ({{ loans.length }})
                        </button>
                        <button type="button" @click="activeTab = 'rfid'" :class="['px-3.5 py-1.5 rounded-lg transition', activeTab === 'rfid' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600']">
                            Scan RFID Cepat
                        </button>
                    </div>

                    <form v-if="activeTab !== 'rfid'" @submit.prevent="applyFilters" class="flex flex-wrap items-center gap-2 text-xs">
                        <select v-if="activeTab === 'books'" v-model="filterState.category" @change="applyFilters" class="rounded-xl border-slate-200 bg-slate-50 text-xs">
                            <option value="">Semua Kategori</option>
                            <option v-for="c in categories" :key="c" :value="c">{{ c }}</option>
                        </select>
                        <select v-if="activeTab === 'loans'" v-model="filterState.loan_status" @change="applyFilters" class="rounded-xl border-slate-200 bg-slate-50 text-xs">
                            <option value="">Semua Status</option>
                            <option value="borrowed">Sedang Dipinjam</option>
                            <option value="returned">Dikembalikan</option>
                        </select>
                        <input v-model="filterState.search" type="text" placeholder="Cari judul, kode, penulis..." class="rounded-xl border-slate-200 bg-slate-50 text-xs w-52" />
                        <button type="submit" class="px-3 py-2 rounded-xl bg-slate-900 text-white font-bold">Cari</button>
                    </form>
                </div>

                <!-- Tab 1: Books Catalog -->
                <div v-if="activeTab === 'books'" class="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
                    <div class="overflow-x-auto">
                        <table class="w-full text-left border-collapse">
                            <thead class="bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500 border-b border-slate-200">
                                <tr>
                                    <th class="py-3 px-4">Kode &amp; Judul</th>
                                    <th class="py-3 px-4">Penulis / Penerbit</th>
                                    <th class="py-3 px-4">Kategori &amp; Rak</th>
                                    <th class="py-3 px-4 text-center">Stok Fisik</th>
                                    <th class="py-3 px-4 text-center">E-Book</th>
                                    <th class="py-3 px-4 text-right">Aksi</th>
                                </tr>
                            </thead>
                            <tbody class="divide-y divide-slate-100 text-xs">
                                <tr v-for="b in books" :key="b.id" class="hover:bg-slate-50/70">
                                    <td class="py-3 px-4">
                                        <div class="font-bold text-slate-900">{{ b.title }}</div>
                                        <div class="font-mono text-[11px] text-slate-500">{{ b.code }}<span v-if="b.isbn"> &bull; ISBN {{ b.isbn }}</span></div>
                                    </td>
                                    <td class="py-3 px-4 text-slate-600">
                                        <div>{{ b.author || '-' }}</div>
                                        <div class="text-[11px] text-slate-400">{{ b.publisher || '' }} {{ b.publish_year || '' }}</div>
                                    </td>
                                    <td class="py-3 px-4">
                                        <span class="px-2 py-0.5 rounded bg-slate-100 text-slate-700 font-semibold text-[11px]">{{ b.category }}</span>
                                        <div v-if="b.shelf_location" class="text-[11px] text-slate-500 mt-0.5">{{ b.shelf_location }}</div>
                                    </td>
                                    <td class="py-3 px-4 text-center">
                                        <span :class="['font-black', b.available_copies > 0 ? 'text-emerald-700' : 'text-rose-600']">
                                            {{ b.available_copies }} / {{ b.total_copies }}
                                        </span>
                                    </td>
                                    <td class="py-3 px-4 text-center">
                                        <button
                                            v-if="b.has_ebook"
                                            type="button"
                                            @click="readerBook = b"
                                            class="px-2.5 py-1 rounded-lg bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 font-bold"
                                        >
                                            Baca PDF
                                        </button>
                                        <span v-else class="text-slate-300">-</span>
                                    </td>
                                    <td class="py-3 px-4 text-right whitespace-nowrap">
                                        <div class="inline-flex gap-1.5">
                                            <button v-if="b.available_copies > 0" type="button" @click="openBorrowModal(b)" class="px-2 py-1 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-700 font-bold">Pinjam</button>
                                            <button type="button" @click="openEditBook(b)" class="px-2 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold">Edit</button>
                                            <button type="button" @click="deleteBook(b)" class="px-2 py-1 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 font-semibold">Hapus</button>
                                        </div>
                                    </td>
                                </tr>
                                <tr v-if="!books.length">
                                    <td colspan="6" class="py-10 text-center text-slate-400">Belum ada buku di katalog perpustakaan.</td>
                                </tr>
                            </tbody>
                        </table>
                    </div>
                </div>

                <!-- Tab 2: Loans Table -->
                <div v-else-if="activeTab === 'loans'" class="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
                    <div class="overflow-x-auto">
                        <table class="w-full text-left border-collapse">
                            <thead class="bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500 border-b border-slate-200">
                                <tr>
                                    <th class="py-3 px-4">No Pinjam</th>
                                    <th class="py-3 px-4">Peminjam</th>
                                    <th class="py-3 px-4">Buku</th>
                                    <th class="py-3 px-4 text-center">Jatuh Tempo</th>
                                    <th class="py-3 px-4 text-center">Metode</th>
                                    <th class="py-3 px-4 text-right">Denda</th>
                                    <th class="py-3 px-4 text-right">Aksi</th>
                                </tr>
                            </thead>
                            <tbody class="divide-y divide-slate-100 text-xs">
                                <tr v-for="l in loans" :key="l.id" class="hover:bg-slate-50/70">
                                    <td class="py-3 px-4 font-mono font-bold text-slate-800">{{ l.loan_number }}</td>
                                    <td class="py-3 px-4">
                                        <div class="font-bold text-slate-900">{{ l.student_name }}</div>
                                        <div class="text-[11px] text-slate-500">{{ l.student_nisn }} &bull; {{ l.classroom_name }}</div>
                                    </td>
                                    <td class="py-3 px-4">
                                        <div class="font-semibold text-slate-800">{{ l.book_title }}</div>
                                        <div class="font-mono text-[11px] text-slate-400">{{ l.book_code }}</div>
                                    </td>
                                    <td class="py-3 px-4 text-center">
                                        <span :class="['font-bold', l.is_overdue ? 'text-rose-600' : 'text-slate-700']">{{ l.due_date }}</span>
                                        <div v-if="l.is_overdue" class="text-[10px] font-bold text-rose-500">TERLAMBAT</div>
                                    </td>
                                    <td class="py-3 px-4 text-center uppercase text-[10px] font-bold">
                                        <span class="px-2 py-0.5 rounded bg-slate-100 text-slate-700">{{ l.borrow_method }}</span>
                                    </td>
                                    <td class="py-3 px-4 text-right font-mono font-bold text-slate-700">
                                        {{ l.estimated_fine > 0 ? formatRupiah(l.estimated_fine) : '-' }}
                                    </td>
                                    <td class="py-3 px-4 text-right">
                                        <button
                                            v-if="l.status === 'borrowed'"
                                            type="button"
                                            @click="returnLoan(l)"
                                            class="px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold"
                                        >
                                            Kembalikan
                                        </button>
                                        <span v-else class="text-[11px] text-emerald-700 font-semibold">Selesai ({{ l.returned_at }})</span>
                                    </td>
                                </tr>
                                <tr v-if="!loans.length">
                                    <td colspan="7" class="py-10 text-center text-slate-400">Belum ada riwayat sirkulasi peminjaman buku.</td>
                                </tr>
                            </tbody>
                        </table>
                    </div>
                </div>

                <!-- Tab 3: RFID Desk -->
                <div v-else class="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-5">
                    <div>
                        <h2 class="text-sm font-bold text-slate-900">Meja Sirkulasi Cepat RFID / NISN</h2>
                        <p class="text-xs text-slate-500">Tap kartu RFID siswa pada reader USB (atau ketik NISN), lalu scan kode katalog buku untuk pinjam atau klik Kembalikan.</p>
                    </div>

                    <form @submit.prevent="lookupRfid" class="flex flex-wrap gap-2">
                        <input
                            v-model="rfidInput"
                            type="text"
                            placeholder="Tap kartu RFID atau ketik NISN..."
                            class="flex-1 min-w-[240px] rounded-xl border-slate-300 text-sm font-mono"
                            autofocus
                        />
                        <button type="submit" :disabled="rfidLoading" class="px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold">
                            {{ rfidLoading ? 'Mencari...' : 'Cek Kartu Siswa' }}
                        </button>
                    </form>

                    <div v-if="rfidError" class="rounded-xl bg-rose-50 border border-rose-200 p-3 text-xs font-bold text-rose-700">{{ rfidError }}</div>
                    <div v-if="rfidSuccess" class="rounded-xl bg-emerald-50 border border-emerald-200 p-3 text-xs font-bold text-emerald-700">{{ rfidSuccess }}</div>

                    <div v-if="rfidStudent" class="grid grid-cols-1 lg:grid-cols-2 gap-6 pt-2">
                        <div class="rounded-2xl border border-slate-200 bg-slate-50 p-4 space-y-3">
                            <div>
                                <div class="text-xs font-bold uppercase text-slate-400">Siswa Terdeteksi</div>
                                <div class="text-base font-black text-slate-900 mt-0.5">{{ rfidStudent.name }}</div>
                                <div class="text-xs text-slate-600">NISN: {{ rfidStudent.nisn }} &bull; {{ rfidStudent.classroom_name }}</div>
                            </div>
                            <form @submit.prevent="borrowByRfid" class="flex gap-2 pt-2 border-t border-slate-200">
                                <input v-model="rfidBookCode" type="text" placeholder="Scan / ketik kode buku (mis: BK-001)" class="flex-1 rounded-xl border-slate-300 text-xs font-mono" />
                                <button type="submit" :disabled="rfidLoading" class="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold">
                                    Pinjam
                                </button>
                            </form>
                        </div>

                        <div class="rounded-2xl border border-slate-200 p-4 space-y-2">
                            <div class="text-xs font-bold uppercase text-slate-500">Pinjaman Aktif ({{ rfidActiveLoans.length }})</div>
                            <div v-for="l in rfidActiveLoans" :key="l.id" class="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs">
                                <div>
                                    <div class="font-bold text-slate-900">{{ l.book_title }}</div>
                                    <div class="text-[11px] text-slate-500">{{ l.book_code }} &bull; Tempo: {{ l.due_date }}</div>
                                </div>
                                <button type="button" @click="returnByRfid(l)" class="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold">
                                    Kembalikan
                                </button>
                            </div>
                            <div v-if="!rfidActiveLoans.length" class="text-xs text-slate-400 py-4 text-center">Tidak ada buku yang sedang dipinjam.</div>
                        </div>
                    </div>
                </div>
            </main>
        </div>

        <!-- Modal Tambah / Edit Buku -->
        <div v-if="showBookModal" class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm" @click.self="showBookModal = false">
            <div class="bg-white border border-slate-200 rounded-2xl shadow-xl max-w-lg w-full max-h-[90vh] overflow-y-auto p-5 space-y-4">
                <div class="flex items-center justify-between border-b border-slate-100 pb-3">
                    <h3 class="text-sm font-bold text-slate-900">{{ editingBook ? 'Edit Buku / E-Book' : 'Tambah Buku Baru' }}</h3>
                    <button type="button" @click="showBookModal = false" class="text-slate-400 hover:text-slate-600 text-lg">&times;</button>
                </div>
                <form @submit.prevent="submitBook" class="space-y-3 text-xs">
                    <div class="grid grid-cols-2 gap-3">
                        <div>
                            <label class="block font-semibold text-slate-700 mb-1">Kode Katalog / Barcode</label>
                            <input v-model="bookForm.code" type="text" placeholder="Otomatis jika kosong" class="w-full rounded-xl border-slate-200 text-xs" />
                        </div>
                        <div>
                            <label class="block font-semibold text-slate-700 mb-1">ISBN</label>
                            <input v-model="bookForm.isbn" type="text" class="w-full rounded-xl border-slate-200 text-xs" />
                        </div>
                    </div>
                    <div>
                        <label class="block font-semibold text-slate-700 mb-1">Judul Buku</label>
                        <input v-model="bookForm.title" type="text" required class="w-full rounded-xl border-slate-200 text-xs" />
                    </div>
                    <div class="grid grid-cols-2 gap-3">
                        <div>
                            <label class="block font-semibold text-slate-700 mb-1">Penulis</label>
                            <input v-model="bookForm.author" type="text" class="w-full rounded-xl border-slate-200 text-xs" />
                        </div>
                        <div>
                            <label class="block font-semibold text-slate-700 mb-1">Penerbit</label>
                            <input v-model="bookForm.publisher" type="text" class="w-full rounded-xl border-slate-200 text-xs" />
                        </div>
                    </div>
                    <div class="grid grid-cols-3 gap-3">
                        <div>
                            <label class="block font-semibold text-slate-700 mb-1">Kategori</label>
                            <input v-model="bookForm.category" type="text" required class="w-full rounded-xl border-slate-200 text-xs" />
                        </div>
                        <div>
                            <label class="block font-semibold text-slate-700 mb-1">Rak</label>
                            <input v-model="bookForm.shelf_location" type="text" placeholder="Rak A-1" class="w-full rounded-xl border-slate-200 text-xs" />
                        </div>
                        <div>
                            <label class="block font-semibold text-slate-700 mb-1">Total Stok</label>
                            <input v-model.number="bookForm.total_copies" type="number" min="0" required class="w-full rounded-xl border-slate-200 text-xs" />
                        </div>
                    </div>
                    <div>
                        <label class="block font-semibold text-slate-700 mb-1">Upload E-Book PDF <span class="font-normal text-slate-400">(Opsional, maks 20 MB)</span></label>
                        <input type="file" accept=".pdf" @input="bookForm.ebook = $event.target.files[0] || null" class="w-full text-xs text-slate-600" />
                    </div>
                    <div v-if="Object.keys(bookForm.errors).length" class="text-rose-600 text-[11px]">
                        <div v-for="(m, k) in bookForm.errors" :key="k">{{ m }}</div>
                    </div>
                    <div class="flex justify-end gap-2 pt-2 border-t border-slate-100">
                        <button type="button" @click="showBookModal = false" class="px-4 py-2 rounded-xl border border-slate-200 text-slate-600 font-semibold">Batal</button>
                        <button type="submit" :disabled="bookForm.processing" class="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold">Simpan</button>
                    </div>
                </form>
            </div>
        </div>

        <!-- Modal Pinjam Buku Manual -->
        <div v-if="showBorrowModal" class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm" @click.self="showBorrowModal = false">
            <div class="bg-white border border-slate-200 rounded-2xl shadow-xl max-w-md w-full p-5 space-y-4">
                <div class="flex items-center justify-between border-b border-slate-100 pb-3">
                    <h3 class="text-sm font-bold text-slate-900">Catat Peminjaman Buku</h3>
                    <button type="button" @click="showBorrowModal = false" class="text-slate-400 hover:text-slate-600 text-lg">&times;</button>
                </div>
                <form @submit.prevent="submitBorrow" class="space-y-3 text-xs">
                    <div>
                        <label class="block font-semibold text-slate-700 mb-1">Siswa Peminjam</label>
                        <select v-model="borrowForm.student_profile_id" required class="w-full rounded-xl border-slate-200 text-xs">
                            <option value="">-- Pilih Siswa --</option>
                            <option v-for="s in students" :key="s.id" :value="s.id">{{ s.name }} ({{ s.classroom_name }})</option>
                        </select>
                    </div>
                    <div>
                        <label class="block font-semibold text-slate-700 mb-1">Buku</label>
                        <select v-model="borrowForm.library_book_id" required class="w-full rounded-xl border-slate-200 text-xs">
                            <option value="">-- Pilih Buku --</option>
                            <option v-for="b in books.filter(x => x.available_copies > 0)" :key="b.id" :value="b.id">
                                {{ b.code }} · {{ b.title }} (sisa {{ b.available_copies }})
                            </option>
                        </select>
                    </div>
                    <div>
                        <label class="block font-semibold text-slate-700 mb-1">Jatuh Tempo Kembali</label>
                        <input v-model="borrowForm.due_date" type="date" required class="w-full rounded-xl border-slate-200 text-xs" />
                    </div>
                    <p class="text-[11px] text-slate-500">Denda keterlambatan: {{ formatRupiah(finePerDay) }} / hari.</p>
                    <div class="flex justify-end gap-2 pt-2">
                        <button type="button" @click="showBorrowModal = false" class="px-4 py-2 rounded-xl border border-slate-200 text-slate-600 font-semibold">Batal</button>
                        <button type="submit" :disabled="borrowForm.processing" class="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold">Pinjamkan</button>
                    </div>
                </form>
            </div>
        </div>

        <!-- Modal Pembaca E-Book PDF Built-in -->
        <div v-if="readerBook" class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/75 backdrop-blur-sm" @click.self="readerBook = null">
            <div class="bg-white rounded-2xl shadow-2xl w-full max-w-5xl h-[88vh] flex flex-col overflow-hidden">
                <div class="px-5 py-3 border-b border-slate-200 flex items-center justify-between">
                    <div class="min-w-0">
                        <h3 class="text-sm font-bold text-slate-900 truncate">{{ readerBook.title }}</h3>
                        <p class="text-[11px] text-slate-500">{{ readerBook.author || 'E-Book PDF' }}</p>
                    </div>
                    <div class="flex items-center gap-2">
                        <a :href="readerBook.ebook_url" target="_blank" class="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold">Buka Tab Baru</a>
                        <button type="button" @click="readerBook = null" class="px-3 py-1.5 rounded-lg bg-slate-900 text-white text-xs font-bold">Tutup</button>
                    </div>
                </div>
                <iframe :src="readerBook.ebook_url" class="flex-1 w-full bg-slate-100" title="Pembaca E-Book PDF"></iframe>
            </div>
        </div>
    </div>
</template>
