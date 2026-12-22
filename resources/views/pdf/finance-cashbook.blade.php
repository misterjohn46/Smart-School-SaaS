<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <title>Laporan Buku Kas & Neraca Keuangan</title>
    <style>
        @page {
            margin: 14mm 14mm 16mm 14mm;
        }
        body {
            font-family: DejaVu Sans, sans-serif;
            font-size: 8.5px;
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
            font-size: 10px;
            margin: 0 0 2px;
            text-transform: uppercase;
            font-weight: bold;
            color: #334155;
        }
        .kop p {
            font-size: 7.5px;
            margin: 0;
            color: #64748b;
        }
        .period {
            text-align: center;
            font-size: 8.5px;
            margin-bottom: 10px;
            color: #334155;
        }
        .section-title {
            font-size: 9px;
            font-weight: bold;
            text-transform: uppercase;
            color: #0f172a;
            border-bottom: 1px solid #cbd5e1;
            padding-bottom: 2px;
            margin-top: 10px;
            margin-bottom: 5px;
        }
        table {
            width: 100%;
            border-collapse: collapse;
        }
        .kpi th,
        .kpi td {
            border: 1px solid #94a3b8;
            padding: 5px 6px;
            text-align: center;
            font-size: 8.5px;
        }
        .kpi th {
            background: #f1f5f9;
            font-size: 7.5px;
            text-transform: uppercase;
        }
        .neraca td,
        .neraca th {
            border: 1px solid #94a3b8;
            padding: 4px 6px;
            font-size: 8px;
        }
        .neraca th {
            background: #f1f5f9;
            text-align: left;
            text-transform: uppercase;
            font-size: 7.5px;
        }
        .data th,
        .data td {
            border: 1px solid #cbd5e1;
            padding: 3.5px 5px;
            font-size: 7.5px;
            vertical-align: top;
        }
        .data th {
            background: #f1f5f9;
            font-weight: bold;
            text-transform: uppercase;
            font-size: 7px;
            text-align: center;
        }
        .right {
            text-align: right;
        }
        .center {
            text-align: center;
        }
        .income {
            color: #047857;
            font-weight: bold;
        }
        .expense {
            color: #b91c1c;
            font-weight: bold;
        }
        .total-row {
            background: #f8fafc;
            font-weight: bold;
        }
        .ttd-wrap {
            margin-top: 20px;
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
        .footer {
            margin-top: 10px;
            text-align: right;
            font-size: 7px;
            color: #64748b;
        }
    </style>
</head>
<body>
    <div class="kop">
        <h1>{{ $schoolInfo['name'] }}</h1>
        <h2>LAPORAN BUKU KAS, ARUS KAS & NERACA KEUANGAN</h2>
        <p>NPSN: {{ $schoolInfo['npsn'] }} &bull; {{ $schoolInfo['address'] }} &bull; Telp: {{ $schoolInfo['phone'] }}</p>
    </div>

    <div class="period">
        Periode Arus Kas: <strong>{{ $filters['start_date'] }}</strong> s.d. <strong>{{ $filters['end_date'] }}</strong>
        &nbsp;|&nbsp; Posisi Neraca per: <strong>{{ $balanceSheet['as_of'] }}</strong>
    </div>

    <div class="section-title">A. Ringkasan Arus Kas Periode</div>
    <table class="kpi">
        <thead>
            <tr>
                <th>Pemasukan SPP</th>
                <th>Pemasukan Non-SPP</th>
                <th>Total Pemasukan</th>
                <th>Honor Guru</th>
                <th>Operasional Lain</th>
                <th>Total Pengeluaran</th>
                <th>Surplus / Defisit</th>
            </tr>
        </thead>
        <tbody>
            <tr>
                <td>Rp {{ number_format($summary['spp_income'], 0, ',', '.') }}</td>
                <td>Rp {{ number_format($summary['manual_income'], 0, ',', '.') }}</td>
                <td class="income">Rp {{ number_format($summary['total_income'], 0, ',', '.') }}</td>
                <td>Rp {{ number_format($summary['payroll_expense'], 0, ',', '.') }}</td>
                <td>Rp {{ number_format($summary['manual_expense'], 0, ',', '.') }}</td>
                <td class="expense">Rp {{ number_format($summary['total_expense'], 0, ',', '.') }}</td>
                <td><strong>Rp {{ number_format($summary['net_cashflow'], 0, ',', '.') }}</strong></td>
            </tr>
        </tbody>
    </table>

    <div class="section-title">B. Neraca Keuangan Ringkas (per {{ $balanceSheet['as_of'] }})</div>
    <table class="neraca">
        <thead>
            <tr>
                <th style="width: 34%;">Aset</th>
                <th style="width: 16%; text-align: right;">Nominal (Rp)</th>
                <th style="width: 34%;">Liabilitas & Ekuitas</th>
                <th style="width: 16%; text-align: right;">Nominal (Rp)</th>
            </tr>
        </thead>
        <tbody>
            <tr>
                <td>Kas &amp; Bank (Saldo Kumulatif)</td>
                <td class="right">{{ number_format($balanceSheet['assets']['cash_and_bank'], 0, ',', '.') }}</td>
                <td>Titipan Tabungan / Dompet Siswa</td>
                <td class="right">{{ number_format($balanceSheet['liabilities']['student_wallets'], 0, ',', '.') }}</td>
            </tr>
            <tr>
                <td>Piutang Tagihan Siswa / SPP</td>
                <td class="right">{{ number_format($balanceSheet['assets']['student_receivables'], 0, ',', '.') }}</td>
                <td>Dana Bersih / Ekuitas Sekolah</td>
                <td class="right">{{ number_format($balanceSheet['equity']['net_assets'], 0, ',', '.') }}</td>
            </tr>
            <tr class="total-row">
                <td>TOTAL ASET</td>
                <td class="right">Rp {{ number_format($balanceSheet['assets']['total'], 0, ',', '.') }}</td>
                <td>TOTAL LIABILITAS &amp; EKUITAS</td>
                <td class="right">Rp {{ number_format($balanceSheet['liabilities']['total'] + $balanceSheet['equity']['net_assets'], 0, ',', '.') }}</td>
            </tr>
        </tbody>
    </table>

    <div class="section-title">C. Rincian Transaksi Buku Kas &amp; Arus Kas ({{ count($entries) }} entri)</div>
    <table class="data">
        <thead>
            <tr>
                <th style="width: 9%;">Tanggal</th>
                <th style="width: 14%;">Referensi</th>
                <th style="width: 11%;">Sumber</th>
                <th style="width: 16%;">Kategori</th>
                <th style="width: 24%;">Uraian / Pihak</th>
                <th style="width: 13%;">Pemasukan</th>
                <th style="width: 13%;">Pengeluaran</th>
            </tr>
        </thead>
        <tbody>
            @forelse ($entries as $row)
                <tr>
                    <td class="center">{{ $row['date'] }}</td>
                    <td class="center">{{ $row['reference'] }}</td>
                    <td class="center">{{ $row['source_label'] }}</td>
                    <td>{{ $row['category_name'] }}</td>
                    <td>
                        {{ $row['description'] }}
                        @if (! empty($row['counterparty']))
                            <br><span style="color: #64748b;">Pihak: {{ $row['counterparty'] }}</span>
                        @endif
                    </td>
                    <td class="right income">
                        {{ $row['type'] === 'income' ? number_format($row['amount'], 0, ',', '.') : '-' }}
                    </td>
                    <td class="right expense">
                        {{ $row['type'] === 'expense' ? number_format($row['amount'], 0, ',', '.') : '-' }}
                    </td>
                </tr>
            @empty
                <tr>
                    <td colspan="7" class="center" style="padding: 12px; color: #64748b;">
                        Tidak ada transaksi pada periode yang dipilih.
                    </td>
                </tr>
            @endforelse
        </tbody>
    </table>

    <table class="ttd-wrap">
        <tr>
            <td>
                Mengetahui,<br>
                Kepala Sekolah
                <div class="ttd-space"></div>
                <strong><u>{{ $schoolInfo['principal_name'] }}</u></strong>
            </td>
            <td>
                Bendahara Sekolah
                <br>&nbsp;
                <div class="ttd-space"></div>
                <strong><u>........................................</u></strong>
            </td>
        </tr>
    </table>

    <div class="footer">
        Dicetak otomatis dari Sistem Informasi Sekolah pada {{ $printedAt }}.
    </div>
</body>
</html>
