<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <title>Rekap Presensi Bulanan - {{ $schoolInfo['name'] }}</title>
    <style>
        @page {
            size: a4 landscape;
            margin: 10mm 9mm;
        }
        * {
            box-sizing: border-box;
        }
        body {
            font-family: 'DejaVu Sans', Arial, sans-serif;
            font-size: 8px;
            line-height: 1.25;
            color: #0f172a;
            margin: 0;
            padding: 0;
        }
        .kop-surat {
            text-align: center;
            border-bottom: 2.5px double #0f172a;
            padding-bottom: 5px;
            margin-bottom: 8px;
        }
        .kop-surat .unit {
            font-size: 7.5px;
            font-weight: bold;
            text-transform: uppercase;
            letter-spacing: 0.8px;
            color: #475569;
        }
        .kop-surat h1 {
            margin: 2px 0 0;
            font-size: 13px;
            font-weight: bold;
            text-transform: uppercase;
            color: #0f172a;
        }
        .kop-surat .meta {
            margin-top: 2px;
            font-size: 7.5px;
            color: #475569;
        }
        .header-meta {
            width: 100%;
            margin-bottom: 7px;
            border-collapse: collapse;
        }
        .header-meta td {
            font-size: 8px;
            padding: 1px 0;
            vertical-align: top;
        }
        .report-title {
            font-size: 10.5px;
            font-weight: bold;
            text-transform: uppercase;
            margin-bottom: 2px;
            color: #0f172a;
        }
        table.matrix {
            width: 100%;
            border-collapse: collapse;
            table-layout: fixed;
        }
        table.matrix th,
        table.matrix td {
            border: 1px solid #94a3b8;
            padding: 2.5px 1px;
            text-align: center;
            vertical-align: middle;
            font-size: 7.2px;
        }
        table.matrix thead th {
            background-color: #e2e8f0;
            color: #0f172a;
            font-weight: bold;
        }
        table.matrix th.col-no,
        table.matrix td.col-no {
            width: 5.5mm;
        }
        table.matrix th.col-name,
        table.matrix td.col-name {
            width: 44mm;
            text-align: left;
            padding: 2.5px 4px;
            overflow: hidden;
        }
        table.matrix th.col-day,
        table.matrix td.col-day {
            width: 5.4mm;
        }
        table.matrix th.col-sum,
        table.matrix td.col-sum {
            width: 6.4mm;
            font-weight: bold;
        }
        table.matrix th.col-pct,
        table.matrix td.col-pct {
            width: 10.5mm;
            font-weight: bold;
        }
        .sub-id {
            font-size: 6.2px;
            color: #475569;
            display: block;
        }
        .dow-sub {
            display: block;
            font-size: 5.5px;
            font-weight: normal;
            color: #475569;
        }
        .is-holiday-head {
            background-color: #fee2e2 !important;
            color: #991b1b !important;
        }
        .cell-H {
            background-color: #dcfce7;
            color: #166534;
            font-weight: bold;
        }
        .cell-T {
            background-color: #fef3c7;
            color: #92400e;
            font-weight: bold;
        }
        .cell-I {
            background-color: #dbeafe;
            color: #1e40af;
            font-weight: bold;
        }
        .cell-S {
            background-color: #f3e8ff;
            color: #6b21a8;
            font-weight: bold;
        }
        .cell-A {
            background-color: #ffe4e6;
            color: #be123c;
            font-weight: bold;
        }
        .cell-holiday {
            background-color: #f1f5f9;
            color: #94a3b8;
        }
        .cell-empty {
            background-color: #ffffff;
            color: #cbd5e1;
        }
        .legend-bar {
            margin-top: 7px;
            font-size: 7.5px;
        }
        .legend-chip {
            display: inline-block;
            padding: 1.5px 5px;
            border-radius: 2px;
            font-weight: bold;
            margin-right: 6px;
            border: 1px solid #cbd5e1;
        }
        .signatures {
            width: 100%;
            margin-top: 12px;
            border-collapse: collapse;
        }
        .signatures td {
            width: 50%;
            text-align: center;
            font-size: 8px;
            vertical-align: top;
        }
        .sig-space {
            height: 36px;
        }
        .footer-note {
            margin-top: 6px;
            font-size: 6.8px;
            color: #64748b;
            text-align: left;
        }
    </style>
