<script setup>
import { ref, computed, watch } from 'vue';
import { Head, Link, useForm, router, usePage } from '@inertiajs/vue3';
import Sidebar from '@/Components/Sidebar.vue';

const props = defineProps({
    journals: Object,
    todaySchedules: Array,
    classrooms: Array,
    subjects: Array,
    gradeLevels: {
        type: Array,
        default: () => [],
    },
    teachers: Array,
    academicYears: Array,
    activeYear: Object,
    curriculumOutcomes: {
        type: Array,
        default: () => [],
    },
    learningObjectives: {
        type: Array,
        default: () => [],
    },
    learningMaterials: {
        type: Array,
        default: () => [],
    },
    attendanceSnapshots: {
        type: Object,
        default: () => ({}),
    },
    nextMeetingSuggestions: {
        type: Object,
        default: () => ({}),
    },
    isTeacherOnly: Boolean,
    teachingAssignments: {
        type: Object,
        default: () => ({}),
    },
    filters: Object,
    stats: Object,
});

const page = usePage();

// Navigasi Terpadu Administrator & Guru
const adminMenus = [
    { isHeader: true, label: 'Operasional Sekolah' },
    { label: 'Command Center', route: 'dashboard', icon: 'home' },
    { label: 'Jurnal Mengajar', route: 'academic.journals.index', icon: 'document' },
    { label: 'Buku Nilai Siswa', route: 'academic.grades.index', icon: 'chart' },
    { label: 'Tagihan & SPP Massal', route: 'finance.bills.index', icon: 'credit-card' },
    { label: 'POS Kasir SPP', route: 'finance.pos', icon: 'credit-card' },
    { label: 'Jadwal Pelajaran', route: 'academic.schedules', icon: 'calendar' },
    { label: 'Presensi Kelas', route: 'attendance.classroom.index', icon: 'clipboard' },
    { label: 'Cetak Massal KTS', route: 'kts.batch', icon: 'id-card' },
    { label: 'Presensi GPS & AI', route: 'attendance.gps.index', icon: 'location' },
    { label: 'Verifikasi E-Leave', route: 'attendance.leave.index', icon: 'clipboard-check' },
    { label: 'Dompet Digital Siswa', route: 'wallet.index', icon: 'wallet' },
    { label: 'E-Kantin & Stand', route: 'canteen.index', icon: 'shopping-bag' },
    { isHeader: true, label: 'Master Data Akademik' },
    { label: 'Tahun Ajaran & Semester', route: 'academic.academic-years.index', icon: 'calendar' },
    { label: 'Program Keahlian (Jurusan)', route: 'academic.departments.index', icon: 'academic-cap' },
    { label: 'Data Siswa & Rombel', route: 'academic.students.index', icon: 'users' },
    { label: 'Data Guru & PTK', route: 'academic.teachers.index', icon: 'academic-cap' },
    { label: 'Rombel (Kelas)', route: 'academic.classrooms.index', icon: 'rectangle-stack' },
    { label: 'Mata Pelajaran', route: 'academic.subjects.index', icon: 'book-open' },
];

// Tab Utama: 'journals' | 'curriculum' | 'progress'
const activeTab = ref('journals');

// Reactive Filter Form Jurnal
const filterForm = ref({
    teacher_user_id: props.filters?.teacher_user_id || '',
    classroom_id: props.filters?.classroom_id || '',
    subject_id: props.filters?.subject_id || '',
    date_from: props.filters?.date_from || '',
    date_to: props.filters?.date_to || '',
    search: props.filters?.search || '',
});

const applyFilters = () => {
    router.get(route('academic.journals.index'), filterForm.value, {
        preserveState: true,
        preserveScroll: true,
    });
};

const resetFilters = () => {
    filterForm.value = {
        teacher_user_id: '',
        classroom_id: '',
        subject_id: '',
        date_from: '',
        date_to: '',
        search: '',
    };
    applyFilters();
};

// Filter Bank CP/TP/ATP
const curriculumFilter = ref({
    subject_id: props.subjects?.[0]?.id || '',
    grade_level_id: '',
    semester: props.activeYear?.semester || 'ganjil',
    phase: '',
});

const filteredOutcomes = computed(() => {
    return (props.curriculumOutcomes || []).filter((cp) => {
        if (curriculumFilter.value.subject_id && Number(cp.subject_id) !== Number(curriculumFilter.value.subject_id)) {
            return false;
        }
        if (curriculumFilter.value.phase && cp.phase !== curriculumFilter.value.phase) {
            return false;
        }
        return true;
    });
});

const filteredObjectives = computed(() => {
    return (props.learningObjectives || []).filter((tp) => {
        if (curriculumFilter.value.subject_id && Number(tp.subject_id) !== Number(curriculumFilter.value.subject_id)) {
            return false;
        }
        if (curriculumFilter.value.grade_level_id && Number(tp.grade_level_id) !== Number(curriculumFilter.value.grade_level_id)) {
            return false;
        }
        if (curriculumFilter.value.semester && tp.semester !== curriculumFilter.value.semester) {
            return false;
        }
        return true;
    });
});

// Rekap Progres ATP per Mapel + Tingkat + Semester
const atpProgressSummary = computed(() => {
    const groups = new Map();
    for (const tp of props.learningObjectives || []) {
        const key = `${tp.subject_id}-${tp.grade_level_id || 'all'}-${tp.semester}`;
        if (!groups.has(key)) {
            groups.set(key, {
                key,
                subject_id: tp.subject_id,
                subject_name: tp.subject_name,
                grade_level_id: tp.grade_level_id,
                grade_level_name: tp.grade_level_name,
                semester: tp.semester,
                total_tp: 0,
                completed_tp: 0,
                target_jp: 0,
                realized_jp: 0,
            });
        }
        const g = groups.get(key);
        g.total_tp += 1;
        if (tp.taught_count > 0) {
            g.completed_tp += 1;
        }
        g.target_jp += Number(tp.jp_allocation || 0);
        g.realized_jp += Number(tp.realized_jp || 0);
    }

    return Array.from(groups.values()).map((g) => ({
        ...g,
        tp_percentage: g.total_tp > 0 ? Math.round((g.completed_tp / g.total_tp) * 100) : 0,
        jp_percentage: g.target_jp > 0 ? Math.min(100, Math.round((g.realized_jp / g.target_jp) * 100)) : 0,
    }));
});

// Modal State: Journal Create / Edit
const showModal = ref(false);
const isEditing = ref(false);
const editingJournalId = ref(null);
const showAllObjectivesInModal = ref(false);

// Modal State: Detail View
const showDetailModal = ref(false);
const detailItem = ref(null);

// Modal State: CP (Capaian Pembelajaran)
const showOutcomeModal = ref(false);
const isEditingOutcome = ref(false);
const editingOutcomeId = ref(null);

// Modal State: TP/ATP (Tujuan Pembelajaran)
const showObjectiveModal = ref(false);
const isEditingObjective = ref(false);
const editingObjectiveId = ref(null);

const methodSuggestions = [
    'Ceramah Interaktif',
    'Diskusi Kelompok',
    'Praktikum / Eksperimen',
    'Problem Based Learning (PBL)',
    'Project Based Learning (PjBL)',
    'Tanya Jawab & Drill Soal',
    'Penugasan Portofolio',
    'Demonstrasi & Presentasi',
];

const phases = ['A', 'B', 'C', 'D', 'E', 'F'];

const todayDateString = new Date().toISOString().split('T')[0];

const form = useForm({
    academic_year_id: props.activeYear?.id || (props.academicYears[0]?.id ?? ''),
    classroom_id: '',
    subject_id: '',
    teacher_user_id: props.filters?.teacher_user_id || page.props.auth?.user?.id || '',
    lesson_schedule_id: null,
    learning_material_id: '',
    date: todayDateString,
    time_slot: '',
    meeting_number: 1,
    jp_count: 2,
    topic_title: '',
    teaching_method: 'Ceramah Interaktif',
    learning_activity: '',
    assessment_type: 'formatif',
    kktp_status: 'tuntas',
    class_notes: '',
    teacher_reflection: '',
    attendance_present: 0,
    attendance_sick: 0,
    attendance_permission: 0,
    attendance_absent: 0,
    status: 'terlaksana',
    substitute_teacher_name: '',
    learning_objective_ids: [],
});

const outcomeForm = useForm({
    subject_id: props.subjects?.[0]?.id || '',
    phase: 'E',
    code: '',
    element: '',
    description: '',
});

const objectiveForm = useForm({
    curriculum_outcome_id: '',
    academic_year_id: props.activeYear?.id || '',
    subject_id: props.subjects?.[0]?.id || '',
    grade_level_id: props.gradeLevels?.[0]?.id || '',
    semester: props.activeYear?.semester || 'ganjil',
    code: '',
    description: '',
    kktp_criteria: '',
    sequence_order: '',
    jp_allocation: 2,
});

// Kelas terpilih pada modal jurnal
const selectedClassroom = computed(() =>
    (props.classrooms || []).find((c) => Number(c.id) === Number(form.classroom_id)) || null
);

// Filter Mata Pelajaran Sesuai Kelas yang Diajar Guru
const availableSubjects = computed(() => {
    if (!props.isTeacherOnly || !form.classroom_id || !props.teachingAssignments) {
        return props.subjects;
    }
    const allowedSubjectIds = props.teachingAssignments[form.classroom_id];
    if (!allowedSubjectIds || allowedSubjectIds.length === 0) {
        return props.subjects;
    }
    return props.subjects.filter((s) => allowedSubjectIds.includes(s.id));
});

// TP/ATP yang relevan untuk modal Jurnal (berdasarkan Mapel & Tingkat Kelas)
const modalObjectives = computed(() => {
    if (!form.subject_id) return [];
    const targetGradeId = selectedClassroom.value?.grade_level_id;
    return (props.learningObjectives || []).filter((tp) => {
        if (Number(tp.subject_id) !== Number(form.subject_id)) return false;
        if (showAllObjectivesInModal.value) return true;
        if (targetGradeId && tp.grade_level_id && Number(tp.grade_level_id) !== Number(targetGradeId)) {
            return false;
        }
        return true;
    });
});

// CP yang terhubung dari TP yang sedang dipilih di modal Jurnal
const selectedOutcomesPreview = computed(() => {
    const seen = new Map();
    for (const id of form.learning_objective_ids) {
        const tp = (props.learningObjectives || []).find((o) => Number(o.id) === Number(id));
        if (tp && tp.cp_code && !seen.has(tp.cp_code)) {
            seen.set(tp.cp_code, {
                code: tp.cp_code,
                phase: tp.cp_phase,
                element: tp.cp_element,
                description: tp.cp_description,
            });
        }
    }
    return Array.from(seen.values());
});

// Materi / Modul Ajar LMS yang relevan untuk modal Jurnal
const availableMaterials = computed(() => {
    return (props.learningMaterials || []).filter((m) => {
        if (form.subject_id && Number(m.subject_id) !== Number(form.subject_id)) return false;
        if (form.classroom_id && m.classroom_id && Number(m.classroom_id) !== Number(form.classroom_id)) return false;
        return true;
    });
});

// CP yang difilter untuk modal TP berdasarkan mapel yang dipilih pada objectiveForm
const outcomesForObjectiveForm = computed(() => {
    if (!objectiveForm.subject_id) return props.curriculumOutcomes || [];
    return (props.curriculumOutcomes || []).filter(
        (cp) => Number(cp.subject_id) === Number(objectiveForm.subject_id)
    );
});

