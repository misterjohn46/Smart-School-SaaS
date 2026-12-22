<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <title>Hasil Asesmen Minat & Bakat</title>
    <style>
        @page { margin: 16mm 16mm 18mm 16mm; }
        body { font-family: DejaVu Sans, sans-serif; font-size: 9.5px; color: #1e293b; line-height: 1.45; }
        .kop { text-align: center; border-bottom: 2.5px solid #0f172a; padding-bottom: 6px; margin-bottom: 12px; }
        .kop h1 { font-size: 14px; margin: 0 0 2px; text-transform: uppercase; color: #0f172a; }
        .kop h2 { font-size: 10.5px; margin: 0 0 2px; text-transform: uppercase; color: #334155; }
        .kop p { font-size: 8px; margin: 0; color: #64748b; }
        .judul { text-align: center; margin-bottom: 12px; }
        .judul h3 { font-size: 11.5px; text-decoration: underline; margin: 0; text-transform: uppercase; }
        table { width: 100%; border-collapse: collapse; }
        .meta td { padding: 3px 0; vertical-align: top; }
        .meta .label { width: 28%; color: #475569; }
        .meta .sep { width: 3%; text-align: center; }
        .scores th, .scores td { border: 1px solid #94a3b8; padding: 5px 6px; text-align: center; font-size: 8.5px; }
        .scores th { background: #f1f5f9; }
        .section { font-size: 9.5px; font-weight: bold; text-transform: uppercase; border-bottom: 1px solid #cbd5e1; margin: 12px 0 6px; padding-bottom: 2px; }
        .box { border: 1px solid #94a3b8; background: #f8fafc; padding: 8px 10px; white-space: pre-wrap; min-height: 38px; }
        .ttd { margin-top: 26px; page-break-inside: avoid; }
        .ttd td { width: 50%; text-align: center; font-size: 9px; vertical-align: top; }
        .space { height: 48px; }
        .footer { margin-top: 14px; font-size: 7.5px; color: #64748b; text-align: right; }
    </style>
</head>
<body>
    <div class="kop">
        <h1>{{ $schoolInfo['name'] }}</h1>
        <h2>LAPORAN HASIL ASESMEN MINAT &amp; BAKAT SISWA</h2>
        <p>NPSN: {{ $schoolInfo['npsn'] }} &bull; {{ $schoolInfo['address'] }} &bull; Telp: {{ $schoolInfo['phone'] }}</p>
    </div>

    <div class="judul">
        <h3>PROFIL MINAT, BAKAT &amp; REKOMENDASI KARIR</h3>
    </div>

    <table class="meta">
        <tr><td class="label">Nama Siswa</td><td class="sep">:</td><td><strong>{{ $assessment->studentProfile?->full_name ?? '-' }}</strong></td></tr>
        <tr><td class="label">NISN / Kelas</td><td class="sep">:</td><td>{{ $assessment->studentProfile?->nisn ?? '-' }} &bull; {{ $assessment->studentProfile?->classroom?->name ?? '-' }}</td></tr>
        <tr><td class="label">Tanggal Asesmen</td><td class="sep">:</td><td>{{ $assessment->assessment_date->translatedFormat('d F Y') }}</td></tr>
        <tr><td class="label">Instrumen Tes</td><td class="sep">:</td><td>{{ $assessment->assessment_tool }}</td></tr>
        <tr><td class="label">Kode Dominan</td><td class="sep">:</td><td><strong>{{ $assessment->dominant_code ?: '-' }}</strong></td></tr>
    </table>

    @php $scores = $assessment->scores ?? []; @endphp
    <div class="section">A. Skor Dimensi Minat (RIASEC / Holland)</div>
    <table class="scores">
        <thead>
            <tr>
                <th>Realistic (R)</th>
                <th>Investigative (I)</th>
                <th>Artistic (A)</th>
                <th>Social (S)</th>
                <th>Enterprising (E)</th>
                <th>Conventional (C)</th>
            </tr>
        </thead>
        <tbody>
            <tr>
                <td><strong>{{ $scores['R'] ?? 0 }}</strong></td>
                <td><strong>{{ $scores['I'] ?? 0 }}</strong></td>
                <td><strong>{{ $scores['A'] ?? 0 }}</strong></td>
                <td><strong>{{ $scores['S'] ?? 0 }}</strong></td>
                <td><strong>{{ $scores['E'] ?? 0 }}</strong></td>
                <td><strong>{{ $scores['C'] ?? 0 }}</strong></td>
            </tr>
        </tbody>
    </table>

    <div class="section">B. Minat Utama &amp; Bakat Menonjol</div>
    <div class="box"><strong>Minat:</strong> {{ $assessment->interests ?: '-' }}&#10;<strong>Bakat:</strong> {{ $assessment->talents ?: '-' }}</div>

    <div class="section">C. Rekomendasi Jurusan / Karir</div>
    <div class="box">{{ $assessment->career_recommendations ?: '-' }}</div>

    <div class="section">D. Catatan Guru BK</div>
    <div class="box">{{ $assessment->notes ?: '-' }}</div>

    <table class="ttd">
        <tr>
            <td>Mengetahui,<br>Kepala Sekolah<div class="space"></div><strong><u>{{ $schoolInfo['principal_name'] }}</u></strong></td>
            <td>Guru Bimbingan &amp; Konseling<br>&nbsp;<div class="space"></div><strong><u>{{ $assessment->counselor?->name ?? '........................' }}</u></strong></td>
        </tr>
    </table>

    <div class="footer">Dicetak otomatis dari Sistem Informasi Sekolah pada {{ $printedAt }}.</div>
</body>
</html>
