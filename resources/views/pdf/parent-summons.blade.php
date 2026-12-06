<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <title>Surat Panggilan Orang Tua / Wali - {{ $student->full_name }}</title>
    <style>
        @page {
            margin: 16mm 18mm;
        }
        * {
            box-sizing: border-box;
        }
        body {
            font-family: 'DejaVu Sans', Arial, sans-serif;
            font-size: 10.5px;
            line-height: 1.5;
            color: #1e293b;
            margin: 0;
            padding: 0;
        }
        .kop-surat {
            text-align: center;
            border-bottom: 3px double #0f172a;
            padding-bottom: 10px;
            margin-bottom: 14px;
        }
        .kop-surat h1 {
            margin: 0;
            font-size: 15px;
            font-weight: bold;
            text-transform: uppercase;
            letter-spacing: 0.4px;
            color: #0f172a;
        }
        .kop-surat .unit {
            margin: 2px 0 0;
            font-size: 10px;
            font-weight: bold;
            text-transform: uppercase;
            letter-spacing: 1px;
            color: #334155;
        }
        .kop-surat .meta {
            margin: 3px 0 0;
            font-size: 9px;
            color: #475569;
        }
        .letter-header {
            width: 100%;
            border-collapse: collapse;
            margin-bottom: 12px;
        }
        .letter-header td {
            vertical-align: top;
            padding: 1.5px 0;
            font-size: 10px;
        }
        .recipient-box {
            margin-bottom: 12px;
            font-size: 10px;
        }
        .paragraph {
            margin: 0 0 10px;
            text-align: justify;
        }
        .info-box {
            width: 100%;
            border-collapse: collapse;
            margin: 10px 0 12px;
            border: 1px solid #cbd5e1;
            background-color: #f8fafc;
        }
        .info-box td {
            padding: 5px 10px;
            font-size: 10px;
            border-bottom: 1px solid #e2e8f0;
        }
        .info-box tr:last-child td {
            border-bottom: none;
        }
        .info-label {
            width: 165px;
            font-weight: bold;
            color: #334155;
        }
        .badge-sp {
            display: inline-block;
            padding: 2px 7px;
            border-radius: 3px;
            font-size: 9.5px;
            font-weight: bold;
            background-color: #fee2e2;
            color: #991b1b;
            border: 1px solid #fecaca;
        }
        .section-title {
            font-size: 10.5px;
            font-weight: bold;
            color: #0f172a;
            margin: 12px 0 6px;
        }
        .cases-table {
            width: 100%;
            border-collapse: collapse;
            margin-bottom: 12px;
        }
        .cases-table th,
        .cases-table td {
            border: 1px solid #cbd5e1;
            padding: 5px 7px;
            font-size: 9.5px;
            vertical-align: top;
        }
        .cases-table th {
            background-color: #f1f5f9;
            color: #0f172a;
            font-weight: bold;
            text-align: left;
        }
        .text-center {
            text-align: center;
        }
        .text-right {
            text-align: right;
        }
        .points-cell {
            font-weight: bold;
            color: #b91c1c;
            text-align: center;
            white-space: nowrap;
        }
        .signature-table {
            width: 100%;
            border-collapse: collapse;
            margin-top: 22px;
        }
        .signature-table td {
            width: 50%;
            vertical-align: top;
            font-size: 10px;
        }
        .sig-space {
            height: 54px;
        }
        .footer-note {
            margin-top: 18px;
            padding-top: 8px;
            border-top: 1px dashed #cbd5e1;
            font-size: 8.5px;
            color: #64748b;
        }
    </style>