const applyAttendanceForClassroom = (classroomId, scheduleSummary = null) => {
    if (scheduleSummary) {
        form.attendance_present = scheduleSummary.present;
        form.attendance_sick = scheduleSummary.sick;
        form.attendance_permission = scheduleSummary.permission;
        form.attendance_absent = scheduleSummary.absent;
        return;
    }

    const snap = props.attendanceSnapshots?.[String(classroomId)];
    if (snap) {
        form.attendance_present = snap.present;
        form.attendance_sick = snap.sick;
        form.attendance_permission = snap.permission;
        form.attendance_absent = snap.absent;
        return;
    }

    const cls = (props.classrooms || []).find((c) => Number(c.id) === Number(classroomId));
    form.attendance_present = cls?.students_count || 0;
    form.attendance_sick = 0;
    form.attendance_permission = 0;
    form.attendance_absent = 0;
};

const syncMeetingSuggestion = () => {
    if (isEditing.value || !form.classroom_id || !form.subject_id) return;
    const key = `${form.classroom_id}-${form.subject_id}`;
    form.meeting_number = props.nextMeetingSuggestions?.[key] || 1;
};

// Otomatis sinkronkan / pilih mapel, presensi, & pertemuan ke- ketika kelas berubah
watch(() => form.classroom_id, (newClassId) => {
    if (!newClassId || isEditing.value) return;

    if (props.isTeacherOnly && props.teachingAssignments) {
        const allowed = props.teachingAssignments[newClassId] || [];
        if (allowed.length > 0 && !allowed.includes(form.subject_id)) {
            form.subject_id = allowed[0];
        }
    }

    if (!form.lesson_schedule_id) {
        applyAttendanceForClassroom(newClassId);
    }
    syncMeetingSuggestion();
});

watch(() => form.subject_id, () => {
    if (!isEditing.value) {
        syncMeetingSuggestion();
    }
});

const toggleObjectiveSelection = (objective) => {
    const id = objective.id;
    const idx = form.learning_objective_ids.indexOf(id);
    if (idx > -1) {
        form.learning_objective_ids.splice(idx, 1);
    } else {
        form.learning_objective_ids.push(id);
        if (!form.topic_title) {
            form.topic_title = objective.description.slice(0, 120);
        }
    }
};

const openCreateModal = () => {
    isEditing.value = false;
    editingJournalId.value = null;
    showAllObjectivesInModal.value = false;
    form.reset();
    form.clearErrors();
    form.academic_year_id = props.activeYear?.id || (props.academicYears[0]?.id ?? '');
    form.date = todayDateString;
    form.meeting_number = 1;
    form.jp_count = 2;
    form.teaching_method = 'Ceramah Interaktif';
    form.assessment_type = 'formatif';
    form.kktp_status = 'tuntas';
    form.status = 'terlaksana';
    form.learning_objective_ids = [];
    form.attendance_present = 0;
    form.attendance_sick = 0;
    form.attendance_permission = 0;
    form.attendance_absent = 0;
    showModal.value = true;
};

// Quick Fill dari slot jadwal hari ini
const fillFromSchedule = (sch) => {
    isEditing.value = false;
    editingJournalId.value = null;
    showAllObjectivesInModal.value = false;
    form.reset();
    form.clearErrors();
    form.academic_year_id = props.activeYear?.id || (props.academicYears[0]?.id ?? '');
    form.lesson_schedule_id = sch.schedule_id;
    form.classroom_id = sch.classroom_id;
    form.subject_id = sch.subject_id;
    form.date = todayDateString;
    form.time_slot = sch.time_slot || '';
    form.meeting_number = sch.suggested_meeting_number || 1;
    form.jp_count = 2;
    form.teaching_method = 'Ceramah Interaktif';
    form.assessment_type = 'formatif';
    form.kktp_status = 'tuntas';
    form.status = 'terlaksana';
    form.learning_objective_ids = [];
    applyAttendanceForClassroom(sch.classroom_id, sch.attendance_summary);
    showModal.value = true;
};

const openEditModal = (journal) => {
    isEditing.value = true;
    editingJournalId.value = journal.id;
    showAllObjectivesInModal.value = false;
    form.clearErrors();
    form.academic_year_id = journal.academic_year_id;
    form.classroom_id = journal.classroom_id;
    form.subject_id = journal.subject_id;
    form.teacher_user_id = props.isTeacherOnly ? page.props.auth?.user?.id : (journal.teacher_user_id || page.props.auth?.user?.id);
    form.lesson_schedule_id = journal.lesson_schedule_id || null;
    form.learning_material_id = journal.learning_material_id || '';
    form.date = journal.date;
    form.time_slot = journal.time_slot === '-' ? '' : journal.time_slot;
    form.meeting_number = journal.meeting_number || 1;
    form.jp_count = journal.jp_count || 2;
    form.topic_title = journal.topic_title;
    form.teaching_method = journal.teaching_method;
    form.learning_activity = journal.learning_activity;
    form.assessment_type = journal.assessment_type || 'formatif';
    form.kktp_status = journal.kktp_status || 'tuntas';
    form.class_notes = journal.class_notes === '-' ? '' : journal.class_notes;
    form.teacher_reflection = journal.teacher_reflection || '';
    form.attendance_present = journal.attendance_present;
    form.attendance_sick = journal.attendance_sick;
    form.attendance_permission = journal.attendance_permission;
    form.attendance_absent = journal.attendance_absent;
    form.status = journal.status;
    form.substitute_teacher_name = journal.substitute_teacher_name || '';
    form.learning_objective_ids = (journal.objectives || []).map((o) => o.id);
    showModal.value = true;
};

const openDetailModal = (journal) => {
    detailItem.value = journal;
    showDetailModal.value = true;
};

const selectMethod = (m) => {
    form.teaching_method = m;
};

const submitJournal = () => {
    if (isEditing.value) {
        form.put(route('academic.journals.update', editingJournalId.value), {
            preserveScroll: true,
            onSuccess: () => {
                showModal.value = false;
            },
        });
    } else {
        form.post(route('academic.journals.store'), {
            preserveScroll: true,
            onSuccess: () => {
                showModal.value = false;
            },
        });
    }
};

const deleteJournal = (journal) => {
    if (confirm(`Yakin ingin menghapus jurnal mengajar materi: "${journal.topic_title}"?`)) {
        router.delete(route('academic.journals.destroy', journal.id), {
            preserveScroll: true,
        });
    }
};

const verifyJournal = (journal) => {
    if (confirm(`Verifikasi supervisi jurnal ini atas nama guru ${journal.teacher_name}?`)) {
        router.post(route('academic.journals.verify', journal.id), {}, {
            preserveScroll: true,
        });
    }
};

// ===== CRUD CAPAIAN PEMBELAJARAN (CP) =====
const openCreateOutcomeModal = () => {
    isEditingOutcome.value = false;
    editingOutcomeId.value = null;
    outcomeForm.reset();
    outcomeForm.clearErrors();
    outcomeForm.subject_id = curriculumFilter.value.subject_id || props.subjects?.[0]?.id || '';
    outcomeForm.phase = curriculumFilter.value.phase || 'E';
    showOutcomeModal.value = true;
};

const openEditOutcomeModal = (cp) => {
    isEditingOutcome.value = true;
    editingOutcomeId.value = cp.id;
    outcomeForm.clearErrors();
    outcomeForm.subject_id = cp.subject_id;
    outcomeForm.phase = cp.phase;
    outcomeForm.code = cp.code;
    outcomeForm.element = cp.element;
    outcomeForm.description = cp.description;
    showOutcomeModal.value = true;
};

const submitOutcome = () => {
    if (isEditingOutcome.value) {
        outcomeForm.put(route('academic.curriculum-outcomes.update', editingOutcomeId.value), {
            preserveScroll: true,
            onSuccess: () => {
                showOutcomeModal.value = false;
            },
        });
    } else {
        outcomeForm.post(route('academic.curriculum-outcomes.store'), {
            preserveScroll: true,
            onSuccess: () => {
                showOutcomeModal.value = false;
            },
        });
    }
};

const deleteOutcome = (cp) => {
    if (confirm(`Hapus Capaian Pembelajaran "${cp.code} - ${cp.element}"?`)) {
        router.delete(route('academic.curriculum-outcomes.destroy', cp.id), {
            preserveScroll: true,
        });
    }
};

// ===== CRUD TUJUAN PEMBELAJARAN (TP / ATP) =====
const openCreateObjectiveModal = (presetSubjectId = null, presetGradeLevelId = null) => {
    isEditingObjective.value = false;
    editingObjectiveId.value = null;
    objectiveForm.reset();
    objectiveForm.clearErrors();
    objectiveForm.subject_id = presetSubjectId || curriculumFilter.value.subject_id || props.subjects?.[0]?.id || '';
    objectiveForm.grade_level_id = presetGradeLevelId || curriculumFilter.value.grade_level_id || props.gradeLevels?.[0]?.id || '';
    objectiveForm.semester = curriculumFilter.value.semester || props.activeYear?.semester || 'ganjil';
    objectiveForm.academic_year_id = props.activeYear?.id || '';
    objectiveForm.jp_allocation = 2;
    objectiveForm.sequence_order = '';
    showObjectiveModal.value = true;
};

const openEditObjectiveModal = (tp) => {
    isEditingObjective.value = true;
    editingObjectiveId.value = tp.id;
    objectiveForm.clearErrors();
    objectiveForm.curriculum_outcome_id = tp.curriculum_outcome_id || '';
    objectiveForm.academic_year_id = tp.academic_year_id || props.activeYear?.id || '';
    objectiveForm.subject_id = tp.subject_id;
    objectiveForm.grade_level_id = tp.grade_level_id || '';
    objectiveForm.semester = tp.semester;
    objectiveForm.code = tp.code;
    objectiveForm.description = tp.description;
    objectiveForm.kktp_criteria = tp.kktp_criteria || '';
    objectiveForm.sequence_order = tp.sequence_order;
    objectiveForm.jp_allocation = tp.jp_allocation;
    showObjectiveModal.value = true;
};

const submitObjective = () => {
    if (isEditingObjective.value) {
        objectiveForm.put(route('academic.learning-objectives.update', editingObjectiveId.value), {
            preserveScroll: true,
            onSuccess: () => {
                showObjectiveModal.value = false;
            },
        });
    } else {
        objectiveForm.post(route('academic.learning-objectives.store'), {
            preserveScroll: true,
            onSuccess: () => {
                showObjectiveModal.value = false;
            },
        });
    }
};

const deleteObjective = (tp) => {
    if (confirm(`Hapus Tujuan Pembelajaran "${tp.code}" dari ATP?`)) {
        router.delete(route('academic.learning-objectives.destroy', tp.id), {
            preserveScroll: true,
        });
    }
};

const moveObjectiveOrder = (index, direction) => {
    const list = [...filteredObjectives.value];
    const targetIndex = index + direction;
    if (targetIndex < 0 || targetIndex >= list.length) return;

    const [moved] = list.splice(index, 1);
    list.splice(targetIndex, 0, moved);

    router.post(
        route('academic.learning-objectives.reorder'),
        { ordered_ids: list.map((item) => item.id) },
        { preserveScroll: true }
    );
};

const printJournalSheet = () => {
    window.print();
};

const getStatusBadge = (status) => {
    switch (status) {
        case 'terlaksana':
            return { label: 'Terlaksana', class: 'bg-emerald-50 text-emerald-700 border-emerald-200' };
        case 'daring':
            return { label: 'Daring / Online', class: 'bg-sky-50 text-sky-700 border-sky-200' };
        case 'tugas_mandiri':
            return { label: 'Tugas Mandiri', class: 'bg-amber-50 text-amber-700 border-amber-200' };
        case 'pengganti':
            return { label: 'Guru Pengganti', class: 'bg-purple-50 text-purple-700 border-purple-200' };
        default:
            return { label: status, class: 'bg-slate-100 text-slate-700 border-slate-200' };
    }
};