</head>
<body>
    <div class="kop-surat">
        <div class="unit">Laporan Rekapitulasi Kehadiran Bulanan</div>
        <h1>{{ $schoolInfo['name'] }}</h1>
        <div class="meta">
            NPSN: {{ $schoolInfo['npsn'] }} &bull; {{ $schoolInfo['address'] }}
            @if(!empty($schoolInfo['phone']) && $schoolInfo['phone'] !== '-')
                &bull; Telp: {{ $schoolInfo['phone'] }}
            @endif
        </div>
    </div>

    <table class="header-meta">
        <tr>
            <td style="width: 65%;">
                <div class="report-title">
                    {{ $matrix['type'] === 'teachers' ? 'Daftar Hadir Guru & Tenaga Kependidikan (PTK)' : 'Daftar Hadir Siswa Bulanan' }}
                </div>
                <div>
                    Periode: <strong>{{ $matrix['month_label'] }}</strong>
                    @if($matrix['type'] === 'students' && $matrix['classroom'])
                        &nbsp;|&nbsp; Kelas: <strong>{{ $matrix['classroom']['name'] }}</strong> ({{ $matrix['classroom']['department'] }})
                    @endif
                </div>
            </td>
            <td style="width: 35%; text-align: right;">
                @if($matrix['type'] === 'students' && $matrix['classroom'])
                    Wali Kelas: <strong>{{ $matrix['classroom']['homeroom_teacher'] }}</strong><br>
                @endif
                Total {{ $matrix['type'] === 'teachers' ? 'Guru & PTK' : 'Siswa' }}: <strong>{{ $matrix['summary']['total_people'] }}</strong>
                &nbsp;|&nbsp; Rata-rata Hadir: <strong>{{ $matrix['summary']['average_rate'] }}%</strong>
            </td>
        </tr>
    </table>

    <table class="matrix">
        <thead>
            <tr>
                <th class="col-no" rowspan="2">No</th>
                <th class="col-name" rowspan="2">
                    Nama Lengkap ({{ $matrix['type'] === 'teachers' ? 'NIP' : 'NISN' }})
                </th>
                <th colspan="{{ $matrix['days_in_month'] }}">Tanggal (1 s.d {{ $matrix['days_in_month'] }})</th>
                <th class="col-sum cell-H" rowspan="2">H</th>
                <th class="col-sum cell-T" rowspan="2">T</th>
                <th class="col-sum cell-I" rowspan="2">I</th>
                <th class="col-sum cell-S" rowspan="2">S</th>
                <th class="col-sum cell-A" rowspan="2">A</th>
                <th class="col-pct" rowspan="2">% Hadir</th>
            </tr>
            <tr>
                @foreach($matrix['days'] as $dayMeta)
                    <th class="col-day {{ $dayMeta['is_holiday'] ? 'is-holiday-head' : '' }}">
                        {{ $dayMeta['day'] }}
                        <span class="dow-sub">{{ substr($dayMeta['dow_label'], 0, 1) }}</span>
                    </th>
                @endforeach
            </tr>
        </thead>
        <tbody>
            @forelse($matrix['rows'] as $row)
                <tr>
                    <td class="col-no">{{ $row['no'] }}</td>
                    <td class="col-name">
                        <strong>{{ $row['name'] }}</strong>
                        <span class="sub-id">{{ $row['identifier'] }}</span>
                    </td>
                    @foreach($matrix['days'] as $dayMeta)
                        @php
                            $code = $row['days'][$dayMeta['day']] ?? null;
                            $cellClass = $code
                                ? 'cell-' . $code
                                : ($dayMeta['is_holiday'] ? 'cell-holiday' : 'cell-empty');
                        @endphp
                        <td class="col-day {{ $cellClass }}">{{ $code ?? '-' }}</td>
                    @endforeach
                    <td class="col-sum cell-H">{{ $row['counts']['H'] }}</td>
                    <td class="col-sum cell-T">{{ $row['counts']['T'] }}</td>
                    <td class="col-sum cell-I">{{ $row['counts']['I'] }}</td>
                    <td class="col-sum cell-S">{{ $row['counts']['S'] }}</td>
                    <td class="col-sum cell-A">{{ $row['counts']['A'] }}</td>
                    <td class="col-pct">{{ $row['counts']['rate'] }}%</td>
                </tr>
            @empty
                <tr>
                    <td colspan="{{ 8 + $matrix['days_in_month'] }}" style="padding: 14px; color: #64748b;">
                        Belum ada data pada filter yang dipilih.
                    </td>
                </tr>
            @endforelse
        </tbody>
    </table>

    <div class="legend-bar">
        <strong>Keterangan Kode:</strong>
        <span class="legend-chip cell-H">H = Hadir ({{ $matrix['summary']['H'] }})</span>
        <span class="legend-chip cell-T">T = Terlambat ({{ $matrix['summary']['T'] }})</span>
        <span class="legend-chip cell-I">I = Izin ({{ $matrix['summary']['I'] }})</span>
        <span class="legend-chip cell-S">S = Sakit ({{ $matrix['summary']['S'] }})</span>
        <span class="legend-chip cell-A">A = Alpa ({{ $matrix['summary']['A'] }})</span>
        <span class="legend-chip cell-holiday">- = Libur / Belum Tercatat</span>
    </div>

    <table class="signatures">
        <tr>
            <td>
                Mengetahui,<br>
                Kepala Sekolah
                <div class="sig-space"></div>
                <strong><u>{{ $schoolInfo['principal_name'] }}</u></strong>
            </td>
            <td>
                Dicetak tanggal {{ $printedAt }}<br>
                {{ $matrix['type'] === 'teachers' ? 'Admin / Koordinator Kepegawaian' : 'Wali Kelas ' . ($matrix['classroom']['name'] ?? '') }}
                <div class="sig-space"></div>
                <strong><u>{{ $matrix['type'] === 'teachers' ? 'Administrator Sekolah' : ($matrix['classroom']['homeroom_teacher'] ?? 'Wali Kelas') }}</u></strong>
            </td>
        </tr>
    </table>

    <div class="footer-note">
        Dokumen rekap presensi resmi {{ $schoolInfo['name'] }} &bull; Dihasilkan otomatis oleh Sistem Informasi Sekolah.
    </div>
</body>
</html>
