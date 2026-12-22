<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <title>Laporan Eksekutif Yayasan - {{ $foundation->name }}</title>
    <style>
        body { font-family: DejaVu Sans, sans-serif; font-size: 9.5px; color: #0f172a; margin: 18px 22px; }
        .header { border-bottom: 2px solid #0f172a; padding-bottom: 8px; margin-bottom: 12px; }
        .header h1 { margin: 0; font-size: 15px; text-transform: uppercase; }
        .header p { margin: 2px 0 0; font-size: 9px; color: #475569; }
        .kpis { width: 100%; border-collapse: collapse; margin-bottom: 14px; }
        .kpis td { border: 1px solid #cbd5e1; background: #f8fafc; padding: 8px 10px; width: 20%; }
        .kpi-label { font-size: 8px; text-transform: uppercase; color: #64748b; }
        .kpi-val { font-size: 13px; font-weight: bold; color: #0f172a; margin-top: 2px; }
        table.data { width: 100%; border-collapse: collapse; }
        table.data th, table.data td { border: 1px solid #cbd5e1; padding: 6px; }
        table.data th { background: #f1f5f9; font-size: 8.5px; text-transform: uppercase; color: #334155; text-align: left; }
        .text-center { text-align: center; }
        .text-right { text-align: right; }
        .footer { margin-top: 22px; text-align: right; font-size: 9px; color: #475569; }
    </style>
</head>
<body>
    <div class="header">
        <h1>{{ $foundation->name }} &mdash; Laporan Eksekutif Multi-Sekolah</h1>
        <p>{{ $foundation->address ?: '-' }} &bull; Ketua: {{ $foundation->head_name ?: '-' }} &bull; Dicetak: {{ $printedAt }}</p>
    </div>

    <table class="kpis">
        <tr>
            <td><div class="kpi-label">Total Unit Sekolah</div><div class="kpi-val">{{ $summary['schools'] }}</div></td>
            <td><div class="kpi-label">Total Siswa Aktif</div><div class="kpi-val">{{ number_format($summary['students']) }}</div></td>
            <td><div class="kpi-label">Total Guru / Kepsek</div><div class="kpi-val">{{ number_format($summary['teachers']) }}</div></td>
            <td><div class="kpi-label">Penerimaan SPP</div><div class="kpi-val">Rp {{ number_format($summary['collected'], 0, ',', '.') }}</div></td>
            <td><div class="kpi-label">Sisa Tunggakan</div><div class="kpi-val">Rp {{ number_format($summary['outstanding'], 0, ',', '.') }}</div></td>
        </tr>
    </table>

    <table class="data">
        <thead>
            <tr>
                <th class="text-center" style="width: 24px;">No</th>
                <th>Unit Sekolah</th>
                <th class="text-center" style="width: 65px;">Siswa</th>
                <th class="text-center" style="width: 60px;">Guru</th>
                <th class="text-right" style="width: 105px;">Total Tagihan</th>
                <th class="text-right" style="width: 105px;">Terbayar</th>
                <th class="text-right" style="width: 105px;">Tunggakan</th>
                <th class="text-center" style="width: 58px;">Rasio</th>
                <th class="text-right" style="width: 105px;">Nilai Aset</th>
            </tr>
        </thead>
        <tbody>
            @forelse ($units as $i => $u)
                <tr>
                    <td class="text-center">{{ $i + 1 }}</td>
                    <td><strong>{{ $u['name'] }}</strong></td>
                    <td class="text-center">{{ number_format($u['students']) }}</td>
                    <td class="text-center">{{ number_format($u['teachers']) }}</td>
                    <td class="text-right">Rp {{ number_format($u['billed'], 0, ',', '.') }}</td>
                    <td class="text-right">Rp {{ number_format($u['collected'], 0, ',', '.') }}</td>
                    <td class="text-right">Rp {{ number_format($u['outstanding'], 0, ',', '.') }}</td>
                    <td class="text-center">{{ $u['collection_rate'] }}%</td>
                    <td class="text-right">Rp {{ number_format($u['asset_value'], 0, ',', '.') }}</td>
                </tr>
            @empty
                <tr>
                    <td colspan="9" class="text-center" style="padding: 18px; color: #64748b;">Belum ada unit sekolah yang ditautkan ke yayasan ini.</td>
                </tr>
            @endforelse
        </tbody>
    </table>

    <div class="footer">Mengetahui, Pengurus {{ $foundation->name }} &mdash; <strong>{{ $foundation->head_name ?: 'Ketua Yayasan' }}</strong></div>
</body>
</html>