const getAssessmentLabel = (type) => {
    switch (type) {
        case 'diagnostik':
            return 'Asesmen Diagnostik';
        case 'formatif':
            return 'Asesmen Formatif';
        case 'sumatif':
            return 'Asesmen Sumatif';
        default:
            return 'Tanpa Asesmen';
    }
};

const getKktpBadge = (status) => {
    switch (status) {
        case 'tuntas':
            return { label: 'Tuntas KKTP', class: 'bg-emerald-50 text-emerald-700 border-emerald-200' };
        case 'perlu_pendampingan':
            return { label: 'Perlu Penguatan', class: 'bg-amber-50 text-amber-700 border-amber-200' };
        case 'remedial':
            return { label: 'Perlu Remedial', class: 'bg-rose-50 text-rose-700 border-rose-200' };
        default:
            return { label: 'Belum Diisi', class: 'bg-slate-50 text-slate-600 border-slate-200' };
    }
};
</script>

<template>
    <Head title="Jurnal Mengajar & CP/TP/ATP - Portal Sekolah" />

    <div class="min-h-screen bg-slate-50 font-sans text-slate-800 flex">
        <!-- Sidebar Terpadu -->
        <Sidebar :menus="adminMenus" sectionTitle="Operasional Sekolah" />

        <!-- Konten Utama -->
        <div class="flex-1 lg:pl-64 flex flex-col min-w-0">
            <!-- Header Atas (Hidden saat Print) -->
            <header class="no-print h-16 border-b border-slate-200 bg-white sticky top-0 z-30 px-6 flex items-center justify-between gap-4 shadow-sm">
                <div class="flex items-center gap-3">
                    <div class="p-2 rounded-xl bg-indigo-50 text-indigo-600 border border-indigo-100">
                        <svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                        </svg>
                    </div>
                    <div>
                        <h1 class="font-bold text-base sm:text-lg text-slate-900 leading-tight">Jurnal Mengajar & Kurikulum (CP / TP / ATP)</h1>
                        <p class="text-xs text-slate-500 hidden sm:block">Dokumentasi KBM harian terhubung Alur Tujuan Pembelajaran, asesmen KKTP, & supervisi akademik</p>
                    </div>
                </div>

                <div class="flex items-center gap-2">
                    <button
                        v-if="activeTab === 'journals'"
                        @click="printJournalSheet"
                        class="px-3.5 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold flex items-center gap-2 transition shadow-sm"
                    >
                        <svg class="w-4 h-4 text-slate-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" />
                        </svg>
                        <span class="hidden sm:inline">Cetak Jurnal</span>
                    </button>

                    <button
                        v-if="activeTab === 'curriculum'"
                        @click="openCreateOutcomeModal"
                        class="px-3.5 py-2 rounded-xl border border-indigo-200 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-xs font-bold transition shadow-sm"
                    >
                        + Tambah CP
                    </button>

                    <button
                        v-if="activeTab === 'curriculum'"
                        @click="openCreateObjectiveModal()"
                        class="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-sm transition"
                    >
                        + Tambah TP ke ATP
                    </button>

                    <button
                        v-else
                        @click="openCreateModal"
                        class="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-sm flex items-center gap-1.5 transition"
                    >
                        <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4" />
                        </svg>
                        <span>Tulis Jurnal</span>
                    </button>
                </div>
            </header>

            <!-- Status Flash Notification -->
            <div v-if="$page.props.flash?.status" class="no-print mx-6 mt-5 p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 flex items-center gap-2 text-sm shadow-sm">
                <svg class="w-5 h-5 text-emerald-600 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7" />
                </svg>
                <span class="font-medium">{{ $page.props.flash.status }}</span>
            </div>

            <!-- Header Cetak Khusus Print -->
            <div class="only-print p-6 border-b border-black text-black">
                <div class="text-center pb-4">
                    <h2 class="text-xl font-bold uppercase tracking-wider">JURNAL MENGAJAR GURU & PENCAPAIAN TP/ATP</h2>
                    <p class="text-sm font-semibold">TAHUN AJARAN {{ activeYear?.name || '-' }}</p>
                    <p class="text-xs text-gray-600">Dokumen Portofolio KBM Kurikulum Merdeka & Bukti Fisik Supervisi Akademik</p>
                </div>
                <div class="grid grid-cols-2 text-xs py-2 border-t border-b border-gray-400 mt-2">
                    <div>
                        <p><span class="font-semibold">Guru Pengajar:</span> {{ filters?.teacher_user_id ? (teachers.find(t => t.id === filters.teacher_user_id)?.name || 'Semua Guru') : 'Semua Guru' }}</p>
                        <p><span class="font-semibold">Kelas / Rombel:</span> {{ filters?.classroom_id ? (classrooms.find(c => c.id === filters.classroom_id)?.name || 'Semua Kelas') : 'Semua Kelas' }}</p>
                    </div>
                    <div class="text-right">
                        <p><span class="font-semibold">Mata Pelajaran:</span> {{ filters?.subject_id ? (subjects.find(s => s.id === filters.subject_id)?.name || 'Semua Mapel') : 'Semua Mapel' }}</p>
                        <p><span class="font-semibold">Tanggal Cetak:</span> {{ new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' }) }}</p>
                    </div>
                </div>
            </div>

            <main class="p-6 space-y-6 flex-1 max-w-7xl mx-auto w-full">
                <!-- Statistik Card Ringkasan -->
                <div class="no-print grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    <div class="p-5 rounded-2xl bg-white border border-slate-200/80 shadow-sm flex items-center gap-3.5">
                        <div class="p-3 rounded-xl bg-indigo-50 text-indigo-600 border border-indigo-100">
                            <svg class="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                            </svg>
                        </div>
                        <div>
                            <p class="text-[11px] font-semibold uppercase tracking-wider text-slate-500">Total Jurnal KBM</p>
                            <h3 class="text-2xl font-black text-slate-900 mt-0.5">{{ stats?.total_journals || 0 }}</h3>
                            <p class="text-[11px] text-slate-400">Bulan ini: {{ stats?.this_month || 0 }} catatan</p>
                        </div>
                    </div>

                    <div class="p-5 rounded-2xl bg-white border border-slate-200/80 shadow-sm flex items-center gap-3.5">
                        <div class="p-3 rounded-xl bg-emerald-50 text-emerald-600 border border-emerald-100">
                            <svg class="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                        </div>
                        <div>
                            <p class="text-[11px] font-semibold uppercase tracking-wider text-slate-500">Supervisi Diverifikasi</p>
                            <h3 class="text-2xl font-black text-emerald-600 mt-0.5">{{ stats?.verified_count || 0 }}</h3>
                            <p class="text-[11px] text-slate-400">Disetujui Kepsek / Kurikulum</p>
                        </div>
                    </div>

                    <div class="p-5 rounded-2xl bg-white border border-slate-200/80 shadow-sm flex items-center gap-3.5">
                        <div class="p-3 rounded-xl bg-blue-50 text-blue-600 border border-blue-100">
                            <svg class="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                            </svg>
                        </div>
                        <div>
                            <p class="text-[11px] font-semibold uppercase tracking-wider text-slate-500">Bank CP & TP (ATP)</p>
                            <h3 class="text-2xl font-black text-blue-600 mt-0.5">{{ stats?.total_tp || 0 }} <span class="text-xs font-semibold text-slate-400">TP</span></h3>
                            <p class="text-[11px] text-slate-400">{{ stats?.total_cp || 0 }} Capaian Pembelajaran</p>
                        </div>
                    </div>

                    <div class="p-5 rounded-2xl bg-white border border-slate-200/80 shadow-sm flex items-center gap-3.5">
                        <div class="p-3 rounded-xl bg-amber-50 text-amber-600 border border-amber-100">
                            <svg class="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 10V3L4 14h7v7l9-11h-7z" />
                            </svg>
                        </div>
                        <div>
                            <p class="text-[11px] font-semibold uppercase tracking-wider text-slate-500">Ketercapaian ATP</p>
                            <h3 class="text-2xl font-black text-amber-600 mt-0.5">
                                {{ stats?.total_tp ? Math.round(((stats?.completed_tp || 0) / stats.total_tp) * 100) : 0 }}%
                            </h3>
                            <p class="text-[11px] text-slate-400">{{ stats?.completed_tp || 0 }} dari {{ stats?.total_tp || 0 }} TP diajarkan</p>
                        </div>
                    </div>
                </div>

                <!-- Tab Switcher (Hidden saat Print) -->
                <div class="no-print flex flex-wrap items-center gap-2 border-b border-slate-200 pb-3">
                    <button
                        type="button"
                        @click="activeTab = 'journals'"
                        :class="[
                            'px-4 py-2 rounded-xl text-xs font-bold transition shadow-sm',
                            activeTab === 'journals'
                                ? 'bg-indigo-600 text-white'
                                : 'bg-white text-slate-600 hover:text-slate-900 border border-slate-200'
                        ]"
                    >
                        Jurnal Mengajar Harian ({{ journals.total || 0 }})
                    </button>
                    <button
                        type="button"
                        @click="activeTab = 'curriculum'"
                        :class="[
                            'px-4 py-2 rounded-xl text-xs font-bold transition shadow-sm',
                            activeTab === 'curriculum'
                                ? 'bg-indigo-600 text-white'
                                : 'bg-white text-slate-600 hover:text-slate-900 border border-slate-200'
                        ]"
                    >
                        Bank CP, TP & ATP ({{ learningObjectives.length }})
                    </button>
                    <button
                        type="button"
                        @click="activeTab = 'progress'"
                        :class="[
                            'px-4 py-2 rounded-xl text-xs font-bold transition shadow-sm',
                            activeTab === 'progress'
                                ? 'bg-indigo-600 text-white'
                                : 'bg-white text-slate-600 hover:text-slate-900 border border-slate-200'
                        ]"
                    >
                        Rekap Progres ATP ({{ atpProgressSummary.length }})
                    </button>
                </div>

                <!-- ================================================================ -->
                <!-- TAB 1: JURNAL MENGAJAR HARIAN -->
                <!-- ================================================================ -->
                <div v-show="activeTab === 'journals'" class="space-y-6">
                    <!-- Banner Quick Slot Jadwal Mengajar Hari Ini -->
                    <div v-if="todaySchedules && todaySchedules.length > 0" class="no-print p-5 rounded-2xl bg-white border border-indigo-200 shadow-sm">
                        <div class="flex flex-wrap items-center justify-between gap-2 mb-3.5">
                            <div class="flex items-center gap-2">
                                <span class="relative flex h-2.5 w-2.5">
                                    <span class="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                                    <span class="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500"></span>
                                </span>
                                <h3 class="text-sm font-bold text-slate-900">Jadwal Mengajar Hari Ini</h3>
                                <span class="text-xs text-slate-500">({{ todaySchedules.length }} sesi pelajaran)</span>
                            </div>
                            <span class="text-xs text-indigo-600 font-semibold">Klik "+ Isi Jurnal" untuk mengisi otomatis dengan presensi & pertemuan ke-</span>
                        </div>

                        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                            <div
                                v-for="sch in todaySchedules"
                                :key="sch.schedule_id"
                                class="p-3.5 rounded-xl bg-slate-50 border border-slate-200 hover:border-indigo-300 transition flex items-center justify-between gap-3"
                            >
                                <div class="space-y-1 min-w-0">
                                    <div class="flex items-center gap-2 flex-wrap">
                                        <span class="px-2 py-0.5 rounded-md text-[11px] font-bold bg-indigo-50 text-indigo-700 border border-indigo-200">
                                            {{ sch.classroom_name }}
                                        </span>
                                        <span class="text-xs font-bold text-slate-800 truncate">{{ sch.subject_name }}</span>
                                    </div>
                                    <div class="text-[11px] text-slate-500 flex items-center gap-2 flex-wrap">
                                        <span>{{ sch.time_slot || 'Jam KBM' }}</span>
                                        <span v-if="sch.room" class="text-slate-400">• {{ sch.room }}</span>
                                    </div>
                                </div>

                                <div class="shrink-0">
                                    <span
                                        v-if="sch.already_filled"
                                        class="px-2.5 py-1 rounded-lg text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200 flex items-center gap-1"
                                    >
                                        <svg class="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7" />
                                        </svg>
                                        <span>Terisi</span>
                                    </span>
                                    <button
                                        v-else
                                        @click="fillFromSchedule(sch)"
                                        class="px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-sm transition"
                                    >
                                        + Isi Jurnal
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>

                    <!-- Filter & Search Bar -->
                    <div class="no-print p-4 rounded-2xl bg-white border border-slate-200/80 shadow-sm space-y-3">
                        <div class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
                            <div v-if="!isTeacherOnly">
                                <label class="block text-[11px] font-semibold text-slate-500 mb-1">Guru Pengajar</label>
                                <select
                                    v-model="filterForm.teacher_user_id"
                                    class="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-800 focus:outline-none focus:border-indigo-500 focus:bg-white"
                                >
                                    <option value="">Semua Guru</option>
                                    <option v-for="t in teachers" :key="t.id" :value="t.id">{{ t.name }}</option>
                                </select>
                            </div>

                            <div>
                                <label class="block text-[11px] font-semibold text-slate-500 mb-1">Kelas</label>
                                <select
                                    v-model="filterForm.classroom_id"
                                    class="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-800 focus:outline-none focus:border-indigo-500 focus:bg-white"
                                >
                                    <option value="">Semua Kelas</option>
                                    <option v-for="c in classrooms" :key="c.id" :value="c.id">{{ c.name }}</option>
                                </select>
                            </div>

                            <div>
                                <label class="block text-[11px] font-semibold text-slate-500 mb-1">Mata Pelajaran</label>
                                <select
                                    v-model="filterForm.subject_id"
                                    class="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-800 focus:outline-none focus:border-indigo-500 focus:bg-white"
                                >
                                    <option value="">Semua Mapel</option>
                                    <option v-for="s in subjects" :key="s.id" :value="s.id">{{ s.name }}</option>
                                </select>
                            </div>

                            <div>
                                <label class="block text-[11px] font-semibold text-slate-500 mb-1">Dari Tanggal</label>
                                <input
                                    type="date"
                                    v-model="filterForm.date_from"
                                    class="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-800 focus:outline-none focus:border-indigo-500 focus:bg-white"
                                />
                            </div>

                            <div>
                                <label class="block text-[11px] font-semibold text-slate-500 mb-1">Sampai Tanggal</label>
                                <input
                                    type="date"
                                    v-model="filterForm.date_to"
                                    class="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-800 focus:outline-none focus:border-indigo-500 focus:bg-white"
                                />
                            </div>

                            <div>
                                <label class="block text-[11px] font-semibold text-slate-500 mb-1">Cari Materi / Kode TP</label>
                                <input
                                    type="text"
                                    v-model="filterForm.search"
                                    placeholder="Contoh: TP.10.1 atau SPLDV..."
                                    class="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-800 focus:outline-none focus:border-indigo-500 focus:bg-white"
                                />
                            </div>
                        </div>

                        <div class="flex items-center justify-end gap-2 pt-1">
                            <button
                                @click="resetFilters"
                                class="px-3.5 py-1.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 text-xs font-semibold transition"
                            >
                                Reset
                            </button>
                            <button
                                @click="applyFilters"
                                class="px-4 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold transition flex items-center gap-1.5 shadow-sm"
                            >
                                <svg class="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                                </svg>
                                <span>Terapkan Filter</span>
                            </button>
                        </div>
                    </div>

                    <!-- Tabel Data Jurnal Mengajar -->
                    <div class="rounded-2xl border border-slate-200/80 bg-white shadow-sm overflow-hidden print:border-black print:shadow-none">
                        <div class="overflow-x-auto">
                            <table class="w-full text-left text-xs text-slate-700 print:text-black">
                                <thead class="bg-slate-50 border-b border-slate-200 text-[11px] uppercase tracking-wider text-slate-500 print:bg-gray-100 print:text-black print:border-black">
                                    <tr>
                                        <th class="px-4 py-3 font-bold">Tgl, Jam & Pert.</th>
                                        <th class="px-4 py-3 font-bold">Kelas & Mapel</th>
                                        <th v-if="!isTeacherOnly" class="px-4 py-3 font-bold">Guru Pengajar</th>
                                        <th class="px-4 py-3 font-bold">CP / TP (ATP), Materi & Aktivitas</th>
                                        <th class="px-4 py-3 font-bold text-center">Presensi</th>
                                        <th class="px-4 py-3 font-bold text-center">Status & KKTP</th>
                                        <th class="px-4 py-3 font-bold text-center">Supervisi</th>
                                        <th class="no-print px-4 py-3 font-bold text-right">Aksi</th>
                                    </tr>
                                </thead>
                                <tbody class="divide-y divide-slate-100 print:divide-black">
                                    <tr
                                        v-for="j in journals.data"
                                        :key="j.id"
                                        class="hover:bg-slate-50/80 transition print:hover:bg-transparent align-top"
                                    >
                                        <!-- Tanggal & Pertemuan -->
                                        <td class="px-4 py-3.5 whitespace-nowrap">
                                            <div class="font-bold text-slate-900 print:text-black">{{ j.date_formatted }}</div>
                                            <div class="text-[11px] text-slate-500 print:text-gray-700 mt-0.5">{{ j.time_slot }}</div>
                                            <div class="mt-1 inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold bg-slate-100 text-slate-700 border border-slate-200 print:border-black">
                                                <span v-if="j.meeting_number">Pert. #{{ j.meeting_number }} • </span>
                                                <span>{{ j.jp_count || 2 }} JP</span>
                                            </div>
                                        </td>

                                        <!-- Kelas & Mapel -->
                                        <td class="px-4 py-3.5">
                                            <span class="px-2 py-0.5 rounded-md text-[11px] font-bold bg-indigo-50 border border-indigo-200 text-indigo-700 print:border-black print:text-black print:bg-white">
                                                {{ j.classroom_name }}
                                            </span>
                                            <div class="font-semibold text-slate-900 mt-1.5 print:text-black">{{ j.subject_name }}</div>
                                        </td>

                                        <!-- Guru Pengajar (Admin view) -->
                                        <td v-if="!isTeacherOnly" class="px-4 py-3.5 whitespace-nowrap">
                                            <div class="font-semibold text-slate-800 print:text-black">{{ j.teacher_name }}</div>
                                            <div v-if="j.status === 'pengganti'" class="text-[11px] text-purple-600 mt-0.5">
                                                Pengganti: {{ j.substitute_teacher_name || '-' }}
                                            </div>
                                        </td>

                                        <!-- CP / TP, Materi Pokok & Aktivitas -->
                                        <td class="px-4 py-3.5 max-w-md">
                                            <!-- Tag TP & CP Terkait -->
                                            <div v-if="j.objectives && j.objectives.length > 0" class="flex flex-wrap gap-1.5 mb-1.5">
                                                <span
                                                    v-for="obj in j.objectives"
                                                    :key="obj.id"
                                                    :title="obj.description"
                                                    class="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold bg-blue-50 text-blue-700 border border-blue-200 print:border-black print:text-black print:bg-white"
                                                >
                                                    <span>{{ obj.code }}</span>
                                                    <span v-if="obj.cp_phase" class="text-blue-500 print:text-black">(Fase {{ obj.cp_phase }})</span>
                                                </span>
                                            </div>

                                            <div class="font-bold text-slate-900 print:text-black">{{ j.topic_title }}</div>

                                            <div class="flex flex-wrap items-center gap-1.5 mt-1">
                                                <span class="px-2 py-0.5 rounded-md text-[10px] font-semibold bg-indigo-50 text-indigo-700 border border-indigo-100 print:border-gray-400 print:text-black">
                                                    {{ j.teaching_method }}
                                                </span>
                                                <span v-if="j.learning_material_title" class="px-2 py-0.5 rounded-md text-[10px] font-semibold bg-slate-100 text-slate-700 border border-slate-200">
                                                    Modul: {{ j.learning_material_title }}
                                                </span>
                                            </div>

                                            <p class="text-[11px] text-slate-600 line-clamp-2 mt-1.5 print:line-clamp-none print:text-black">{{ j.learning_activity }}</p>

                                            <p v-if="j.teacher_reflection" class="text-[10px] text-indigo-700 mt-1 bg-indigo-50/70 px-2 py-1 rounded border border-indigo-100 print:bg-white print:border-gray-400 print:text-black">
                                                <strong>Refleksi:</strong> {{ j.teacher_reflection }}
                                            </p>
                                            <p v-if="j.class_notes && j.class_notes !== '-'" class="text-[10px] text-amber-700 mt-1 italic print:text-gray-700">
                                                Catatan: {{ j.class_notes }}
                                            </p>
                                        </td>

                                        <!-- Presensi Siswa -->
                                        <td class="px-4 py-3.5 whitespace-nowrap text-center">
                                            <div class="flex items-center justify-center gap-1">
                                                <span class="px-1.5 py-0.5 rounded text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200" title="Hadir">
                                                    H: {{ j.attendance_present }}
                                                </span>
                                                <span class="px-1.5 py-0.5 rounded text-[10px] font-bold bg-blue-50 text-blue-700 border border-blue-200" title="Sakit">
                                                    S: {{ j.attendance_sick }}
                                                </span>
                                                <span class="px-1.5 py-0.5 rounded text-[10px] font-bold bg-amber-50 text-amber-700 border border-amber-200" title="Izin">
                                                    I: {{ j.attendance_permission }}
                                                </span>
                                                <span class="px-1.5 py-0.5 rounded text-[10px] font-bold bg-rose-50 text-rose-700 border border-rose-200" title="Alpa">
                                                    A: {{ j.attendance_absent }}
                                                </span>
                                            </div>
                                        </td>

                                        <!-- Status & KKTP -->
                                        <td class="px-4 py-3.5 whitespace-nowrap text-center space-y-1">
                                            <div>
                                                <span :class="['px-2.5 py-0.5 rounded-full text-[10px] font-bold border', getStatusBadge(j.status).class]">
                                                    {{ getStatusBadge(j.status).label }}
                                                </span>
                                            </div>
                                            <div v-if="j.assessment_type && j.assessment_type !== 'none'" class="text-[10px] text-slate-500">
                                                {{ getAssessmentLabel(j.assessment_type) }}
                                            </div>
                                            <div>
                                                <span :class="['px-2 py-0.5 rounded-md text-[10px] font-semibold border', getKktpBadge(j.kktp_status).class]">
                                                    {{ getKktpBadge(j.kktp_status).label }}
                                                </span>
                                            </div>
                                        </td>

                                        <!-- Supervisi Digital -->
                                        <td class="px-4 py-3.5 whitespace-nowrap text-center">
                                            <div v-if="j.is_verified">
                                                <span class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200 inline-flex items-center gap-1">
                                                    <svg class="w-3 h-3 text-emerald-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7" />
                                                    </svg>
                                                    <span>Verified</span>
                                                </span>
                                                <p class="text-[10px] text-slate-500 mt-0.5">{{ j.verified_by_name }}</p>
                                            </div>
                                            <div v-else>
                                                <button
                                                    v-if="!isTeacherOnly"
                                                    @click="verifyJournal(j)"
                                                    class="no-print px-2.5 py-1 rounded-lg text-[10px] font-bold bg-blue-50 hover:bg-blue-600 text-blue-700 hover:text-white border border-blue-200 transition"
                                                >
                                                    Verifikasi
                                                </button>
                                                <span v-else class="text-[10px] text-slate-400 italic">Menunggu</span>
                                            </div>
                                        </td>

                                        <!-- Aksi -->
                                        <td class="no-print px-4 py-3.5 whitespace-nowrap text-right">
                                            <div class="flex items-center justify-end gap-1">
                                                <button
                                                    @click="openDetailModal(j)"
                                                    class="p-1.5 rounded-lg text-slate-500 hover:text-indigo-700 hover:bg-indigo-50 transition"
                                                    title="Lihat Detail"
                                                >
                                                    <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                                                    </svg>
                                                </button>

                                                <button
                                                    @click="openEditModal(j)"
                                                    class="p-1.5 rounded-lg text-amber-600 hover:text-amber-700 hover:bg-amber-50 transition"
                                                    title="Edit Jurnal"
                                                >
                                                    <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                                                    </svg>
                                                </button>

                                                <button
                                                    @click="deleteJournal(j)"
                                                    class="p-1.5 rounded-lg text-rose-600 hover:text-rose-700 hover:bg-rose-50 transition"
                                                    title="Hapus Jurnal"
                                                >
                                                    <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                                    </svg>
                                                </button>
                                            </div>
                                        </td>
                                    </tr>

                                    <tr v-if="!journals.data || journals.data.length === 0">
                                        <td :colspan="isTeacherOnly ? 7 : 8" class="text-center py-12 text-slate-400">
                                            <div class="flex flex-col items-center justify-center gap-2">
                                                <svg class="w-10 h-10 text-slate-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                                                </svg>
                                                <p class="text-sm font-medium text-slate-500">Belum ada catatan jurnal mengajar yang sesuai filter.</p>
                                            </div>
                                        </td>
                                    </tr>
                                </tbody>
                            </table>
                        </div>

                        <!-- Pagination Links -->
                        <div v-if="journals.links && journals.links.length > 3" class="no-print p-4 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500 bg-slate-50/50">
                            <div>
                                Menampilkan {{ journals.from || 0 }} - {{ journals.to || 0 }} dari {{ journals.total || 0 }} catatan
                            </div>
                            <div class="flex items-center gap-1">
                                <Link
                                    v-for="(link, i) in journals.links"
                                    :key="i"
                                    :href="link.url || '#'"
                                    :class="[
                                        'px-2.5 py-1 rounded-lg text-xs transition',
                                        link.active ? 'bg-indigo-600 text-white font-bold shadow-sm' : 'hover:bg-slate-200 text-slate-600',
                                        !link.url ? 'opacity-40 cursor-not-allowed' : ''
                                    ]"
                                    v-html="link.label"
                                />
                            </div>
                        </div>
                    </div>
                </div>

                <!-- ================================================================ -->
                <!-- TAB 2: BANK CP, TP & ATP (KURIKULUM MERDEKA) -->
                <!-- ================================================================ -->
                <div v-show="activeTab === 'curriculum'" class="no-print space-y-6">
                    <!-- Filter Bank Kurikulum -->
                    <div class="p-4 rounded-2xl bg-white border border-slate-200/80 shadow-sm grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                        <div>
                            <label class="block text-[11px] font-semibold text-slate-500 mb-1">Mata Pelajaran</label>
                            <select
                                v-model="curriculumFilter.subject_id"
                                class="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-800 focus:outline-none focus:border-indigo-500 focus:bg-white"
                            >
                                <option value="">Semua Mata Pelajaran</option>
                                <option v-for="s in subjects" :key="s.id" :value="s.id">{{ s.name }} ({{ s.code }})</option>
                            </select>
                        </div>

                        <div>
                            <label class="block text-[11px] font-semibold text-slate-500 mb-1">Tingkat Kelas (Untuk ATP)</label>
                            <select
                                v-model="curriculumFilter.grade_level_id"
                                class="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-800 focus:outline-none focus:border-indigo-500 focus:bg-white"
                            >
                                <option value="">Semua Tingkat Kelas</option>
                                <option v-for="g in gradeLevels" :key="g.id" :value="g.id">{{ g.name }} (Fase {{ g.phase }})</option>
                            </select>
                        </div>

                        <div>
                            <label class="block text-[11px] font-semibold text-slate-500 mb-1">Semester</label>
                            <select
                                v-model="curriculumFilter.semester"
                                class="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-800 focus:outline-none focus:border-indigo-500 focus:bg-white"
                            >
                                <option value="">Semua Semester</option>
                                <option value="ganjil">Semester Ganjil</option>
                                <option value="genap">Semester Genap</option>
                            </select>
                        </div>

                        <div>
                            <label class="block text-[11px] font-semibold text-slate-500 mb-1">Fase CP</label>
                            <select
                                v-model="curriculumFilter.phase"
                                class="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-800 focus:outline-none focus:border-indigo-500 focus:bg-white"
                            >
                                <option value="">Semua Fase</option>
                                <option v-for="p in phases" :key="p" :value="p">Fase {{ p }}</option>
                            </select>
                        </div>
                    </div>

                    <!-- Bagian A: Capaian Pembelajaran (CP) -->
                    <div class="rounded-2xl bg-white border border-slate-200/80 shadow-sm p-5 space-y-4">
                        <div class="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
                            <div>
                                <h3 class="text-sm font-bold text-slate-900">1. Master Capaian Pembelajaran (CP)</h3>
                                <p class="text-xs text-slate-500">Input satu kali per Fase & Elemen agar otomatis terhubung saat menyusun TP dan mengisi jurnal</p>
                            </div>
                            <button
                                @click="openCreateOutcomeModal"
                                class="px-3 py-1.5 rounded-xl bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 text-xs font-bold transition"
                            >
                                + Tambah CP
                            </button>
                        </div>

                        <div v-if="filteredOutcomes.length === 0" class="text-center py-8 text-slate-400 text-xs border border-dashed border-slate-200 rounded-xl">
                            Belum ada Capaian Pembelajaran (CP) untuk filter ini. Klik <strong>"+ Tambah CP"</strong> untuk menambahkan.
                        </div>

                        <div v-else class="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                            <div
                                v-for="cp in filteredOutcomes"
                                :key="cp.id"
                                class="p-4 rounded-xl bg-slate-50 border border-slate-200 hover:border-indigo-300 transition flex flex-col justify-between gap-3"
                            >
                                <div class="space-y-1.5">
                                    <div class="flex items-center justify-between gap-2">
                                        <div class="flex items-center gap-1.5 flex-wrap">
                                            <span class="px-2 py-0.5 rounded-md text-[10px] font-bold bg-indigo-600 text-white">Fase {{ cp.phase }}</span>
                                            <span class="px-2 py-0.5 rounded-md text-[10px] font-bold bg-white border border-slate-200 text-slate-700">{{ cp.code }}</span>
                                            <span class="text-[11px] font-bold text-slate-800">{{ cp.subject_name }}</span>
                                        </div>
                                        <span class="text-[10px] font-semibold text-slate-500">{{ cp.objectives_count }} TP terkait</span>
                                    </div>
                                    <div class="text-xs font-bold text-indigo-700">Elemen: {{ cp.element }}</div>
                                    <p class="text-xs text-slate-600 leading-relaxed">{{ cp.description }}</p>
                                </div>
                                <div class="flex items-center justify-end gap-2 pt-2 border-t border-slate-200/70">
                                    <button @click="openEditOutcomeModal(cp)" class="text-[11px] font-bold text-amber-600 hover:text-amber-700">Edit</button>
                                    <button @click="deleteOutcome(cp)" class="text-[11px] font-bold text-rose-600 hover:text-rose-700">Hapus</button>
                                </div>
                            </div>
                        </div>
                    </div>

                    <!-- Bagian B: Alur Tujuan Pembelajaran (ATP / Daftar TP Terurut) -->
                    <div class="rounded-2xl bg-white border border-slate-200/80 shadow-sm p-5 space-y-4">
                        <div class="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
                            <div>
                                <h3 class="text-sm font-bold text-slate-900">2. Alur Tujuan Pembelajaran (ATP) & Daftar TP</h3>
                                <p class="text-xs text-slate-500">Daftar TP yang disusun berurutan otomatis menjadi ATP. Gunakan panah naik/turun untuk mengatur alur.</p>
                            </div>
                            <button
                                @click="openCreateObjectiveModal()"
                                class="px-3.5 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-sm transition"
                            >
                                + Tambah TP ke ATP
                            </button>
                        </div>

                        <div v-if="filteredObjectives.length === 0" class="text-center py-10 text-slate-400 text-xs border border-dashed border-slate-200 rounded-xl">
                            Belum ada Tujuan Pembelajaran (TP) pada filter ini. Klik <strong>"+ Tambah TP ke ATP"</strong> untuk menyusun ATP.
                        </div>

                        <div v-else class="space-y-2.5">
                            <div
                                v-for="(tp, idx) in filteredObjectives"
                                :key="tp.id"
                                class="p-4 rounded-xl bg-white border border-slate-200 hover:border-indigo-300 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                            >
                                <div class="flex items-start gap-3.5 flex-1 min-w-0">
                                    <div class="w-9 h-9 rounded-xl bg-indigo-50 border border-indigo-200 text-indigo-700 flex flex-col items-center justify-center shrink-0">
                                        <span class="text-[9px] uppercase font-bold leading-none">ATP</span>
                                        <span class="text-sm font-black leading-tight">#{{ tp.sequence_order }}</span>
                                    </div>

                                    <div class="space-y-1 flex-1 min-w-0">
                                        <div class="flex items-center gap-1.5 flex-wrap">
                                            <span class="px-2 py-0.5 rounded-md text-[11px] font-bold bg-blue-50 text-blue-700 border border-blue-200">{{ tp.code }}</span>
                                            <span class="px-2 py-0.5 rounded-md text-[10px] font-semibold bg-slate-100 text-slate-700">{{ tp.subject_name }}</span>
                                            <span class="px-2 py-0.5 rounded-md text-[10px] font-semibold bg-slate-100 text-slate-700">{{ tp.grade_level_name }} • {{ tp.semester === 'ganjil' ? 'Ganjil' : 'Genap' }}</span>
                                            <span v-if="tp.cp_code" class="px-2 py-0.5 rounded-md text-[10px] font-semibold bg-purple-50 text-purple-700 border border-purple-200">
                                                {{ tp.cp_code }} ({{ tp.cp_element }})
                                            </span>
                                        </div>
                                        <p class="text-xs font-semibold text-slate-900 leading-relaxed">{{ tp.description }}</p>
                                        <p v-if="tp.kktp_criteria" class="text-[11px] text-slate-500">
                                            <strong class="text-slate-700">KKTP:</strong> {{ tp.kktp_criteria }}
                                        </p>
                                    </div>
                                </div>

                                <div class="flex items-center justify-between sm:justify-end gap-3 shrink-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-slate-100">
                                    <div class="text-right">
                                        <div class="text-xs font-bold text-slate-800">{{ tp.realized_jp }} / {{ tp.jp_allocation }} JP</div>
                                        <div class="text-[10px]" :class="tp.taught_count > 0 ? 'text-emerald-600 font-semibold' : 'text-slate-400'">
                                            {{ tp.taught_count > 0 ? `Diajarkan ${tp.taught_count}x` : 'Belum diajarkan' }}
                                        </div>
                                    </div>

                                    <div class="flex items-center gap-1">
                                        <button
                                            @click="moveObjectiveOrder(idx, -1)"
                                            :disabled="idx === 0"
                                            class="p-1.5 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-100 disabled:opacity-30"
                                            title="Geser Naik di ATP"
                                        >
                                            ↑
                                        </button>
                                        <button
                                            @click="moveObjectiveOrder(idx, 1)"
                                            :disabled="idx === filteredObjectives.length - 1"
                                            class="p-1.5 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-100 disabled:opacity-30"
                                            title="Geser Turun di ATP"
                                        >
                                            ↓
                                        </button>
                                        <button @click="openEditObjectiveModal(tp)" class="px-2 py-1 rounded-lg text-[11px] font-bold text-amber-600 hover:bg-amber-50">Edit</button>
                                        <button @click="deleteObjective(tp)" class="px-2 py-1 rounded-lg text-[11px] font-bold text-rose-600 hover:bg-rose-50">Hapus</button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <!-- ================================================================ -->
                <!-- TAB 3: REKAP PROGRES KETERCAPAIAN ATP -->
                <!-- ================================================================ -->
                <div v-show="activeTab === 'progress'" class="no-print space-y-5">
                    <div class="rounded-2xl bg-white border border-slate-200/80 shadow-sm p-5">
                        <h3 class="text-sm font-bold text-slate-900">Monitoring Ketercapaian Alur Tujuan Pembelajaran (ATP)</h3>
                        <p class="text-xs text-slate-500 mt-0.5">Rekap otomatis berdasarkan jurnal mengajar yang telah menautkan TP/ATP.</p>

                        <div v-if="atpProgressSummary.length === 0" class="text-center py-12 text-slate-400 text-xs mt-4 border border-dashed border-slate-200 rounded-xl">
                            Belum ada data ATP yang disusun. Silakan buat CP & TP terlebih dahulu pada tab <strong>Bank CP, TP & ATP</strong>.
                        </div>

                        <div v-else class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mt-5">
                            <div
                                v-for="item in atpProgressSummary"
                                :key="item.key"
                                class="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-3"
                            >
                                <div class="flex items-start justify-between gap-2">
                                    <div>
                                        <span class="px-2 py-0.5 rounded-md text-[10px] font-bold bg-indigo-50 text-indigo-700 border border-indigo-200">
                                            {{ item.grade_level_name }} • {{ item.semester === 'ganjil' ? 'Ganjil' : 'Genap' }}
                                        </span>
                                        <h4 class="text-sm font-bold text-slate-900 mt-1.5">{{ item.subject_name }}</h4>
                                    </div>
                                    <span class="text-lg font-black text-indigo-600">{{ item.tp_percentage }}%</span>
                                </div>

                                <div class="space-y-1.5">
                                    <div class="flex justify-between text-[11px] text-slate-600">
                                        <span>TP Terlaksana</span>
                                        <span class="font-bold text-slate-900">{{ item.completed_tp }} / {{ item.total_tp }} TP</span>
                                    </div>
                                    <div class="w-full h-2 rounded-full bg-slate-200 overflow-hidden">
                                        <div
                                            class="h-full rounded-full bg-indigo-600 transition-all"
                                            :style="{ width: `${item.tp_percentage}%` }"
                                        ></div>
                                    </div>
                                </div>

                                <div class="space-y-1.5">
                                    <div class="flex justify-between text-[11px] text-slate-600">
                                        <span>Realisasi Jam Pelajaran</span>
                                        <span class="font-bold text-slate-900">{{ item.realized_jp }} / {{ item.target_jp }} JP</span>
                                    </div>
                                    <div class="w-full h-2 rounded-full bg-slate-200 overflow-hidden">
                                        <div
                                            class="h-full rounded-full bg-emerald-500 transition-all"
                                            :style="{ width: `${item.jp_percentage}%` }"
                                        ></div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <!-- Tanda Tangan Cetak Khusus Print -->
                <div class="only-print mt-10 pt-4 grid grid-cols-2 text-center text-xs text-black">
                    <div>
                        <p>Mengetahui,</p>
                        <p class="font-bold">Kepala Sekolah / Waka Kurikulum</p>
                        <div class="h-20"></div>
                        <p class="font-bold underline">( .................................................. )</p>
                        <p class="text-[10px] text-gray-600">NIP. ..........................................</p>
                    </div>
                    <div>
                        <p>Dibuat Oleh,</p>
                        <p class="font-bold">Guru Mata Pelajaran</p>
                        <div class="h-20"></div>
                        <p class="font-bold underline">( .................................................. )</p>
                        <p class="text-[10px] text-gray-600">NIP. ..........................................</p>
                    </div>
                </div>
            </main>
        </div>
    </div>

    <!-- ======================================================== -->
    <!-- MODAL TAMBAH / EDIT JURNAL MENGAJAR -->
    <!-- ======================================================== -->
    <div
        v-if="showModal"
        class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm overflow-y-auto"
    >
        <div class="relative w-full max-w-3xl rounded-2xl bg-white border border-slate-200 shadow-2xl p-6 text-slate-800 my-8 max-h-[92vh] overflow-y-auto">
            <div class="flex items-center justify-between pb-4 border-b border-slate-100">
                <div class="flex items-center gap-2.5">
                    <div class="p-2 rounded-xl bg-indigo-50 text-indigo-600 border border-indigo-100">
                        <svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                        </svg>
                    </div>
                    <div>
                        <h3 class="text-base font-bold text-slate-900">
                            {{ isEditing ? 'Edit Catatan Jurnal Mengajar' : 'Catat Jurnal Mengajar Harian' }}
                        </h3>
                        <p class="text-xs text-slate-500">Pilih TP dari ATP agar Capaian Pembelajaran (CP) terhubung otomatis</p>
                    </div>
                </div>
                <button
                    @click="showModal = false"
                    class="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition"
                >
                    <svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
                    </svg>
                </button>
            </div>

            <form @submit.prevent="submitJournal" class="space-y-4 mt-4">
                <!-- Baris 1: Tanggal, Jam, Pertemuan Ke & JP -->
                <div class="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    <div>
                        <label class="block text-xs font-semibold text-slate-700 mb-1">Tanggal KBM *</label>
                        <input
                            type="date"
                            v-model="form.date"
                            required
                            class="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-indigo-500"
                        />
                        <div v-if="form.errors.date" class="text-rose-600 text-[11px] mt-1">{{ form.errors.date }}</div>
                    </div>

                    <div>
                        <label class="block text-xs font-semibold text-slate-700 mb-1">Jam Ke / Waktu</label>
                        <input
                            type="text"
                            v-model="form.time_slot"
                            placeholder="Jam 1-2 (07:15)"
                            class="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-indigo-500"
                        />
                    </div>

                    <div>
                        <label class="block text-xs font-semibold text-slate-700 mb-1">Pertemuan Ke-</label>
                        <input
                            type="number"
                            min="1"
                            v-model="form.meeting_number"
                            class="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-indigo-500"
                        />
                    </div>

                    <div>
                        <label class="block text-xs font-semibold text-slate-700 mb-1">Jumlah JP</label>
                        <input
                            type="number"
                            min="1"
                            max="20"
                            v-model="form.jp_count"
                            class="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-indigo-500"
                        />
                    </div>
                </div>

                <!-- Baris 2: Kelas & Mapel -->
                <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                        <label class="block text-xs font-semibold text-slate-700 mb-1">Kelas (Rombel) *</label>
                        <select
                            v-model="form.classroom_id"
                            required
                            class="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-indigo-500"
                        >
                            <option value="" disabled>{{ classrooms.length === 0 ? 'Belum ada rombel yang diampu' : 'Pilih Kelas' }}</option>
                            <option v-for="c in classrooms" :key="c.id" :value="c.id">{{ c.name }} ({{ c.grade_level_name }} • Fase {{ c.phase }})</option>
                        </select>
                        <div v-if="form.errors.classroom_id" class="text-rose-600 text-[11px] mt-1">{{ form.errors.classroom_id }}</div>
                    </div>

                    <div>
                        <label class="block text-xs font-semibold text-slate-700 mb-1">Mata Pelajaran *</label>
                        <select
                            v-model="form.subject_id"
                            required
                            class="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-indigo-500"
                        >
                            <option value="" disabled>{{ availableSubjects.length === 0 ? 'Belum ada mapel yang diampu' : 'Pilih Mata Pelajaran' }}</option>
                            <option v-for="s in availableSubjects" :key="s.id" :value="s.id">{{ s.name }} ({{ s.code }})</option>
                        </select>
                        <div v-if="form.errors.subject_id" class="text-rose-600 text-[11px] mt-1">{{ form.errors.subject_id }}</div>
                    </div>
                </div>

                <!-- Baris 3: Pemetaan Tujuan Pembelajaran (TP/ATP) & CP Otomatis -->
                <div class="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2.5">
                    <div class="flex flex-wrap items-center justify-between gap-2">
                        <div>
                            <label class="block text-xs font-bold text-slate-800">Pemetaan Tujuan Pembelajaran (TP / ATP)</label>
                            <p class="text-[11px] text-slate-500">Centang TP yang diajarkan hari ini; CP & Elemen akan otomatis terhubung.</p>
                        </div>
                        <div class="flex items-center gap-2">
                            <label class="inline-flex items-center gap-1 text-[11px] text-slate-600 cursor-pointer">
                                <input type="checkbox" v-model="showAllObjectivesInModal" class="rounded border-slate-300 text-indigo-600" />
                                <span>Semua tingkat</span>
                            </label>
                            <button
                                v-if="form.subject_id"
                                type="button"
                                @click="openCreateObjectiveModal(form.subject_id, selectedClassroom?.grade_level_id || null)"
                                class="px-2.5 py-1 rounded-lg bg-white border border-indigo-200 text-indigo-700 hover:bg-indigo-50 text-[11px] font-bold transition"
                            >
                                + TP Baru
                            </button>
                        </div>
                    </div>

                    <div v-if="!form.subject_id" class="text-xs text-slate-400 italic py-2">
                        Pilih Kelas dan Mata Pelajaran terlebih dahulu untuk melihat daftar TP/ATP.
                    </div>
                    <div v-else-if="modalObjectives.length === 0" class="text-xs text-slate-500 py-2 bg-white px-3 rounded-lg border border-dashed border-slate-300">
                        Belum ada TP di ATP untuk mapel & tingkat ini. Anda tetap dapat menulis topik langsung di kolom Materi Pokok di bawah, atau klik <strong>"+ TP Baru"</strong>.
                    </div>
                    <div v-else class="max-h-40 overflow-y-auto space-y-1.5 pr-1">
                        <label
                            v-for="tp in modalObjectives"
                            :key="tp.id"
                            @click.prevent="toggleObjectiveSelection(tp)"
                            :class="[
                                'flex items-start gap-2.5 p-2.5 rounded-lg border text-xs cursor-pointer transition',
                                form.learning_objective_ids.includes(tp.id)
                                    ? 'bg-indigo-50 border-indigo-300 text-slate-900'
                                    : 'bg-white border-slate-200 hover:border-slate-300 text-slate-700'
                            ]"
                        >
                            <input
                                type="checkbox"
                                :checked="form.learning_objective_ids.includes(tp.id)"
                                class="mt-0.5 rounded border-slate-300 text-indigo-600 pointer-events-none"
                            />
                            <div class="flex-1 min-w-0">
                                <div class="flex items-center gap-1.5 flex-wrap">
                                    <span class="font-bold text-indigo-700">#{{ tp.sequence_order }} • {{ tp.code }}</span>
                                    <span class="text-[10px] text-slate-500">({{ tp.semester === 'ganjil' ? 'Ganjil' : 'Genap' }} • {{ tp.jp_allocation }} JP)</span>
                                    <span v-if="tp.cp_code" class="text-[10px] px-1.5 py-0.2 rounded bg-purple-50 text-purple-700 border border-purple-200">{{ tp.cp_code }}</span>
                                </div>
                                <div class="text-[11px] leading-snug mt-0.5">{{ tp.description }}</div>
                            </div>
                        </label>
                    </div>

                    <!-- Preview CP Terkait -->
                    <div v-if="selectedOutcomesPreview.length > 0" class="pt-2 border-t border-slate-200 space-y-1">
                        <div class="text-[10px] font-bold uppercase tracking-wider text-purple-700">Capaian Pembelajaran (CP) Terhubung:</div>
                        <div v-for="cp in selectedOutcomesPreview" :key="cp.code" class="text-[11px] bg-white p-2 rounded-lg border border-purple-200 text-slate-700">
                            <strong class="text-purple-700">{{ cp.code }} (Fase {{ cp.phase }} - {{ cp.element }}):</strong> {{ cp.description }}
                        </div>
                    </div>
                </div>

                <!-- Baris 4: Guru Pengajar & Status -->
                <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div v-if="!isTeacherOnly">
                        <label class="block text-xs font-semibold text-slate-700 mb-1">Guru Pengajar</label>
                        <select
                            v-model="form.teacher_user_id"
                            class="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-indigo-500"
                        >
                            <option v-for="t in teachers" :key="t.id" :value="t.id">{{ t.name }}</option>
                        </select>
                    </div>

                    <div :class="isTeacherOnly ? 'sm:col-span-2' : ''">
                        <label class="block text-xs font-semibold text-slate-700 mb-1">Status Pelaksanaan KBM *</label>
                        <select
                            v-model="form.status"
                            required
                            class="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-indigo-500"
                        >
                            <option value="terlaksana">Terlaksana (Tatap Muka Langsung)</option>
                            <option value="daring">Pembelajaran Jarak Jauh (Daring / LMS)</option>
                            <option value="tugas_mandiri">Penugasan Mandiri Terstruktur</option>
                            <option value="pengganti">Diisi Guru Pengganti / Piket</option>
                        </select>
                    </div>
                </div>

                <div v-if="form.status === 'pengganti'">
                    <label class="block text-xs font-semibold text-purple-700 mb-1">Nama Guru Pengganti / Guru Piket</label>
                    <input
                        type="text"
                        v-model="form.substitute_teacher_name"
                        placeholder="Nama guru yang menggantikan..."
                        class="w-full bg-white border border-purple-300 rounded-xl px-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-purple-500"
                    />
                </div>

                <!-- Materi Pokok & Tautan Modul Ajar -->
                <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div class="sm:col-span-2">
                        <label class="block text-xs font-semibold text-slate-700 mb-1">Materi Pokok / Topik Pertemuan *</label>
                        <input
                            type="text"
                            v-model="form.topic_title"
                            required
                            placeholder="Contoh: Persamaan Linier Dua Variabel - Metode Eliminasi"
                            class="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-indigo-500"
                        />
                        <div v-if="form.errors.topic_title" class="text-rose-600 text-[11px] mt-1">{{ form.errors.topic_title }}</div>
                    </div>

                    <div>
                        <label class="block text-xs font-semibold text-slate-700 mb-1">Tautkan Modul Ajar LMS</label>
                        <select
                            v-model="form.learning_material_id"
                            class="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-indigo-500"
                        >
                            <option value="">-- Opsional --</option>
                            <option v-for="m in availableMaterials" :key="m.id" :value="m.id">{{ m.title }}</option>
                        </select>
                    </div>
                </div>

                <!-- Metode Pembelajaran -->
                <div>
                    <div class="flex items-center justify-between mb-1">
                        <label class="block text-xs font-semibold text-slate-700">Metode & Model Pembelajaran *</label>
                        <span class="text-[10px] text-slate-400">Pilih chip atau ketik sendiri</span>
                    </div>
                    <input
                        type="text"
                        v-model="form.teaching_method"
                        required
                        class="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-indigo-500 mb-1.5"
                    />
                    <div class="flex flex-wrap gap-1.5">
                        <button
                            v-for="m in methodSuggestions"
                            :key="m"
                            type="button"
                            @click="selectMethod(m)"
                            class="px-2.5 py-1 rounded-lg text-[10px] font-medium bg-slate-100 hover:bg-indigo-50 text-slate-700 hover:text-indigo-700 border border-slate-200 transition"
                        >
                            + {{ m }}
                        </button>
                    </div>
                </div>

                <!-- Uraian Aktivitas Belajar -->
                <div>
                    <label class="block text-xs font-semibold text-slate-700 mb-1">Uraian Aktivitas Belajar & Skenario KBM *</label>
                    <textarea
                        v-model="form.learning_activity"
                        required
                        rows="3"
                        placeholder="Deskripsikan pendahuluan, kegiatan inti, diskusi/praktikum, dan penutupan..."
                        class="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-indigo-500"
                    ></textarea>
                    <div v-if="form.errors.learning_activity" class="text-rose-600 text-[11px] mt-1">{{ form.errors.learning_activity }}</div>
                </div>

                <!-- Asesmen, KKTP & Refleksi -->
                <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                        <label class="block text-xs font-semibold text-slate-700 mb-1">Asesmen pada Pertemuan Ini</label>
                        <select
                            v-model="form.assessment_type"
                            class="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-indigo-500"
                        >
                            <option value="none">Tidak Ada Asesmen Khusus</option>
                            <option value="diagnostik">Asesmen Diagnostik (Awal)</option>
                            <option value="formatif">Asesmen Formatif (Observasi / Kuis / LKPD)</option>
                            <option value="sumatif">Asesmen Sumatif (Lingkup Materi)</option>
                        </select>
                    </div>

                    <div>
                        <label class="block text-xs font-semibold text-slate-700 mb-1">Status Ketercapaian KKTP Kelas</label>
                        <select
                            v-model="form.kktp_status"
                            class="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-indigo-500"
                        >
                            <option value="tuntas">Tuntas Mayoritas Siswa (&ge; 75%)</option>
                            <option value="perlu_pendampingan">Perlu Penguatan Materi Selanjutnya</option>
                            <option value="remedial">Perlu Remedial / Pengulangan</option>
                        </select>
                    </div>
                </div>

                <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                        <label class="block text-xs font-semibold text-slate-700 mb-1">Refleksi Guru (Opsional)</label>
                        <textarea
                            v-model="form.teacher_reflection"
                            rows="2"
                            placeholder="Hal yang berjalan baik & rencana perbaikan pertemuan berikutnya..."
                            class="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-indigo-500"
                        ></textarea>
                    </div>

                    <div>
                        <label class="block text-xs font-semibold text-slate-700 mb-1">Catatan Hambatan / Kejadian Kelas</label>
                        <textarea
                            v-model="form.class_notes"
                            rows="2"
                            placeholder="Siswa perlu bimbingan khusus, kendala sarana, dll..."
                            class="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-indigo-500"
                        ></textarea>
                    </div>
                </div>

                <!-- Ringkasan Presensi Siswa -->
                <div class="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
                    <div class="flex items-center justify-between mb-2">
                        <label class="block text-xs font-bold text-slate-700">Ringkasan Kehadiran Siswa Saat Jam Ini</label>
                        <button
                            v-if="form.classroom_id"
                            type="button"
                            @click="applyAttendanceForClassroom(form.classroom_id)"
                            class="text-[11px] font-semibold text-indigo-600 hover:underline"
                        >
                            Tarik Ulang Presensi Kelas
                        </button>
                    </div>
                    <div class="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-center">
                        <div class="p-2 rounded-lg bg-emerald-50 border border-emerald-200">
                            <span class="text-[11px] text-emerald-700 font-semibold block">Hadir (H)</span>
                            <input type="number" min="0" v-model="form.attendance_present" class="w-full bg-transparent text-center font-bold text-sm text-emerald-800 focus:outline-none" />
                        </div>
                        <div class="p-2 rounded-lg bg-blue-50 border border-blue-200">
                            <span class="text-[11px] text-blue-700 font-semibold block">Sakit (S)</span>
                            <input type="number" min="0" v-model="form.attendance_sick" class="w-full bg-transparent text-center font-bold text-sm text-blue-800 focus:outline-none" />
                        </div>
                        <div class="p-2 rounded-lg bg-amber-50 border border-amber-200">
                            <span class="text-[11px] text-amber-700 font-semibold block">Izin (I)</span>
                            <input type="number" min="0" v-model="form.attendance_permission" class="w-full bg-transparent text-center font-bold text-sm text-amber-800 focus:outline-none" />
                        </div>
                        <div class="p-2 rounded-lg bg-rose-50 border border-rose-200">
                            <span class="text-[11px] text-rose-700 font-semibold block">Alpa (A)</span>
                            <input type="number" min="0" v-model="form.attendance_absent" class="w-full bg-transparent text-center font-bold text-sm text-rose-800 focus:outline-none" />
                        </div>
                    </div>
                </div>

                <!-- Footer Buttons -->
                <div class="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
                    <button type="button" @click="showModal = false" class="px-4 py-2 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-600 text-xs font-semibold transition">
                        Batal
                    </button>
                    <button
                        type="submit"
                        :disabled="form.processing"
                        class="px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-sm transition disabled:opacity-50"
                    >
                        {{ form.processing ? 'Menyimpan...' : (isEditing ? 'Perbarui Jurnal' : 'Simpan Jurnal') }}
                    </button>
                </div>
            </form>
        </div>
    </div>

    <!-- ======================================================== -->
    <!-- MODAL DETAIL JURNAL MENGAJAR -->
    <!-- ======================================================== -->
    <div
        v-if="showDetailModal && detailItem"
        class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm overflow-y-auto"
    >
        <div class="relative w-full max-w-xl rounded-2xl bg-white border border-slate-200 shadow-2xl p-6 text-slate-800 max-h-[90vh] overflow-y-auto">
            <div class="flex items-center justify-between pb-4 border-b border-slate-100">
                <div>
                    <span class="text-xs text-indigo-600 font-bold uppercase tracking-wider">Detail Jurnal Mengajar</span>
                    <h3 class="text-base font-bold text-slate-900 mt-0.5">{{ detailItem.topic_title }}</h3>
                </div>
                <button @click="showDetailModal = false" class="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition">
                    <svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
                    </svg>
                </button>
            </div>

            <div class="space-y-4 text-xs mt-4">
                <div class="grid grid-cols-2 gap-3 p-3.5 rounded-xl bg-slate-50 border border-slate-200">
                    <div>
                        <span class="text-slate-500 block">Tanggal & Waktu</span>
                        <span class="font-bold text-slate-900">{{ detailItem.date_formatted }} ({{ detailItem.time_slot }})</span>
                    </div>
                    <div>
                        <span class="text-slate-500 block">Pertemuan & JP</span>
                        <span class="font-bold text-slate-900">Pertemuan #{{ detailItem.meeting_number || '-' }} • {{ detailItem.jp_count || 2 }} JP</span>
                    </div>
                    <div>
                        <span class="text-slate-500 block">Kelas & Mapel</span>
                        <span class="font-bold text-slate-900">{{ detailItem.classroom_name }} — {{ detailItem.subject_name }}</span>
                    </div>
                    <div>
                        <span class="text-slate-500 block">Guru Pengajar</span>
                        <span class="font-bold text-slate-900">{{ detailItem.teacher_name }}</span>
                    </div>
                </div>

                <!-- CP & TP Terkait -->
                <div v-if="detailItem.objectives && detailItem.objectives.length > 0" class="space-y-2">
                    <span class="text-slate-500 font-bold block">Tujuan Pembelajaran (TP/ATP) & CP Terkait</span>
                    <div v-for="obj in detailItem.objectives" :key="obj.id" class="p-3 rounded-xl bg-blue-50/70 border border-blue-200 space-y-1">
                        <div class="flex items-center gap-2">
                            <span class="px-2 py-0.5 rounded bg-blue-600 text-white font-bold text-[10px]">{{ obj.code }}</span>
                            <span v-if="obj.cp_code" class="text-[11px] font-semibold text-purple-700">{{ obj.cp_code }} (Fase {{ obj.cp_phase }} - {{ obj.cp_element }})</span>
                        </div>
                        <p class="text-slate-800 font-medium">{{ obj.description }}</p>
                    </div>
                </div>

                <div class="flex flex-wrap items-center gap-2">
                    <span class="px-2.5 py-1 rounded-lg text-xs bg-indigo-50 text-indigo-700 border border-indigo-200 font-semibold">
                        {{ detailItem.teaching_method }}
                    </span>
                    <span class="px-2.5 py-1 rounded-lg text-xs bg-slate-100 text-slate-700 border border-slate-200 font-semibold">
                        {{ getAssessmentLabel(detailItem.assessment_type) }}
                    </span>
                    <span :class="['px-2.5 py-1 rounded-lg text-xs font-semibold border', getKktpBadge(detailItem.kktp_status).class]">
                        {{ getKktpBadge(detailItem.kktp_status).label }}
                    </span>
                </div>

                <div>
                    <span class="text-slate-500 font-bold block mb-1">Uraian Aktivitas Pembelajaran</span>
                    <p class="p-3 rounded-xl bg-slate-50 border border-slate-200 text-slate-700 leading-relaxed whitespace-pre-line">
                        {{ detailItem.learning_activity }}
                    </p>
                </div>

                <div v-if="detailItem.teacher_reflection">
                    <span class="text-slate-500 font-bold block mb-1">Refleksi Guru</span>
                    <p class="p-3 rounded-xl bg-indigo-50 border border-indigo-200 text-indigo-900 whitespace-pre-line">
                        {{ detailItem.teacher_reflection }}
                    </p>
                </div>

                <div v-if="detailItem.class_notes && detailItem.class_notes !== '-'">
                    <span class="text-slate-500 font-bold block mb-1">Catatan Kelas / Tindak Lanjut</span>
                    <p class="p-3 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 italic whitespace-pre-line">
                        {{ detailItem.class_notes }}
                    </p>
                </div>

                <div class="p-3.5 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between">
                    <div>
                        <span class="text-slate-500 block mb-1">Ringkasan Presensi Siswa</span>
                        <div class="flex items-center gap-2.5">
                            <span class="text-emerald-700 font-bold">Hadir: {{ detailItem.attendance_present }}</span>
                            <span class="text-blue-700 font-bold">Sakit: {{ detailItem.attendance_sick }}</span>
                            <span class="text-amber-700 font-bold">Izin: {{ detailItem.attendance_permission }}</span>
                            <span class="text-rose-700 font-bold">Alpa: {{ detailItem.attendance_absent }}</span>
                        </div>
                    </div>
                    <span :class="['px-2.5 py-0.5 rounded-full text-xs font-bold border', getStatusBadge(detailItem.status).class]">
                        {{ getStatusBadge(detailItem.status).label }}
                    </span>
                </div>

                <!-- Status Supervisi -->
                <div class="p-3.5 rounded-xl border" :class="detailItem.is_verified ? 'bg-emerald-50 border-emerald-200' : 'bg-slate-50 border-slate-200'">
                    <div class="flex items-center justify-between">
                        <div>
                            <span class="text-slate-500 block font-semibold">Status Supervisi Akademik</span>
                            <span v-if="detailItem.is_verified" class="text-emerald-700 font-bold flex items-center gap-1 mt-0.5">
                                Diverifikasi oleh {{ detailItem.verified_by_name }} ({{ detailItem.verified_at }})
                            </span>
                            <span v-else class="text-slate-400 italic mt-0.5 block">Belum diverifikasi supervisi</span>
                        </div>
                        <button
                            v-if="!detailItem.is_verified && !isTeacherOnly"
                            @click="verifyJournal(detailItem); showDetailModal = false;"
                            class="px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-bold transition"
                        >
                            Verifikasi Sekarang
                        </button>
                    </div>
                </div>
            </div>

            <div class="mt-5 flex justify-end">
                <button @click="showDetailModal = false" class="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition">
                    Tutup
                </button>
            </div>
        </div>
    </div>

    <!-- ======================================================== -->
    <!-- MODAL TAMBAH / EDIT CAPAIAN PEMBELAJARAN (CP) -->
    <!-- ======================================================== -->
    <div v-if="showOutcomeModal" class="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm">
        <div class="w-full max-w-lg rounded-2xl bg-white border border-slate-200 shadow-2xl p-6 text-slate-800">
            <h3 class="text-base font-bold text-slate-900 pb-3 border-b border-slate-100">
                {{ isEditingOutcome ? 'Edit Capaian Pembelajaran (CP)' : 'Tambah Capaian Pembelajaran (CP)' }}
            </h3>
            <form @submit.prevent="submitOutcome" class="space-y-3.5 mt-4 text-xs">
                <div class="grid grid-cols-2 gap-3">
                    <div>
                        <label class="block font-semibold text-slate-700 mb-1">Mata Pelajaran *</label>
                        <select v-model="outcomeForm.subject_id" required class="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-slate-900">
                            <option v-for="s in subjects" :key="s.id" :value="s.id">{{ s.name }}</option>
                        </select>
                    </div>
                    <div>
                        <label class="block font-semibold text-slate-700 mb-1">Fase Kurikulum *</label>
                        <select v-model="outcomeForm.phase" required class="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-slate-900">
                            <option v-for="p in phases" :key="p" :value="p">Fase {{ p }}</option>
                        </select>
                    </div>
                </div>

                <div class="grid grid-cols-2 gap-3">
                    <div>
                        <label class="block font-semibold text-slate-700 mb-1">Kode CP *</label>
                        <input type="text" v-model="outcomeForm.code" required placeholder="Contoh: CP-E-01" class="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-slate-900" />
                    </div>
                    <div>
                        <label class="block font-semibold text-slate-700 mb-1">Elemen CP *</label>
                        <input type="text" v-model="outcomeForm.element" required placeholder="Contoh: Aljabar & Fungsi" class="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-slate-900" />
                    </div>
                </div>

                <div>
                    <label class="block font-semibold text-slate-700 mb-1">Rumusan Capaian Pembelajaran *</label>
                    <textarea v-model="outcomeForm.description" required rows="4" placeholder="Salin atau tulis rumusan CP dari BSKAP..." class="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-slate-900"></textarea>
                </div>

                <div class="flex justify-end gap-2 pt-3 border-t border-slate-100">
                    <button type="button" @click="showOutcomeModal = false" class="px-4 py-2 rounded-xl border border-slate-200 text-slate-600 font-semibold">Batal</button>
                    <button type="submit" :disabled="outcomeForm.processing" class="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold">
                        {{ outcomeForm.processing ? 'Menyimpan...' : 'Simpan CP' }}
                    </button>
                </div>
            </form>
        </div>
    </div>

    <!-- ======================================================== -->
    <!-- MODAL TAMBAH / EDIT TUJUAN PEMBELAJARAN (TP / ATP) -->
    <!-- ======================================================== -->
    <div v-if="showObjectiveModal" class="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm overflow-y-auto">
        <div class="w-full max-w-lg rounded-2xl bg-white border border-slate-200 shadow-2xl p-6 text-slate-800 my-8">
            <h3 class="text-base font-bold text-slate-900 pb-3 border-b border-slate-100">
                {{ isEditingObjective ? 'Edit Tujuan Pembelajaran (TP/ATP)' : 'Tambah Tujuan Pembelajaran (TP) ke ATP' }}
            </h3>
            <form @submit.prevent="submitObjective" class="space-y-3.5 mt-4 text-xs">
                <div class="grid grid-cols-2 gap-3">
                    <div>
                        <label class="block font-semibold text-slate-700 mb-1">Mata Pelajaran *</label>
                        <select v-model="objectiveForm.subject_id" required class="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-slate-900">
                            <option v-for="s in subjects" :key="s.id" :value="s.id">{{ s.name }}</option>
                        </select>
                    </div>
                    <div>
                        <label class="block font-semibold text-slate-700 mb-1">Tingkat Kelas</label>
                        <select v-model="objectiveForm.grade_level_id" class="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-slate-900">
                            <option value="">Semua Tingkat</option>
                            <option v-for="g in gradeLevels" :key="g.id" :value="g.id">{{ g.name }} (Fase {{ g.phase }})</option>
                        </select>
                    </div>
                </div>

                <div class="grid grid-cols-3 gap-3">
                    <div>
                        <label class="block font-semibold text-slate-700 mb-1">Semester *</label>
                        <select v-model="objectiveForm.semester" required class="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-slate-900">
                            <option value="ganjil">Ganjil</option>
                            <option value="genap">Genap</option>
                        </select>
                    </div>
                    <div>
                        <label class="block font-semibold text-slate-700 mb-1">Kode TP *</label>
                        <input type="text" v-model="objectiveForm.code" required placeholder="TP.10.1" class="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-slate-900" />
                    </div>
                    <div>
                        <label class="block font-semibold text-slate-700 mb-1">Alokasi JP *</label>
                        <input type="number" min="1" max="100" v-model="objectiveForm.jp_allocation" required class="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-slate-900" />
                    </div>
                </div>

                <div>
                    <label class="block font-semibold text-slate-700 mb-1">Tautkan ke Capaian Pembelajaran (CP)</label>
                    <select v-model="objectiveForm.curriculum_outcome_id" class="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-slate-900">
                        <option value="">-- Opsional (Pilih CP Induk) --</option>
                        <option v-for="cp in outcomesForObjectiveForm" :key="cp.id" :value="cp.id">
                            {{ cp.code }} (Fase {{ cp.phase }} • {{ cp.element }})
                        </option>
                    </select>
                </div>

                <div>
                    <label class="block font-semibold text-slate-700 mb-1">Rumusan Tujuan Pembelajaran (TP) *</label>
                    <textarea v-model="objectiveForm.description" required rows="3" placeholder="Contoh: Peserta didik mampu menyelesaikan sistem persamaan linier dua variabel..." class="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-slate-900"></textarea>
                </div>

                <div class="grid grid-cols-3 gap-3">
                    <div class="col-span-2">
                        <label class="block font-semibold text-slate-700 mb-1">Kriteria Ketercapaian (KKTP) (Opsional)</label>
                        <input type="text" v-model="objectiveForm.kktp_criteria" placeholder="Contoh: Tepat menyelesaikan min. 3 dari 4 soal" class="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-slate-900" />
                    </div>
                    <div>
                        <label class="block font-semibold text-slate-700 mb-1">Urutan ATP</label>
                        <input type="number" min="1" v-model="objectiveForm.sequence_order" placeholder="Otomatis" class="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-slate-900" />
                    </div>
                </div>

                <div class="flex justify-end gap-2 pt-3 border-t border-slate-100">
                    <button type="button" @click="showObjectiveModal = false" class="px-4 py-2 rounded-xl border border-slate-200 text-slate-600 font-semibold">Batal</button>
                    <button type="submit" :disabled="objectiveForm.processing" class="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold">
                        {{ objectiveForm.processing ? 'Menyimpan...' : 'Simpan TP / ATP' }}
                    </button>
                </div>
            </form>
        </div>
    </div>
</template>

<style>
@media print {
    .no-print {
        display: none !important;
    }
    .only-print {
        display: block !important;
    }
    body {
        background-color: #ffffff !important;
        color: #000000 !important;
    }
}
@media screen {
    .only-print {
        display: none !important;
    }
}
</style>
