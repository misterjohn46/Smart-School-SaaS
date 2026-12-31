<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <title>Daftar Hadir Peserta CBT - {{ $exam->title }}</title>
    <style>
        @page {
            margin: 14mm 14mm 16mm 14mm;
        }
        body {
            font-family: DejaVu Sans, sans-serif;
            font-size: 9px;
            color: #1e293b;
            line-height: 1.35;
        }
        .kop {
            text-align: center;
            border-bottom: 2.5px solid #0f172a;
            padding-bottom: 6px;
            margin-bottom: 10px;
        }
        .kop h1 {
            font-size: 14px;
            margin: 0 0 2px;
            text-transform: uppercase;
            font-weight: bold;
            color: #0f172a;
        }
        .kop h2 {
            font-size: 10.5px;
            margin: 0 0 2px;
            text-transform: uppercase;
            font-weight: bold;
            color: #334155;
        }
        .kop p {
            font-size: 8px;
            margin: 0;
            color: #64748b;
        }
        .judul {
            text-align: center;
            margin-bottom: 10px;
        }
        .judul h3 {
            font-size: 11px;
            font-weight: bold;
            text-transform: uppercase;
            margin: 0;
            text-decoration: underline;
            color: #0f172a;
        }
        table {
            width: 100%;
            border-collapse: collapse;
        }
        .meta td {
            padding: 2px 4px;
            font-size: 8.5px;
            vertical-align: top;
        }
        .meta .label {
            color: #475569;
            width: 16%;
        }
        .meta .sep {
            width: 2%;
            text-align: center;
        }
        .meta .val {
            width: 32%;
            font-weight: bold;
            color: #0f172a;
        }
        .data {
            margin-top: 8px;
        }
        .data th,
        .data td {
            border: 1px solid #64748b;
            padding: 4px 5px;
            font-size: 8px;
            vertical-align: middle;
        }
        .data th {
            background: #f1f5f9;
            font-weight: bold;
            text-transform: uppercase;
            font-size: 7.5px;
            color: #0f172a;
            text-align: center;
        }
        .center {
            text-align: center;
        }
        .mono {
            font-family: DejaVu Sans Mono, monospace;
        }
        .sig-cell {
            height: 32px;
            padding: 2px 6px;
        }
        .sig-num {
            font-size: 7.5px;
            color: #475569;
            font-weight: bold;
        }
        .sig-img {
            max-height: 24px;
            max-width: 82px;
            display: inline-block;
            vertical-align: middle;
        }
        .sig-meta {
            font-size: 6.5px;
            color: #64748b;
            display: block;
            margin-top: 1px;
        }
        .status-hadir {
            color: #047857;
            font-weight: bold;
        }
        .status-belum {
            color: #b91c1c;
            font-weight: bold;
        }
        .summary-bar {
            margin-top: 8px;
            border: 1px solid #cbd5e1;
            background: #f8fafc;
            padding: 5px 8px;
            font-size: 8px;
        }
        .ttd-wrap {
            margin-top: 16px;
            page-break-inside: avoid;
        }
        .ttd-wrap td {
            width: 50%;
            text-align: center;
            font-size: 8.5px;
            vertical-align: top;
        }
        .ttd-space {
            height: 44px;
        }
        .footer-note {
            margin-top: 10px;
            font-size: 7px;
            color: #64748b;
            text-align: right;
        }
    </style>
