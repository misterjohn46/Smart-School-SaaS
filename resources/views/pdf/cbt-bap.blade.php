<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <title>Berita Acara Pelaksanaan CBT - {{ $exam->title }}</title>
    <style>
        @page {
            margin: 16mm 16mm 18mm 16mm;
        }
        body {
            font-family: DejaVu Sans, sans-serif;
            font-size: 9.5px;
            color: #1e293b;
            line-height: 1.45;
        }
        .kop {
            text-align: center;
            border-bottom: 2.5px solid #0f172a;
            padding-bottom: 6px;
            margin-bottom: 12px;
        }
        .kop h1 {
            font-size: 14.5px;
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
            margin-bottom: 12px;
        }
        .judul h3 {
            font-size: 12px;
            font-weight: bold;
            text-transform: uppercase;
            margin: 0;
            text-decoration: underline;
            color: #0f172a;
        }
        .judul p {
            font-size: 8.5px;
            margin: 2px 0 0;
            color: #475569;
            font-family: DejaVu Sans Mono, monospace;
        }
        table {
            width: 100%;
            border-collapse: collapse;
        }
        .meta td {
            padding: 2.5px 0;
            font-size: 9.5px;
            vertical-align: top;
        }
        .meta .label {
            width: 30%;
            color: #475569;
        }
        .meta .sep {
            width: 3%;
            text-align: center;
        }
        .section-title {
            font-size: 9.5px;
            font-weight: bold;
            text-transform: uppercase;
            color: #0f172a;
            border-bottom: 1px solid #cbd5e1;
            padding-bottom: 2px;
            margin-top: 12px;
            margin-bottom: 6px;
        }
        .stats-table th,
        .stats-table td {
            border: 1px solid #64748b;
            padding: 5px 6px;
            font-size: 9px;
            text-align: center;
        }
        .stats-table th {
            background: #f1f5f9;
            font-size: 8px;
            text-transform: uppercase;
        }
        .notes-box {
            border: 1px solid #94a3b8;
            background: #f8fafc;
            padding: 8px 10px;
            min-height: 58px;
            font-size: 9px;
            white-space: pre-wrap;
        }
        .absent-box {
            border: 1px solid #cbd5e1;
            padding: 6px 9px;
            font-size: 8.5px;
            background: #ffffff;
        }
        .ttd-wrap {
            margin-top: 22px;
            page-break-inside: avoid;
        }
        .ttd-wrap td {
            width: 33.33%;
            text-align: center;
            font-size: 8.5px;
            vertical-align: top;
        }
        .ttd-space {
            height: 48px;
        }
        .footer-note {
            margin-top: 14px;
            font-size: 7.5px;
            color: #64748b;
            text-align: right;
        }
    </style>
