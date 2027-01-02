<script setup>
import { ref, computed } from 'vue';
import { Head, useForm, router } from '@inertiajs/vue3';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout.vue';

const props = defineProps({
    website: Object,
    domains: {
        type: Array,
        default: () => [],
    },
    vpsIp: {
        type: String,
        default: '38.47.176.199',
    },
    posts: {
        type: Array,
        default: () => [],
    },
    galleryItems: {
        type: Array,
        default: () => [],
    },
    stats: Object,
});

const activeTab = ref('posts'); // 'posts' | 'gallery' | 'profile'

const galleryForm = useForm({
    title: '',
    category: 'fasilitas',
    image: null,
});

const submitGallery = () => {
    galleryForm.post(route('academic.website.gallery.store'), {
        forceFormData: true,
        preserveScroll: true,
        onSuccess: () => {
            galleryForm.reset('title', 'image');
        },
    });
};

const deleteGalleryItem = (item) => {
    if (confirm(`Hapus foto "${item.title}" dari galeri?`)) {
        router.delete(route('academic.website.gallery.destroy', item.id), {
            preserveScroll: true,
        });
    }
};
const postSearch = ref('');
const postTypeFilter = ref('');
const visibilityFilter = ref('');

const showPostModal = ref(false);
const isEditingPost = ref(false);
const editingPostId = ref(null);

const profileForm = useForm({
    school_name: props.website?.school_name || '',
    npsn: props.website?.npsn || '',
    accreditation: props.website?.accreditation || 'Terakreditasi A',
    tagline: props.website?.tagline || '',
    hero_title: props.website?.hero_title || '',
    hero_subtitle: props.website?.hero_subtitle || '',
    principal_name: props.website?.principal_name || '',
    principal_title: props.website?.principal_title || 'Kepala Sekolah',
    principal_greeting: props.website?.principal_greeting || '',
    vision: props.website?.vision || '',
    mission: props.website?.mission || '',
    address: props.website?.address || '',
    phone: props.website?.phone || '',
    whatsapp: props.website?.whatsapp || '',
    email: props.website?.email || '',
    instagram_url: props.website?.instagram_url || '',
    youtube_url: props.website?.youtube_url || '',
    maps_embed_url: props.website?.maps_embed_url || '',
    primary_color: props.website?.primary_color || '#0066ff',
    is_published: props.website?.is_published ?? true,
    logo: null,
    hero_image: null,
    principal_photo: null,
});

const postForm = useForm({
    title: '',
    post_type: 'berita',
    category: 'kegiatan',
    visibility: 'public',
    target_audience: 'semua',
    excerpt: '',
    content: '',
    event_date: '',
    is_pinned: false,
    is_published: true,
    cover_image: null,
});

const filteredPosts = computed(() => {
    return (props.posts || []).filter((p) => {
        if (postTypeFilter.value && p.post_type !== postTypeFilter.value) return false;
        if (visibilityFilter.value && p.visibility !== visibilityFilter.value) return false;
        if (postSearch.value) {
            const q = postSearch.value.toLowerCase();
            if (!p.title.toLowerCase().includes(q) && !(p.excerpt || '').toLowerCase().includes(q)) {
                return false;
            }
        }
        return true;
    });
});

const submitProfile = () => {
    profileForm.post(route('academic.website.profile.update'), {
        preserveScroll: true,
        forceFormData: true,
        onSuccess: () => {
            profileForm.logo = null;
            profileForm.hero_image = null;
            profileForm.principal_photo = null;
        },
    });
};

const openCreatePost = (defaultType = 'berita') => {
    isEditingPost.value = false;
    editingPostId.value = null;
    postForm.reset();
    postForm.clearErrors();
    postForm.post_type = defaultType;
    postForm.category = defaultType === 'pengumuman' ? 'akademik' : 'kegiatan';
    postForm.visibility = 'public';
    postForm.target_audience = 'semua';
    postForm.is_published = true;
    showPostModal.value = true;
};

const openEditPost = (post) => {
    isEditingPost.value = true;
    editingPostId.value = post.id;
    postForm.clearErrors();
    postForm.title = post.title;
    postForm.post_type = post.post_type || 'pengumuman';
    postForm.category = post.category || 'akademik';
    postForm.visibility = post.visibility || 'internal';
    postForm.target_audience = post.target_audience || 'semua';
    postForm.excerpt = post.excerpt || '';
    postForm.content = post.content || '';
    postForm.event_date = post.event_date || '';
    postForm.is_pinned = !!post.is_pinned;
    postForm.is_published = !!post.is_published;
    postForm.cover_image = null;
    showPostModal.value = true;
};

