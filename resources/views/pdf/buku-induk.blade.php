<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <title>Buku Induk Siswa - {{ $student->full_name }}</title>
    <style>
        @page { margin: 15mm 15mm; }
        body { font-family: DejaVu Sans, sans-serif; font-size: 9.5px; color: #0f172a; line-height: 1.4; }
        .kop { border-bottom: 3px double #0f172a; padding-bottom: 8px; margin-bottom: 12px; text-align: center; }
        .kop h1 { font-size: 14px; margin: 0 0 2px; text-transform: uppercase; letter-spacing: 0.4px; }
        .kop .unit { font-size: 10px; font-weight: bold; text-transform: uppercase; color: #334155; }
        .kop p { font-size: 8.5px; margin: 2px 0 0; color: #475569; }
        .doc-title { text-align: center; margin: 10px 0 12px; }
        .doc-title h2 { font-size: 12px; margin: 0; text-transform: uppercase; text-decoration: underline; }
        .doc-title p { font-size: 9px; margin: 2px 0 0; color: #475569; }
        .layout-top { width: 100%; border-collapse: collapse; margin-bottom: 10px; }
        .layout-top td { vertical-align: top; }
        .photo-box { width: 92px; height: 118px; border: 1px solid #94a3b8; text-align: center; background: #f8fafc; padding: 3px; }
        .photo-box img { width: 86px; height: 112px; object-fit: cover; }
        .photo-placeholder { padding-top: 44px; font-size: 8px; color: #64748b; }
        .sec-title { background: #e2e8f0; padding: 4px 8px; font-weight: bold; font-size: 9.5px; text-transform: uppercase; margin: 10px 0 5px; border-left: 3px solid #1e293b; }
        table.bio { width: 100%; border-collapse: collapse; }
        table.bio td { padding: 2.5px 4px; vertical-align: top; }
        table.bio td.lbl { width: 31%; color: #334155; }
        table.bio td.sep { width: 2%; }
        table.data { width: 100%; border-collapse: collapse; margin-top: 4px; margin-bottom: 8px; }
        table.data th, table.data td { border: 1px solid #94a3b8; padding: 3.5px 5px; font-size: 8.5px; }
        table.data th { background: #f1f5f9; text-transform: uppercase; text-align: left; }
        table.data td.c, table.data th.c { text-align: center; }
        .sign-table { width: 100%; margin-top: 18px; border-collapse: collapse; }
        .sign-table td { width: 50%; text-align: center; vertical-align: top; font-size: 9px; }
        .sign-space { height: 52px; }
        .footer { margin-top: 12px; font-size: 8px; color: #64748b; text-align: right; border-top: 1px solid #cbd5e1; padding-top: 4px; }
    </style>
</head>
<body>
    <div class="kop">
        <div class="unit">Arsip Induk Peserta Didik</div>
        <h1>{{ $schoolInfo['name'] }}</h1>
        <p>NPSN: {{ $schoolInfo['npsn'] }} &bull; {{ $schoolInfo['address'] }}</p>
        <p>Telp: {{ $schoolInfo['phone'] }} &bull; Email: {{ $schoolInfo['email'] }}</p>
    </div>

    <div class="doc-title">
        <h2>Lembar Buku Induk Siswa</h2>
        <p>NIS: <strong>{{ $student->nis ?: '-' }}</strong> &bull; NISN: <strong>{{ $student->nisn ?: '-' }}</strong> &bull; Status: <strong>{{ strtoupper($student->academic_status ?: 'active') }}</strong></p>
    </div>

    <table class="layout-top">
        <tr>
            <td>
                <div class="sec-title" style="margin-top:0;">A. Keterangan Pribadi Siswa</div>
                <table class="bio">
                    <tr><td class="lbl">1. Nama Lengkap</td><td class="sep">:</td><td><strong>{{ $student->full_name }}</strong></td></tr>
                    <tr><td class="lbl">2. NIS / NISN / NIK</td><td class="sep">:</td><td>{{ $student->nis ?: '-' }} / {{ $student->nisn ?: '-' }} / {{ $student->nik ?: '-' }}</td></tr>
                    <tr><td class="lbl">3. Jenis Kelamin</td><td class="sep">:</td><td>{{ $student->gender === 'L' ? 'Laki-laki' : 'Perempuan' }}</td></tr>
                    <tr><td class="lbl">4. Tempat, Tanggal Lahir</td><td class="sep">:</td><td>{{ $student->birth_place ?: '-' }}, {{ $student->birth_date ? $student->birth_date->translatedFormat('d F Y') : '-' }}</td></tr>
                    <tr><td class="lbl">5. Agama / Kewarganegaraan</td><td class="sep">:</td><td>{{ $student->religion ?: '-' }} / {{ $student->citizenship ?: 'Indonesia' }}</td></tr>
                    <tr><td class="lbl">6. Anak Ke / Jml Saudara</td><td class="sep">:</td><td>{{ $student->child_order ?? '-' }} dari {{ $student->siblings_count !== null ? ($student->siblings_count + 1) : '-' }} bersaudara</td></tr>
                    <tr><td class="lbl">7. Gol. Darah / TB / BB</td><td class="sep">:</td><td>{{ $student->blood_type ?: '-' }} / {{ $student->height_cm ? $student->height_cm.' cm' : '-' }} / {{ $student->weight_kg ? $student->weight_kg.' kg' : '-' }}</td></tr>
                    <tr><td class="lbl">8. Alamat Tinggal</td><td class="sep">:</td><td>{{ $student->address ?: '-' }}</td></tr>
                </table>
            </td>
            <td style="width: 102px; text-align: right; padding-left: 8px;">
                <div class="photo-box">
                    @if ($photoDataUri)
                        <img src="{{ $photoDataUri }}" alt="Foto Siswa">
                    @else
                        <div class="photo-placeholder">Pas Foto<br>3 x 4</div>
                    @endif
                </div>
            </td>
        </tr>
    </table>

    <div class="sec-title">B. Keterangan Pendidikan Sebelumnya &amp; Penerimaan</div>
    <table class="bio">
        <tr><td class="lbl">1. Asal Sekolah Sebelumnya</td><td class="sep">:</td><td>{{ $student->previous_school ?: '-' }}</td></tr>
        <tr><td class="lbl">2. Nomor Ijazah Sebelumnya</td><td class="sep">:</td><td>{{ $student->previous_diploma_number ?: '-' }}</td></tr>
        <tr><td class="lbl">3. Diterima Tanggal / Kelas</td><td class="sep">:</td><td>{{ $student->admission_date ? $student->admission_date->translatedFormat('d F Y') : '-' }} / {{ $student->admission_classroom ?: ($student->classroom?->name ?? '-') }}</td></tr>
        <tr><td class="lbl">4. Kelas Aktif Saat Ini</td><td class="sep">:</td><td>{{ $student->classroom?->name ?? ($student->academic_status === 'graduated' ? 'Alumni / Lulus' : '-') }}</td></tr>
    </table>

    <div class="sec-title">C. Keterangan Orang Tua &amp; Wali</div>
    <table class="bio">
        <tr><td class="lbl">1. Nama Ayah (NIK)</td><td class="sep">:</td><td>{{ $student->father_name ?: ($student->parent_name ?: '-') }} ({{ $student->father_nik ?: '-' }})</td></tr>
        <tr><td class="lbl">2. Pendidikan / Pekerjaan / Penghasilan Ayah</td><td class="sep">:</td><td>{{ $student->father_education ?: '-' }} / {{ $student->father_occupation ?: '-' }} / {{ $student->father_income ?: '-' }}</td></tr>
        <tr><td class="lbl">3. Nama Ibu (NIK)</td><td class="sep">:</td><td>{{ $student->mother_name ?: '-' }} ({{ $student->mother_nik ?: '-' }})</td></tr>
        <tr><td class="lbl">4. Pendidikan / Pekerjaan / Penghasilan Ibu</td><td class="sep">:</td><td>{{ $student->mother_education ?: '-' }} / {{ $student->mother_occupation ?: '-' }} / {{ $student->mother_income ?: '-' }}</td></tr>
        <tr><td class="lbl">5. Wali (Hubungan / Pekerjaan / HP)</td><td class="sep">:</td><td>{{ $student->guardian_name ?: '-' }} ({{ $student->guardian_relation ?: '-' }} / {{ $student->guardian_occupation ?: '-' }} / {{ $student->guardian_phone ?: ($student->parent_phone_wa ?: '-') }})</td></tr>
    </table>

    <div class="sec-title">D. Perkembangan Hasil Belajar Lintas Semester</div>
    @forelse ($academicHistory as $term)
        <p style="margin: 4px 0 2px; font-weight: bold;">
            {{ $term['year_name'] }} (Semester {{ ucfirst($term['semester']) }}) &mdash; Kelas {{ $term['classroom_name'] }} &mdash; Rata-rata: {{ number_format($term['average_score'], 2) }} | Status: {{ strtoupper(str_replace('_', ' ', $term['promotion_status'])) }}
        </p>
        <table class="data">
            <thead>
                <tr>
                    <th class="c" style="width:5%;">No</th>
                    <th>Mata Pelajaran</th>
                    <th class="c" style="width:10%;">KKM</th>
                    <th class="c" style="width:13%;">Nilai Akhir</th>
                    <th class="c" style="width:10%;">Predikat</th>
                    <th class="c" style="width:14%;">Ketuntasan</th>
                </tr>
            </thead>
            <tbody>
                @foreach ($term['subjects'] as $idx => $sub)
                    <tr>
                        <td class="c">{{ $idx + 1 }}</td>
                        <td>{{ $sub['name'] }} ({{ $sub['code'] }})</td>
                        <td class="c">{{ $sub['kkm'] }}</td>
                        <td class="c">{{ number_format($sub['overall_score'], 2) }}</td>
                        <td class="c">{{ $sub['letter_grade'] }}</td>
                        <td class="c">{{ $sub['is_passed'] ? 'Tuntas' : 'Remedial' }}</td>
                    </tr>
                @endforeach
            </tbody>
        </table>
    @empty
        <p style="color:#64748b; margin:4px 0 8px;">Belum ada riwayat nilai rapor yang tersimpan.</p>
    @endforelse

    <div class="sec-title">E. Riwayat Mutasi, Kelulusan, &amp; Meninggalkan Sekolah</div>
    <table class="bio" style="margin-bottom:4px;">
        <tr><td class="lbl">Tanggal Lulus / Keluar</td><td class="sep">:</td><td>{{ $student->leaving_date ? $student->leaving_date->translatedFormat('d F Y') : '-' }}</td></tr>
        <tr><td class="lbl">No. Seri Ijazah / SKHU</td><td class="sep">:</td><td>{{ $student->graduation_diploma_number ?: '-' }} / {{ $student->graduation_skhu_number ?: '-' }}</td></tr>
        <tr><td class="lbl">Alasan / Sekolah Tujuan</td><td class="sep">:</td><td>{{ $student->leaving_reason ?: '-' }} / {{ $student->leaving_destination ?: '-' }}</td></tr>
    </table>

    <table class="data">
        <thead>
            <tr>
                <th style="width:14%;">Tanggal</th>
                <th style="width:24%;">Jenis Mutasi</th>
                <th style="width:16%;">Dari Kelas</th>
                <th style="width:16%;">Ke Kelas / Tujuan</th>
                <th>Keterangan / No. SK</th>
            </tr>
        </thead>
        <tbody>
            @forelse ($mutations as $mut)
                <tr>
                    <td>{{ $mut['effective_date'] }}</td>
                    <td>{{ $mut['type_label'] }}</td>
                    <td>{{ $mut['from_classroom'] ?: '-' }}</td>
                    <td>{{ $mut['to_classroom'] ?: ($mut['destination_school'] ?: '-') }}</td>
                    <td>{{ $mut['reason'] ?: '-' }} {{ $mut['certificate_number'] ? "(No: {$mut['certificate_number']})" : '' }}</td>
                </tr>
            @empty
                <tr><td colspan="5" class="c" style="color:#64748b;">Belum ada catatan mutasi tercatat.</td></tr>
            @endforelse
        </tbody>
    </table>

    <table class="sign-table">
        <tr>
            <td></td>
            <td>
                Mengetahui,<br>
                Kepala {{ $schoolInfo['name'] }}
                <div class="sign-space"></div>
                <strong><u>{{ $schoolInfo['principal_name'] }}</u></strong>
            </td>
        </tr>
    </table>

    <div class="footer">
        Dicetak dari Buku Induk Digital {{ $schoolInfo['name'] }} pada {{ $printedAt->translatedFormat('d F Y H:i') }} WIB
    </div>
</body>
</html>