</head>
<body>
    <div class="kop">
        <h1>{{ $schoolInfo['name'] }}</h1>
        <h2>BERITA ACARA PELAKSANAAN UJIAN CBT</h2>
        <p>NPSN: {{ $schoolInfo['npsn'] }} &bull; {{ $schoolInfo['address'] }} &bull; Telp: {{ $schoolInfo['phone'] }}</p>
    </div>

    <div class="judul">
        <h3>BERITA ACARA PELAKSANAAN</h3>
        <p>TOKEN SESI: {{ $exam->token }}</p>
    </div>

    <p style="margin: 0 0 8px;">
        Pada hari ini, <strong>{{ $examDate->translatedFormat('l') }}</strong> tanggal <strong>{{ $examDate->translatedFormat('d F Y') }}</strong>,
        telah diselenggarakan Ujian Berbasis Komputer (CBT) dengan rincian pelaksanaan sebagai berikut:
    </p>

    <table class="meta">
        <tr>
            <td class="label">Nama Ujian</td>
            <td class="sep">:</td>
            <td><strong>{{ $exam->title }}</strong></td>
        </tr>
        <tr>
            <td class="label">Mata Pelajaran</td>
            <td class="sep">:</td>
            <td>{{ $exam->bank?->subject?->name ?? '-' }}</td>
        </tr>
        <tr>
            <td class="label">Kelas / Rombel</td>
            <td class="sep">:</td>
            <td>{{ $exam->classroom?->name ?? 'Semua Kelas' }}</td>
        </tr>
        <tr>
            <td class="label">Ruang / Sesi Ujian</td>
            <td class="sep">:</td>
            <td>{{ $exam->exam_room ?: '-' }} / {{ $exam->exam_session ?: '-' }}</td>
        </tr>
        <tr>
            <td class="label">Jumlah Soal / Durasi</td>
            <td class="sep">:</td>
            <td>{{ $summary['total_questions'] ?? ($exam->bank?->total_questions ?? 0) }} butir / {{ $exam->duration_minutes }} menit</td>
        </tr>
        <tr>
            <td class="label">Pengawas Ruang</td>
            <td class="sep">:</td>
            <td>{{ $exam->proctor_name ?: '-' }}@if($exam->proctor_nip) (NIP/NUPTK: {{ $exam->proctor_nip }})@endif</td>
        </tr>
        <tr>
            <td class="label">Proktor / Penanggung Jawab</td>
            <td class="sep">:</td>
            <td>{{ $exam->supervisor_name ?: '-' }}</td>
        </tr>
    </table>

    <div class="section-title">A. Rekapitulasi Peserta Ujian</div>
    <table class="stats-table">
        <thead>
            <tr>
                <th>Terdaftar</th>
                <th>Hadir</th>
                <th>Tidak / Belum Hadir</th>
                <th>TTD Digital</th>
                <th>Selesai</th>
                <th>Catatan Pelanggaran</th>
            </tr>
        </thead>
        <tbody>
            <tr>
                <td><strong>{{ $summary['total_participants'] }}</strong></td>
                <td><strong>{{ $presentCount }}</strong></td>
                <td><strong>{{ $absentCount }}</strong></td>
                <td><strong>{{ $summary['signed_count'] }}</strong></td>
                <td><strong>{{ $summary['completed'] }}</strong></td>
                <td><strong>{{ $summary['with_violations'] }}</strong></td>
            </tr>
        </tbody>
    </table>

    <div class="section-title">B. Daftar Peserta Tidak / Belum Hadir</div>
    <div class="absent-box">
        @if ($absentCount === 0)
            Seluruh peserta ujian hadir dan mengikuti sesi ujian.
        @else
            @foreach ($absentParticipants as $idx => $ab)
                {{ $idx + 1 }}. {{ $ab['name'] }} (NISN: {{ $ab['nisn'] }} &bull; {{ $ab['classroom_name'] }})@if(!$loop->last)<br>@endif
            @endforeach
        @endif
    </div>

    <div class="section-title">C. Catatan Kejadian Selama Ujian Berlangsung</div>
    <div class="notes-box">{{ trim((string) ($exam->bap_notes ?? '')) !== '' ? $exam->bap_notes : 'Pelaksanaan ujian berlangsung tertib, aman, dan lancar tanpa kendala berarti.' }}</div>

    <p style="margin-top: 10px; font-size: 9px;">
        Demikian Berita Acara Pelaksanaan Ujian CBT ini dibuat dengan sesungguhnya untuk dapat dipergunakan sebagaimana mestinya.
    </p>

    <table class="ttd-wrap">
        <tr>
            <td>
                Mengetahui,<br>
                Kepala Sekolah
                <div class="ttd-space"></div>
                <strong><u>{{ $schoolInfo['principal_name'] }}</u></strong>
            </td>
            <td>
                Proktor / Penanggung Jawab
                <br>&nbsp;
                <div class="ttd-space"></div>
                <strong><u>{{ $exam->supervisor_name ?: '........................' }}</u></strong>
            </td>
            <td>
                {{ $examDate->translatedFormat('d F Y') }}<br>
                Pengawas Ruang
                <div class="ttd-space"></div>
                <strong><u>{{ $exam->proctor_name ?: '........................' }}</u></strong><br>
                <span style="font-size: 7.5px; color: #475569;">NIP/NUPTK: {{ $exam->proctor_nip ?: '-' }}</span>
            </td>
        </tr>
    </table>

    <div class="footer-note">
        Dicetak otomatis dari Sistem Informasi Sekolah pada {{ $printedAt }}.
    </div>
</body>
</html>