</head>
<body>
    <div class="kop-surat">
        <div class="unit">Unit Bimbingan &amp; Konseling (BK) / Kesiswaan</div>
        <h1>{{ $schoolInfo['name'] }}</h1>
        <div class="meta">
            NPSN: {{ $schoolInfo['npsn'] }} &bull; {{ $schoolInfo['address'] }}
            @if(($schoolInfo['phone'] ?? '-') !== '-' || ($schoolInfo['email'] ?? '-') !== '-')
                <br>Telp: {{ $schoolInfo['phone'] }} &bull; Email: {{ $schoolInfo['email'] }}
            @endif
        </div>
    </div>

    <table class="letter-header">
        <tr>
            <td style="width: 78px;">Nomor</td>
            <td style="width: 10px;">:</td>
            <td style="width: 56%;">{{ $letterNumber }}</td>
            <td class="text-right">{{ $printedAt->translatedFormat('d F Y') }}</td>
        </tr>
        <tr>
            <td>Lampiran</td>
            <td>:</td>
            <td colspan="2">1 (Satu) Berkas Rincian Catatan Tata Tertib</td>
        </tr>
        <tr>
            <td>Perihal</td>
            <td>:</td>
            <td colspan="2"><strong>Panggilan Orang Tua / Wali &amp; Pembinaan Kedisiplinan Siswa</strong></td>
        </tr>
    </table>

    <div class="recipient-box">
        Kepada Yth.<br>
        <strong>Bapak/Ibu Orang Tua / Wali Murid</strong> dari <strong>{{ $student->full_name }}</strong><br>
        Di Tempat
    </div>

    <p class="paragraph">
        Dengan hormat,<br>
        Sehubungan dengan hasil pemantauan kedisiplinan dan tata tertib siswa pada
        {{ $activeYear ? 'Tahun Ajaran ' . $activeYear->name . ' (Semester ' . ucfirst($activeYear->semester) . ')' : 'tahun ajaran berjalan' }},
        bersama ini kami sampaikan informasi akumulasi poin pelanggaran serta undangan konsultasi pembinaan terhadap putra/putri Bapak/Ibu dengan rincian berikut:
    </p>

    <table class="info-box">
        <tr>
            <td class="info-label">Nama Lengkap Siswa</td>
            <td><strong>{{ $student->full_name }}</strong></td>
        </tr>
        <tr>
            <td class="info-label">NISN / Kelas</td>
            <td>{{ $student->nisn ?? '-' }} &bull; {{ $student->classroom?->name ?? 'Tanpa Kelas' }}</td>
        </tr>
        <tr>
            <td class="info-label">Wali Kelas</td>
            <td>{{ $student->classroom?->homeroomTeacher?->name ?? '-' }}</td>
        </tr>
        <tr>
            <td class="info-label">Total Akumulasi Poin</td>
            <td><strong>{{ $totalPoints }} Poin Pelanggaran</strong> ({{ $violations->count() }} Kasus Tercatat)</td>
        </tr>
        <tr>
            <td class="info-label">Status Pembinaan / SP</td>
            <td><span class="badge-sp">{{ $warningLabel }}</span></td>
        </tr>
    </table>

    <p class="paragraph">
        Mengingat hal tersebut, kami mengharapkan kehadiran Bapak/Ibu Orang Tua/Wali Murid untuk mengikuti sesi konsultasi dan penandatanganan komitmen pembinaan bersama Guru Bimbingan &amp; Konseling (BK) dan Wali Kelas pada jam kerja sekolah (08.00 &ndash; 14.00 WIB) di Ruang BK {{ $schoolInfo['name'] }} selambat-lambatnya 3 (tiga) hari kerja sejak surat ini diterima.
    </p>

    <div class="section-title">Rincian Catatan Pelanggaran Tata Tertib</div>

    <table class="cases-table">
        <thead>
            <tr>
                <th style="width: 24px;" class="text-center">No</th>
                <th style="width: 72px;">Tanggal</th>
                <th style="width: 155px;">Pelanggaran</th>
                <th>Kronologi &amp; Tindak Lanjut</th>
                <th style="width: 46px;" class="text-center">Poin</th>
            </tr>
        </thead>
        <tbody>
            @forelse($violations as $idx => $item)
                <tr>
                    <td class="text-center">{{ $idx + 1 }}</td>
                    <td>{{ $item->date ? $item->date->format('d/m/Y') : '-' }}</td>
                    <td>
                        <strong>[{{ $item->category?->code ?? '-' }}]</strong> {{ $item->category?->name ?? '-' }}<br>
                        <span style="color: #64748b;">Kategori: {{ ucfirst(str_replace('_', ' ', $item->category?->severity ?? 'ringan')) }}</span>
                    </td>
                    <td>
                        {{ $item->notes ?: '-' }}
                        @if($item->sanction)
                            <br><span style="color: #475569;"><strong>Tindak lanjut:</strong> {{ $item->sanction }}</span>
                        @endif
                    </td>
                    <td class="points-cell">+{{ $item->points }}</td>
                </tr>
            @empty
                <tr>
                    <td colspan="5" class="text-center" style="color: #64748b; padding: 10px;">
                        Belum ada catatan pelanggaran pada tahun ajaran aktif.
                    </td>
                </tr>
            @endforelse
        </tbody>
    </table>

    <p class="paragraph">
        Demikian surat pemberitahuan dan panggilan ini kami sampaikan. Atas perhatian, kerja sama, dan dukungan Bapak/Ibu demi kelancaran pendidikan putra/putri kita, kami ucapkan terima kasih.
    </p>

    <table class="signature-table">
        <tr>
            <td>
                Mengetahui,<br>
                Kepala {{ $schoolInfo['name'] }}
                <div class="sig-space"></div>
                <strong><u>{{ $schoolInfo['principal_name'] }}</u></strong>
            </td>
            <td style="padding-left: 36px;">
                Hormat kami,<br>
                Koordinator Bimbingan &amp; Konseling (BK)
                <div class="sig-space"></div>
                <strong><u>______________________________</u></strong><br>
                <span style="color: #64748b;">NIP / NUPTK. ..............................</span>
            </td>
        </tr>
    </table>

    <div class="footer-note">
        Dokumen ini dicetak secara resmi melalui Sistem Informasi Sekolah &bull; Dicetak pada {{ $printedAt->format('d/m/Y H:i') }} WIB.
    </div>
</body>
</html>