const submitPost = () => {
    const targetRoute = isEditingPost.value
        ? route('academic.website.posts.update', editingPostId.value)
        : route('academic.website.posts.store');

    postForm.post(targetRoute, {
        preserveScroll: true,
        forceFormData: true,
        onSuccess: () => {
            showPostModal.value = false;
        },
    });
};

const deletePost = (post) => {
    if (confirm(`Yakin ingin menghapus publikasi "${post.title}"?`)) {
        router.delete(route('academic.website.posts.destroy', post.id), {
            preserveScroll: true,
        });
    }
};

const getPostTypeBadge = (type) => {
    switch (type) {
        case 'berita':
            return { label: 'Berita', class: 'bg-blue-50 text-blue-700 border-blue-200' };
        case 'kegiatan':
            return { label: 'Kegiatan', class: 'bg-emerald-50 text-emerald-700 border-emerald-200' };
        case 'prestasi':
            return { label: 'Prestasi', class: 'bg-amber-50 text-amber-700 border-amber-200' };
        default:
            return { label: 'Pengumuman', class: 'bg-indigo-50 text-indigo-700 border-indigo-200' };
    }
};
</script>

<template>
    <Head title="Website Sekolah, Berita & Pengumuman" />

    <AuthenticatedLayout sectionTitle="Operasional Sekolah">
        <template #header>
            <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                    <h1 class="text-lg sm:text-xl font-bold text-slate-900">Website Profil, Berita & Pengumuman Sekolah</h1>
                    <p class="text-xs text-slate-500 mt-0.5">
                        Kelola tampilan Landing Page publik sekolah, profil Kepala Sekolah, berita kegiatan, serta pengumuman warga sekolah
                    </p>
                </div>
                <div class="flex items-center gap-2">
                    <a
                        href="/"
                        target="_blank"
                        class="px-3.5 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold transition shadow-sm"
                    >
                        Lihat Website Publik ↗
                    </a>
                    <button
                        @click="openCreatePost('berita')"
                        class="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-sm transition"
                    >
                        + Tulis Berita / Kegiatan
                    </button>
                </div>
            </div>
        </template>

        <div class="p-6 max-w-7xl mx-auto space-y-6">
            <!-- Flash Message -->
            <div v-if="$page.props.flash?.status" class="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm font-medium shadow-sm">
                {{ $page.props.flash.status }}
            </div>

            <!-- KPI Cards -->
            <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div class="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-sm">
                    <span class="text-[11px] font-bold uppercase tracking-wider text-slate-500">Total Publikasi</span>
                    <div class="text-2xl font-black text-slate-900 mt-1">{{ stats?.total_posts || 0 }}</div>
                    <p class="text-[11px] text-slate-400">Berita, kegiatan & pengumuman</p>
                </div>
                <div class="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-sm">
                    <span class="text-[11px] font-bold uppercase tracking-wider text-emerald-600">Tampil di Website Publik</span>
                    <div class="text-2xl font-black text-emerald-600 mt-1">{{ stats?.public_posts || 0 }}</div>
                    <p class="text-[11px] text-slate-400">Terlihat di Landing Page</p>
                </div>
                <div class="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-sm">
                    <span class="text-[11px] font-bold uppercase tracking-wider text-indigo-600">Khusus Internal Portal</span>
                    <div class="text-2xl font-black text-indigo-600 mt-1">{{ stats?.internal_posts || 0 }}</div>
                    <p class="text-[11px] text-slate-400">Siswa, guru & orang tua</p>
                </div>
                <div class="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-sm">
                    <span class="text-[11px] font-bold uppercase tracking-wider text-blue-600">Domain Terhubung</span>
                    <div class="text-sm font-bold text-slate-900 mt-2 truncate font-mono">{{ domains[0] || '-' }}</div>
                    <p class="text-[11px] text-slate-400 mt-0.5">{{ domains.length }} domain aktif</p>
                </div>
            </div>

            <!-- Tab Switcher -->
            <div class="flex flex-wrap items-center gap-2 border-b border-slate-200 pb-3">
                <button
                    @click="activeTab = 'posts'"
                    :class="[
                        'px-4 py-2 rounded-xl text-xs font-bold transition shadow-sm',
                        activeTab === 'posts'
                            ? 'bg-indigo-600 text-white'
                            : 'bg-white text-slate-600 hover:text-slate-900 border border-slate-200'
                    ]"
                >
                    Berita, Kegiatan & Pengumuman ({{ posts.length }})
                </button>
                <button
                    @click="activeTab = 'gallery'"
                    :class="[
                        'px-4 py-2 rounded-xl text-xs font-bold transition shadow-sm',
                        activeTab === 'gallery'
                            ? 'bg-indigo-600 text-white'
                            : 'bg-white text-slate-600 hover:text-slate-900 border border-slate-200'
                    ]"
                >
                    Galeri Fasilitas &amp; Kegiatan ({{ galleryItems.length }})
                </button>
                <button
                    @click="activeTab = 'profile'"
                    :class="[
                        'px-4 py-2 rounded-xl text-xs font-bold transition shadow-sm',
                        activeTab === 'profile'
                            ? 'bg-indigo-600 text-white'
                            : 'bg-white text-slate-600 hover:text-slate-900 border border-slate-200'
                    ]"
                >
                    Profil Website, Sambutan & Info Domain
                </button>
            </div>

            <!-- ======================== TAB 1: BERITA, KEGIATAN & PENGUMUMAN ======================== -->
            <div v-show="activeTab === 'posts'" class="space-y-4">
                <div class="bg-white border border-slate-200/80 rounded-2xl p-4 shadow-sm flex flex-wrap items-center gap-3">
                    <input
                        v-model="postSearch"
                        type="text"
                        placeholder="Cari judul berita, agenda kegiatan, atau pengumuman..."
                        class="flex-1 min-w-[200px] bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2 text-xs text-slate-800 focus:outline-none focus:border-indigo-500 focus:bg-white"
                    />
                    <select v-model="postTypeFilter" class="bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-700">
                        <option value="">Semua Jenis</option>
                        <option value="berita">Berita</option>
                        <option value="kegiatan">Kegiatan</option>
                        <option value="prestasi">Prestasi</option>
                        <option value="pengumuman">Pengumuman</option>
                    </select>
                    <select v-model="visibilityFilter" class="bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-700">
                        <option value="">Semua Visibilitas</option>
                        <option value="public">Publik (Website + Portal)</option>
                        <option value="internal">Internal (Portal Login)</option>
                    </select>
                </div>

                <div v-if="filteredPosts.length === 0" class="bg-white border border-dashed border-slate-300 rounded-2xl p-12 text-center text-slate-400 text-xs">
                    Belum ada berita, kegiatan, atau pengumuman. Klik <strong>"+ Tulis Berita / Kegiatan"</strong> untuk mempublikasikan konten pertama.
                </div>

                <div v-else class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    <div
                        v-for="post in filteredPosts"
                        :key="post.id"
                        class="bg-white border border-slate-200/80 rounded-2xl shadow-sm overflow-hidden flex flex-col justify-between"
                    >
                        <div>
                            <div v-if="post.cover_image_url" class="h-40 w-full bg-slate-100 overflow-hidden">
                                <img :src="post.cover_image_url" :alt="post.title" class="w-full h-full object-cover" />
                            </div>
                            <div class="p-4 space-y-2">
                                <div class="flex items-center justify-between gap-1.5 flex-wrap">
                                    <span :class="['px-2 py-0.5 rounded-md text-[10px] font-bold border', getPostTypeBadge(post.post_type).class]">
                                        {{ getPostTypeBadge(post.post_type).label }}
                                    </span>
                                    <span
                                        :class="[
                                            'px-2 py-0.5 rounded-md text-[10px] font-bold border',
                                            post.visibility === 'public'
                                                ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                                : 'bg-slate-100 text-slate-600 border-slate-200'
                                        ]"
                                    >
                                        {{ post.visibility === 'public' ? 'Publik (Website)' : 'Internal Portal' }}
                                    </span>
                                </div>
                                <h3 class="text-sm font-bold text-slate-900 leading-snug line-clamp-2">{{ post.title }}</h3>
                                <p class="text-xs text-slate-500 line-clamp-3">{{ post.excerpt }}</p>
                                <div class="text-[11px] text-slate-400 flex items-center justify-between pt-1">
                                    <span>{{ post.published_at_formatted }}</span>
                                    <span v-if="!post.is_published" class="text-rose-600 font-bold">Draft</span>
                                </div>
                            </div>
                        </div>

                        <div class="px-4 py-3 bg-slate-50 border-t border-slate-100 flex items-center justify-between text-xs">
                            <a
                                v-if="post.visibility === 'public' && post.is_published && post.slug"
                                :href="`/berita/${post.slug}`"
                                target="_blank"
                                class="text-indigo-600 font-semibold hover:underline"
                            >
                                Lihat Publik ↗
                            </a>
                            <span v-else class="text-slate-400 text-[11px]">Portal Siswa/Guru</span>

                            <div class="flex items-center gap-3">
                                <button @click="openEditPost(post)" class="font-bold text-amber-600 hover:text-amber-700">Edit</button>
                                <button @click="deletePost(post)" class="font-bold text-rose-600 hover:text-rose-700">Hapus</button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <!-- ======================== TAB 2: PROFIL WEBSITE & CUSTOM DOMAIN ======================== -->
            <!-- ======================== TAB 2: GALERI FASILITAS & KEGIATAN ======================== -->
            <div v-show="activeTab === 'gallery'" class="space-y-5">
                <form @submit.prevent="submitGallery" class="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-sm grid grid-cols-1 md:grid-cols-12 gap-3 items-end text-xs">
                    <div class="md:col-span-4">
                        <label class="block font-semibold text-slate-700 mb-1">Judul / Keterangan Foto *</label>
                        <input
                            v-model="galleryForm.title"
                            required
                            type="text"
                            placeholder="Contoh: Laboratorium Komputer"
                            class="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-slate-900 focus:bg-white focus:border-indigo-500"
                        />
                        <div v-if="galleryForm.errors.title" class="text-rose-600 mt-0.5">{{ galleryForm.errors.title }}</div>
                    </div>
                    <div class="md:col-span-3">
                        <label class="block font-semibold text-slate-700 mb-1">Kategori *</label>
                        <select v-model="galleryForm.category" class="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-slate-900">
                            <option value="fasilitas">Fasilitas Sekolah</option>
                            <option value="kegiatan">Kegiatan Siswa</option>
                            <option value="prestasi">Dokumentasi Prestasi</option>
                            <option value="lingkungan">Lingkungan / Gedung</option>
                        </select>
                    </div>
                    <div class="md:col-span-3">
                        <label class="block font-semibold text-slate-700 mb-1">File Foto (maks. 4 MB) *</label>
                        <input
                            type="file"
                            accept="image/*"
                            required
                            @change="(e) => (galleryForm.image = e.target.files?.[0] || null)"
                            class="w-full text-[11px] text-slate-600 file:mr-2 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:bg-indigo-50 file:text-indigo-700 file:font-bold"
                        />
                        <div v-if="galleryForm.errors.image" class="text-rose-600 mt-0.5">{{ galleryForm.errors.image }}</div>
                    </div>
                    <div class="md:col-span-2">
                        <button
                            type="submit"
                            :disabled="galleryForm.processing"
                            class="w-full py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white font-bold shadow-sm transition"
                        >
                            {{ galleryForm.processing ? 'Mengunggah...' : '+ Upload Foto' }}
                        </button>
                    </div>
                </form>

                <div v-if="galleryItems.length === 0" class="bg-white border border-dashed border-slate-300 rounded-2xl p-10 text-center text-xs text-slate-400">
                    Belum ada foto galeri khusus. Unggah foto ruang kelas, laboratorium, perpustakaan, atau kegiatan di form atas untuk tampil di halaman depan sekolah.
                </div>

                <div v-else class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
                    <div
                        v-for="item in galleryItems"
                        :key="item.id"
                        class="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm flex flex-col justify-between"
                    >
                        <div class="aspect-[4/3] bg-slate-100 overflow-hidden">
                            <img :src="item.image_url" :alt="item.title" class="w-full h-full object-cover" />
                        </div>
                        <div class="p-3 space-y-2 text-xs">
                            <div>
                                <span class="inline-block px-2 py-0.5 rounded-md text-[10px] font-bold uppercase bg-indigo-50 text-indigo-700 border border-indigo-100">
                                    {{ item.category }}
                                </span>
                                <p class="font-bold text-slate-900 mt-1 line-clamp-2">{{ item.title }}</p>
                            </div>
                            <button
                                type="button"
                                @click="deleteGalleryItem(item)"
                                class="w-full py-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 font-bold text-[11px] transition"
                            >
                                Hapus Foto
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            <!-- ======================== TAB 3: PROFIL WEBSITE & DOMAIN ======================== -->
            <div v-show="activeTab === 'profile'" class="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <form @submit.prevent="submitProfile" class="lg:col-span-2 bg-white border border-slate-200/80 rounded-2xl p-6 shadow-sm space-y-5 text-xs">
                    <h3 class="text-sm font-bold text-slate-900 border-b border-slate-100 pb-3">Identitas & Konten Landing Page Sekolah</h3>

                    <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        <div class="sm:col-span-2">
                            <label class="block font-semibold text-slate-700 mb-1">Nama Sekolah *</label>
                            <input v-model="profileForm.school_name" required type="text" class="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-slate-900" />
                        </div>
                        <div>
                            <label class="block font-semibold text-slate-700 mb-1">Akreditasi</label>
                            <input v-model="profileForm.accreditation" type="text" placeholder="Terakreditasi A" class="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-slate-900" />
                        </div>
                    </div>

                    <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                            <label class="block font-semibold text-slate-700 mb-1">NPSN</label>
                            <input v-model="profileForm.npsn" type="text" class="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-slate-900" />
                        </div>
                        <div>
                            <label class="block font-semibold text-slate-700 mb-1">Tagline / Motto Sekolah</label>
                            <input v-model="profileForm.tagline" type="text" class="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-slate-900" />
                        </div>
                    </div>

                    <div>
                        <label class="block font-semibold text-slate-700 mb-1">Judul Utama Banner (Hero Title)</label>
                        <input v-model="profileForm.hero_title" type="text" class="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-slate-900" />
                    </div>
                    <div>
                        <label class="block font-semibold text-slate-700 mb-1">Deskripsi Banner (Hero Subtitle)</label>
                        <textarea v-model="profileForm.hero_subtitle" rows="2" class="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-slate-900"></textarea>
                    </div>

                    <!-- Uploads -->
                    <div class="grid grid-cols-1 sm:grid-cols-3 gap-3 p-4 rounded-xl bg-slate-50 border border-slate-200">
                        <div>
                            <label class="block font-semibold text-slate-700 mb-1">Logo Sekolah</label>
                            <input type="file" accept="image/*" @input="profileForm.logo = $event.target.files[0]" class="w-full text-[11px]" />
                            <img v-if="website.logo_url" :src="website.logo_url" class="h-10 mt-2 rounded object-contain" />
                        </div>
                        <div>
                            <label class="block font-semibold text-slate-700 mb-1">Foto Banner Utama</label>
                            <input type="file" accept="image/*" @input="profileForm.hero_image = $event.target.files[0]" class="w-full text-[11px]" />
                            <img v-if="website.hero_image_url" :src="website.hero_image_url" class="h-10 mt-2 rounded object-cover" />
                        </div>
                        <div>
                            <label class="block font-semibold text-slate-700 mb-1">Foto Kepala Sekolah</label>
                            <input type="file" accept="image/*" @input="profileForm.principal_photo = $event.target.files[0]" class="w-full text-[11px]" />
                            <img v-if="website.principal_photo_url" :src="website.principal_photo_url" class="h-10 mt-2 rounded object-cover" />
                        </div>
                    </div>

                    <!-- Kepala Sekolah -->
                    <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                            <label class="block font-semibold text-slate-700 mb-1">Nama Kepala Sekolah</label>
                            <input v-model="profileForm.principal_name" type="text" class="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-slate-900" />
                        </div>
                        <div>
                            <label class="block font-semibold text-slate-700 mb-1">Jabatan</label>
                            <input v-model="profileForm.principal_title" type="text" class="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-slate-900" />
                        </div>
                    </div>
                    <div>
                        <label class="block font-semibold text-slate-700 mb-1">Sambutan Kepala Sekolah</label>
                        <textarea v-model="profileForm.principal_greeting" rows="3" class="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-slate-900"></textarea>
                    </div>

                    <!-- Visi & Misi -->
                    <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                            <label class="block font-semibold text-slate-700 mb-1">Visi Sekolah</label>
                            <textarea v-model="profileForm.vision" rows="3" class="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-slate-900"></textarea>
                        </div>
                        <div>
                            <label class="block font-semibold text-slate-700 mb-1">Misi Sekolah (1 baris per poin)</label>
                            <textarea v-model="profileForm.mission" rows="3" class="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-slate-900"></textarea>
                        </div>
                    </div>

                    <!-- Kontak & Medsos -->
                    <div>
                        <label class="block font-semibold text-slate-700 mb-1">Alamat Lengkap Sekolah</label>
                        <textarea v-model="profileForm.address" rows="2" class="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-slate-900"></textarea>
                    </div>

                    <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        <div>
                            <label class="block font-semibold text-slate-700 mb-1">Telepon</label>
                            <input v-model="profileForm.phone" type="text" class="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-slate-900" />
                        </div>
                        <div>
                            <label class="block font-semibold text-slate-700 mb-1">WhatsApp Humas</label>
                            <input v-model="profileForm.whatsapp" type="text" class="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-slate-900" />
                        </div>
                        <div>
                            <label class="block font-semibold text-slate-700 mb-1">Email Resmi</label>
                            <input v-model="profileForm.email" type="email" class="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-slate-900" />
                        </div>
                    </div>

                    <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        <div>
                            <label class="block font-semibold text-slate-700 mb-1">Link Instagram</label>
                            <input v-model="profileForm.instagram_url" type="text" placeholder="https://instagram.com/..." class="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-slate-900" />
                        </div>
                        <div>
                            <label class="block font-semibold text-slate-700 mb-1">Link YouTube</label>
                            <input v-model="profileForm.youtube_url" type="text" placeholder="https://youtube.com/..." class="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-slate-900" />
                        </div>
                        <div>
                            <label class="block font-semibold text-slate-700 mb-1">Warna Aksen Utama</label>
                            <input v-model="profileForm.primary_color" type="color" class="w-full h-9 bg-white border border-slate-300 rounded-xl p-1" />
                        </div>
                    </div>

                    <div class="flex justify-end pt-3 border-t border-slate-100">
                        <button type="submit" :disabled="profileForm.processing" class="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold shadow-sm">
                            {{ profileForm.processing ? 'Menyimpan...' : 'Simpan Profil Website' }}
                        </button>
                    </div>
                </form>

                <!-- Sidebar Info Domain & Custom Domain -->
                <div class="space-y-4 text-xs">
                    <div class="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-sm space-y-3">
                        <h4 class="text-sm font-bold text-slate-900">Domain Aktif Sekolah</h4>
                        <div class="space-y-2">
                            <div v-for="dom in domains" :key="dom" class="px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 font-mono font-bold text-indigo-700">
                                {{ dom }}
                            </div>
                        </div>
                        <div class="p-3.5 rounded-xl bg-indigo-50 border border-indigo-200 text-slate-700 space-y-1.5">
                            <p class="font-bold text-indigo-800">Ingin Pakai Domain Sendiri (.sch.id)?</p>
                            <p>1. Arahkan <strong>A Record</strong> domain/subdomain sekolah ke IP Server: <code class="bg-white px-1.5 py-0.5 rounded font-bold">{{ vpsIp }}</code></p>
                            <p>2. Hubungi Pengelola Platform (Super Admin) untuk menautkan domain tersebut di panel Central Tenants serta mengaktifkan SSL HTTPS.</p>
                        </div>
                    </div>
                </div>
            </div>
        </div>

        <!-- ======================== MODAL TULIS / EDIT BERITA & PENGUMUMAN ======================== -->
        <div v-if="showPostModal" class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm overflow-y-auto">
            <div class="w-full max-w-2xl rounded-2xl bg-white border border-slate-200 shadow-2xl p-6 text-slate-800 my-8 max-h-[92vh] overflow-y-auto">
                <div class="flex items-center justify-between pb-3 border-b border-slate-100">
                    <h3 class="text-base font-bold text-slate-900">
                        {{ isEditingPost ? 'Edit Berita / Pengumuman' : 'Tulis Berita, Kegiatan, atau Pengumuman' }}
                    </h3>
                    <button @click="showPostModal = false" class="text-slate-400 hover:text-slate-700 text-lg font-bold">&times;</button>
                </div>

                <form @submit.prevent="submitPost" class="space-y-3.5 mt-4 text-xs">
                    <div>
                        <label class="block font-semibold text-slate-700 mb-1">Judul *</label>
                        <input v-model="postForm.title" required type="text" placeholder="Contoh: SMK Informatika Raih Juara 1 LKS Tingkat Provinsi" class="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-slate-900" />
                        <div v-if="postForm.errors.title" class="text-rose-600 mt-0.5">{{ postForm.errors.title }}</div>
                    </div>

                    <div class="grid grid-cols-2 sm:grid-cols-4 gap-3">
                        <div>
                            <label class="block font-semibold text-slate-700 mb-1">Jenis Publikasi *</label>
                            <select v-model="postForm.post_type" required class="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-slate-900">
                                <option value="berita">Berita Sekolah</option>
                                <option value="kegiatan">Agenda / Kegiatan</option>
                                <option value="prestasi">Prestasi Siswa/Guru</option>
                                <option value="pengumuman">Pengumuman Resmi</option>
                            </select>
                        </div>
                        <div>
                            <label class="block font-semibold text-slate-700 mb-1">Visibilitas *</label>
                            <select v-model="postForm.visibility" required class="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-slate-900">
                                <option value="public">Publik (Website + Portal)</option>
                                <option value="internal">Internal (Portal Login)</option>
                            </select>
                        </div>
                        <div>
                            <label class="block font-semibold text-slate-700 mb-1">Kategori *</label>
                            <select v-model="postForm.category" required class="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-slate-900">
                                <option value="kegiatan">Kegiatan</option>
                                <option value="akademik">Akademik</option>
                                <option value="penting">Penting</option>
                                <option value="keuangan">Keuangan</option>
                            </select>
                        </div>
                        <div>
                            <label class="block font-semibold text-slate-700 mb-1">Tanggal Acara (Opsional)</label>
                            <input v-model="postForm.event_date" type="date" class="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-slate-900" />
                        </div>
                    </div>

                    <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                            <label class="block font-semibold text-slate-700 mb-1">Foto Sampul / Dokumentasi</label>
                            <input type="file" accept="image/*" @input="postForm.cover_image = $event.target.files[0]" class="w-full text-[11px] bg-slate-50 border border-slate-200 rounded-xl p-1.5" />
                        </div>
                        <div>
                            <label class="block font-semibold text-slate-700 mb-1">Target Pembaca Portal</label>
                            <select v-model="postForm.target_audience" required class="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-slate-900">
                                <option value="semua">Semua Warga Sekolah</option>
                                <option value="siswa">Khusus Siswa</option>
                                <option value="guru">Khusus Guru & Staff</option>
                                <option value="orang_tua">Khusus Orang Tua / Wali</option>
                            </select>
                        </div>
                    </div>

                    <div>
                        <label class="block font-semibold text-slate-700 mb-1">Ringkasan Singkat (Opsional)</label>
                        <input v-model="postForm.excerpt" type="text" placeholder="Otomatis diambil dari isi jika dikosongkan..." class="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-slate-900" />
                    </div>

                    <div>
                        <label class="block font-semibold text-slate-700 mb-1">Isi Lengkap Berita / Pengumuman *</label>
                        <textarea v-model="postForm.content" required rows="6" placeholder="Tulis berita, kronologi kegiatan, atau informasi lengkap di sini..." class="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-slate-900"></textarea>
                    </div>

                    <div class="flex items-center gap-6 pt-1">
                        <label class="inline-flex items-center gap-2 font-semibold text-slate-700 cursor-pointer">
                            <input type="checkbox" v-model="postForm.is_published" class="rounded border-slate-300 text-indigo-600" />
                            <span>Terbitkan Sekarang</span>
                        </label>
                        <label class="inline-flex items-center gap-2 font-semibold text-slate-700 cursor-pointer">
                            <input type="checkbox" v-model="postForm.is_pinned" class="rounded border-slate-300 text-indigo-600" />
                            <span>Sematkan di Atas (Pinned)</span>
                        </label>
                    </div>

                    <div class="flex justify-end gap-2 pt-3 border-t border-slate-100">
                        <button type="button" @click="showPostModal = false" class="px-4 py-2 rounded-xl border border-slate-200 text-slate-600 font-semibold">Batal</button>
                        <button type="submit" :disabled="postForm.processing" class="px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold">
                            {{ postForm.processing ? 'Menyimpan...' : 'Publikasikan' }}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    </AuthenticatedLayout>
</template>