</head>
<body>
    <div class="kop">
        <h1>{{ $schoolInfo['name'] }}</h1>
        <h2>DAFTAR HADIR PESERTA UJIAN CBT</h2>
        <p>NPSN: {{ $schoolInfo['npsn'] }} &bull; {{ $schoolInfo['address'] }} &bull; Telp: {{ $schoolInfo['phone'] }}</p>
    </div>

    <div class="judul">
        <h3>DAFTAR HADIR PESERTA</h3>
    </div>

    <table class="meta">
        <tr>
            <td class="label">Nama Ujian</td>
            <td class="sep">:</td>
            <td class="val">{{ $exam->title }}</td>
            <td class="label">Hari / Tanggal</td>
            <td class="sep">:</td>
            <td class="val">{{ $examDate->translatedFormat('l, d F Y') }}</td>
        </tr>
        <tr>
            <td class="label">Mata Pelajaran</td>
            <td class="sep">:</td>
            <td class="val">{{ $exam->bank?->subject?->name ?? '-' }}</td>
            <td class="label">Ruang / Sesi</td>
            <td class="sep">:</td>
            <td class="val">{{ $exam->exam_room ?: '-' }} / {{ $exam->exam_session ?: '-' }}</td>
        </tr>
        <tr>
            <td class="label">Kelas / Rombel</td>
            <td class="sep">:</td>
            <td class="val">{{ $exam->classroom?->name ?? 'Semua Kelas' }}</td>
            <td class="label">Durasi / Token</td>
            <td class="sep">:</td>
            <td class="val">{{ $exam->duration_minutes }} Menit &bull; <span class="mono">{{ $exam->token }}</span></td>
        </tr>
    </table>

    <table class="data">
        <thead>
            <tr>
                <th style="width: 5%;">No</th>
                <th style="width: 14%;">NISN</th>
                <th style="width: 28%;">Nama Peserta</th>
                <th style="width: 10%;">Kelas</th>
                <th style="width: 13%;">Status / Waktu</th>
                <th colspan="2" style="width: 30%;">Tanda Tangan Peserta</th>
            </tr>
        </thead>
        <tbody>
            @forelse ($participants as $index => $p)
                @php
                    $no = $index + 1;
                    $isOdd = $no % 2 === 1;
                    $isPresent = $p['monitor_state'] !== 'not_started';
                    $hasSig = ! empty($p['attendance_signature']);
                @endphp
                <tr>
                    <td class="center">{{ $no }}</td>
                    <td class="center mono">{{ $p['nisn'] }}</td>
                    <td><strong>{{ $p['name'] }}</strong></td>
                    <td class="center">{{ $p['classroom_name'] }}</td>
                    <td class="center">
                        @if ($isPresent)
                            <span class="status-hadir">Hadir</span>
                            <span class="sig-meta">{{ $p['started_at'] ?? '-' }}@if($p['submitted_at']) - {{ $p['submitted_at'] }}@endif</span>
                        @else
                            <span class="status-belum">Belum Hadir</span>
                        @endif
                    </td>

                    @if ($isOdd)
                        <td class="sig-cell" style="width: 15%; border-right: 1px dashed #cbd5e1;">
                            <span class="sig-num">{{ $no }}.</span>
                            @if ($hasSig)
                                <img src="{{ $p['attendance_signature'] }}" alt="TTD {{ $no }}" class="sig-img">
                                <span class="sig-meta">TTD Digital {{ $p['attendance_signed_at'] ?? '' }}</span>
                            @elseif ($isPresent)
                                <span class="sig-meta" style="margin-top: 12px;">(Hadir Online)</span>
                            @endif
                        </td>
                        <td class="sig-cell" style="width: 15%; background: #fafafa;"></td>
                    @else
                        <td class="sig-cell" style="width: 15%; border-right: 1px dashed #cbd5e1; background: #fafafa;"></td>
                        <td class="sig-cell" style="width: 15%;">
                            <span class="sig-num">{{ $no }}.</span>
                            @if ($hasSig)
                                <img src="{{ $p['attendance_signature'] }}" alt="TTD {{ $no }}" class="sig-img">
                                <span class="sig-meta">TTD Digital {{ $p['attendance_signed_at'] ?? '' }}</span>
                            @elseif ($isPresent)
                                <span class="sig-meta" style="margin-top: 12px;">(Hadir Online)</span>
                            @endif
                        </td>
                    @endif
                </tr>
            @empty
                <tr>
                    <td colspan="7" class="center" style="padding: 16px; color: #64748b;">
                        Belum ada peserta terdaftar untuk sesi ujian ini.
                    </td>
                </tr>
            @endforelse
        </tbody>
    </table>

    <div class="summary-bar">
        <strong>Rekap Kehadiran:</strong>
        Peserta Terdaftar: <strong>{{ $summary['total_participants'] }}</strong> &nbsp;|&nbsp;
        Hadir: <strong>{{ $presentCount }}</strong> &nbsp;|&nbsp;
        Tidak / Belum Hadir: <strong>{{ $absentCount }}</strong> &nbsp;|&nbsp;
        TTD Digital: <strong>{{ $summary['signed_count'] }}</strong> &nbsp;|&nbsp;
        Selesai Mengerjakan: <strong>{{ $summary['completed'] }}</strong>
    </div>

    <table class="ttd-wrap">
        <tr>
            <td>
                Mengetahui,<br>
                Proktor / Penanggung Jawab
                <div class="ttd-space"></div>
                <strong><u>{{ $exam->supervisor_name ?: '........................................' }}</u></strong>
            </td>
            <td>
                {{ $examDate->translatedFormat('d F Y') }}<br>
                Pengawas Ruang
                <div class="ttd-space"></div>
                <strong><u>{{ $exam->proctor_name ?: '........................................' }}</u></strong><br>
                <span style="font-size: 7.5px; color: #475569;">NIP/NUPTK: {{ $exam->proctor_nip ?: '-' }}</span>
            </td>
        </tr>
    </table>

    <div class="footer-note">
        Dicetak otomatis dari Sistem Informasi Sekolah pada {{ $printedAt }}. Kolom tanda tangan mendukung TTD Digital (WebP) dan TTD Basah (zig-zag).
    </div>
</body>
</html>
