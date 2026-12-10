<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <title>Rekap Honor Mengajar {{ $monthLabel }} - {{ $schoolInfo['name'] }}</title>
    <style>
        @page {
            margin: 16mm 16mm;
        }
        * {
            box-sizing: border-box;
        }
        body {
            font-family: 'DejaVu Sans', Arial, sans-serif;
            font-size: 10px;
            line-height: 1.45;
            color: #1e293b;
            margin: 0;
            padding: 0;
        }
        .kop-surat {
            text-align: center;
            border-bottom: 3px double #0f172a;
            padding-bottom: 8px;
            margin-bottom: 12px;
        }
        .kop-surat .unit {
            font-size: 9px;
            font-weight: bold;
            text-transform: uppercase;
            letter-spacing: 1px;
            color: #475569;
        }
        .kop-surat h1 {
            margin: 2px 0 0;
            font-size: 14.5px;
            font-weight: bold;
            text-transform: uppercase;
            color: #0f172a;
        }
        .kop-surat .meta {
            margin-top: 2px;
            font-size: 8.5px;
            color: #475569;
        }
        .doc-title {
            text-align: center;
            margin-bottom: 12px;
        }
        .doc-title h2 {
            margin: 0;
            font-size: 12px;
            text-transform: uppercase;
            text-decoration: underline;
            color: #0f172a;
        }
        .doc-title p {
            margin: 2px 0 0;
            font-size: 9px;
            color: #475569;
        }
        table.summary-box {
            width: 100%;
            border-collapse: collapse;
            margin-bottom: 12px;
            border: 1px solid #cbd5e1;
            background-color: #f8fafc;
        }
        table.summary-box td {
            padding: 5px 8px;
            font-size: 9.5px;
            border-bottom: 1px solid #e2e8f0;
        }
        table.summary-box tr:last-child td {
            border-bottom: none;
        }
        table.data {
            width: 100%;
            border-collapse: collapse;
            margin-bottom: 14px;
        }
        table.data th,
        table.data td {
            border: 1px solid #cbd5e1;
            padding: 5px 7px;
            font-size: 9px;
            vertical-align: top;
        }
        table.data th {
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
        .total-row td {
            background-color: #f8fafc;
            font-weight: bold;
            color: #0f172a;
        }
        .section-title {
            font-size: 10px;
            font-weight: bold;
            color: #0f172a;
            margin: 12px 0 6px;
        }
        table.signatures {
            width: 100%;
            border-collapse: collapse;
            margin-top: 22px;
            page-break-inside: avoid;
        }
        table.signatures td {
            width: 50%;
            text-align: center;
            vertical-align: top;
            font-size: 9.5px;
        }
        .sig-space {
            height: 50px;
        }
        .footer-note {
            margin-top: 16px;
            padding-top: 6px;
            border-top: 1px dashed #cbd5e1;
            font-size: 8px;
            color: #64748b;
        }
    </style>
</head>
<body>
    <div class="kop-surat">
        <div class="unit">Administrasi Keuangan &amp; Tata Usaha Sekolah</div>
        <h1>{{ $schoolInfo['name'] }}</h1>
        <div class="meta">
            NPSN: {{ $schoolInfo['npsn'] }} &bull; {{ $schoolInfo['address'] }}
            @if(($schoolInfo['phone'] ?? '-') !== '-')
                &bull; Telp: {{ $schoolInfo['phone'] }}
            @endif
        </div>
    </div>

    <div class="doc-title">
        <h2>REKAPITULASI HONOR MENGAJAR GURU (PER JP)</h2>
        <p>Periode: {{ $monthLabel }} ({{ $month }})</p>
    </div>

    <table class="summary-box">
        <tr>
            <td style="width: 150px; font-weight: bold;">Status Periode</td>
            <td>{{ $statusLabel }}</td>
            <td style="width: 150px; font-weight: bold;">Total Guru Dibayar</td>
            <td>{{ count($teacherTotals) }} Guru</td>
        </tr>
        <tr>
            <td style="font-weight: bold;">Total Jam Pelajaran (JP)</td>
            <td>{{ collect($teacherTotals)->sum('jp') }} JP Terverifikasi</td>
            <td style="font-weight: bold;">Total Honorarium</td>
            <td><strong>Rp {{ number_format($totalAmount, 0, ',', '.') }}</strong></td>
        </tr>
    </table>

    @if($issuesCount > 0)
        <p style="font-size: 8.5px; color: #b45309; margin: 0 0 8px;">
            Catatan: Terdapat {{ $issuesCount }} jurnal mengajar pada periode ini yang masih memerlukan verifikasi atau penyesuaian sebelum periode dikunci.
        </p>
    @endif

    <div class="section-title">I. Rekapitulasi Honorarium per Guru</div>
    <table class="data">
        <thead>
            <tr>
                <th style="width: 26px;" class="text-center">No</th>
                <th>Nama Guru</th>
                <th style="width: 72px;" class="text-center">Pertemuan</th>
                <th style="width: 68px;" class="text-center">Total JP</th>
                <th style="width: 98px;" class="text-right">Tarif / JP</th>
                <th style="width: 115px;" class="text-right">Total Honor</th>
            </tr>
        </thead>
        <tbody>
            @forelse($teacherTotals as $idx => $item)
                <tr>
                    <td class="text-center">{{ $idx + 1 }}</td>
                    <td><strong>{{ $item['name'] }}</strong></td>
                    <td class="text-center">{{ $item['sessions'] }}x</td>
                    <td class="text-center">{{ $item['jp'] }} JP</td>
                    <td class="text-right">Rp {{ number_format($item['rate'], 0, ',', '.') }}</td>
                    <td class="text-right"><strong>Rp {{ number_format($item['amount'], 0, ',', '.') }}</strong></td>
                </tr>
            @empty
                <tr>
                    <td colspan="6" class="text-center" style="color: #64748b; padding: 12px;">
                        Belum ada data honor mengajar terverifikasi untuk periode ini.
                    </td>
                </tr>
            @endforelse
            @if(count($teacherTotals) > 0)
                <tr class="total-row">
                    <td colspan="3" class="text-right">TOTAL KESELURUHAN</td>
                    <td class="text-center">{{ collect($teacherTotals)->sum('jp') }} JP</td>
                    <td></td>
                    <td class="text-right">Rp {{ number_format($totalAmount, 0, ',', '.') }}</td>
                </tr>
            @endif
        </tbody>
    </table>

    @if(count($rows) > 0)
        <div class="section-title">II. Lampiran Rincian Jurnal Mengajar Terverifikasi</div>
        <table class="data">
            <thead>
                <tr>
                    <th style="width: 68px;">Tanggal</th>
                    <th style="width: 125px;">Guru</th>
                    <th style="width: 85px;">Kelas &amp; Mapel</th>
                    <th>Materi / Topik</th>
                    <th style="width: 44px;" class="text-center">JP</th>
                    <th style="width: 85px;" class="text-right">Nominal</th>
                </tr>
            </thead>
            <tbody>
                @foreach($rows as $row)
                    <tr>
                        <td>{{ $row['date'] }}</td>
                        <td>{{ $row['teacher'] }}</td>
                        <td>
                            <strong>{{ $row['classroom'] ?? '-' }}</strong><br>
                            <span style="color: #475569;">{{ $row['subject'] ?? '-' }}</span>
                        </td>
                        <td>{{ $row['topic'] }}</td>
                        <td class="text-center">{{ $row['jp'] }}</td>
                        <td class="text-right">Rp {{ number_format((int) $row['amount'], 0, ',', '.') }}</td>
                    </tr>
                @endforeach
            </tbody>
        </table>
    @endif

    <table class="signatures">
        <tr>
            <td>
                Mengetahui,<br>
                Kepala {{ $schoolInfo['name'] }}
                <div class="sig-space"></div>
                <strong><u>{{ $schoolInfo['principal_name'] }}</u></strong>
            </td>
            <td>
                Disiapkan oleh,<br>
                Bendahara Sekolah
                <div class="sig-space"></div>
                <strong><u>______________________________</u></strong>
            </td>
        </tr>
    </table>

    <div class="footer-note">
        Dicetak otomatis dari Sistem Informasi Sekolah pada {{ $printedAt->format('d/m/Y H:i') }} WIB.
    </div>
</body>
</html>
