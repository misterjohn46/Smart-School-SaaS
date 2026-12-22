<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <title>Catatan Layanan Konseling - {{ $session->session_number }}</title>
    <style>
        @page { margin: 16mm 16mm 18mm 16mm; }
        body { font-family: DejaVu Sans, sans-serif; font-size: 9.5px; color: #1e293b; line-height: 1.45; }
        .kop { text-align: center; border-bottom: 2.5px solid #0f172a; padding-bottom: 6px; margin-bottom: 12px; }
        .kop h1 { font-size: 14px; margin: 0 0 2px; text-transform: uppercase; color: #0f172a; }
        .kop h2 { font-size: 10.5px; margin: 0 0 2px; text-transform: uppercase; color: #334155; }
        .kop p { font-size: 8px; margin: 0; color: #64748b; }
        .judul { text-align: center; margin-bottom: 12px; }
        .judul h3 { font-size: 11.5px; text-decoration: underline; margin: 0; text-transform: uppercase; }
        .judul p { font-size: 8.5px; color: #475569; margin: 2px 0 0; }
        table { width: 100%; border-collapse: collapse; }
        .meta td { padding: 3px 0; vertical-align: top; }
        .meta .label { width: 28%; color: #475569; }
        .meta .sep { width: 3%; text-align: center; }
        .section { font-size: 9.5px; font-weight: bold; text-transform: uppercase; border-bottom: 1px solid #cbd5e1; margin: 12px 0 6px; padding-bottom: 2px; }
        .box { border: 1px solid #94a3b8; background: #f8fafc; padding: 8px 10px; white-space: pre-wrap; min-height: 48px; }
        .ttd { margin-top: 26px; page-break-inside: avoid; }
        .ttd td { width: 50%; text-align: center; font-size: 9px; vertical-align: top; }
        .space { height: 48px; }
        .footer { margin-top: 14px; font-size: 7.5px; color: #64748b; text-align: right; }
    </style>
</head>
<body>
    <div class="kop">
        <h1>{{ $schoolInfo['name'] }}</h1>
        <h2>LAYANAN BIMBINGAN & KONSELING (BK)</h2>
        <p>NPSN: {{ $schoolInfo['npsn'] }} &bull; {{ $schoolInfo['address'] }} &bull; Telp: {{ $schoolInfo['phone'] }}</p>
    </div>

    <div class="judul">
        <h3>CATATAN LAYANAN KONSELING{{ $session->is_confidential ? ' (RAHASIA)' : '' }}</h3>
        <p>Nomor: {{ $session->session_number }}</p>
    </div>

    <table class="meta">
        <tr><td class="label">Jenis Layanan</td><td class="sep">:</td><td><strong>{{ strtoupper($session->session_type) }}</strong></td></tr>
        <tr><td class="label">Tanggal / Jam</td><td class="sep">:</td><td>{{ $session->session_date->translatedFormat('l, d F Y') }} {{ $session->start_time ? 'pkl '.$session->start_time : '' }}</td></tr>
        <tr><td class="label">Tempat / Ruangan</td><td class="sep">:</td><td>{{ $session->location ?: 'Ruang BK' }}</td></tr>
        <tr>
            <td class="label">Siswa / Peserta</td><td class="sep">:</td>
            <td>
                @if ($session->studentProfile)
                    <strong>{{ $session->studentProfile->full_name }}</strong> (NISN: {{ $session->studentProfile->nisn }} &bull; {{ $session->studentProfile->classroom?->name ?? '-' }})
                @else
                    {{ $session->participants_summary ?: 'Peserta Kelompok' }}
                @endif
            </td>
        </tr>
        <tr><td class="label">Topik Pembahasan</td><td class="sep">:</td><td><strong>{{ $session->topic }}</strong></td></tr>
        <tr><td class="label">Status / Tindak Lanjut</td><td class="sep">:</td><td>{{ strtoupper($session->status) }}{{ $session->follow_up_date ? ' (Jadwal lanjutan: '.$session->follow_up_date->translatedFormat('d F Y').')' : '' }}</td></tr>
        <tr><td class="label">Konselor / Guru BK</td><td class="sep">:</td><td>{{ $session->counselor?->name ?? 'Guru BK' }}</td></tr>
    </table>

    <div class="section">A. Ringkasan Permasalahan &amp; Hasil Konseling</div>
    <div class="box">{{ $session->summary }}</div>

    <div class="section">B. Rekomendasi &amp; Rencana Tindak Lanjut</div>
    <div class="box">{{ $session->recommendations ?: '-' }}</div>

    <table class="ttd">
        <tr>
            <td>Mengetahui,<br>Kepala Sekolah<div class="space"></div><strong><u>{{ $schoolInfo['principal_name'] }}</u></strong></td>
            <td>Guru Bimbingan &amp; Konseling<br>&nbsp;<div class="space"></div><strong><u>{{ $session->counselor?->name ?? '........................' }}</u></strong></td>
        </tr>
    </table>

    <div class="footer">Dicetak otomatis dari Sistem Informasi Sekolah pada {{ $printedAt }}.</div>
</body>
</html>
