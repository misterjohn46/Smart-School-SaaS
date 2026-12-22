<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <title>Rekap Inventaris Sarpras</title>
    <style>
        body { font-family: DejaVu Sans, sans-serif; font-size: 9.5px; color: #0f172a; margin: 18px 22px; }
        .header { border-bottom: 2px solid #0f172a; padding-bottom: 8px; margin-bottom: 12px; }
        .header h1 { margin: 0; font-size: 14px; text-transform: uppercase; }
        .header p { margin: 2px 0 0; font-size: 9px; color: #475569; }
        table { width: 100%; border-collapse: collapse; margin-top: 8px; }
        th, td { border: 1px solid #cbd5e1; padding: 5px 6px; vertical-align: top; }
        th { background: #f1f5f9; font-size: 8.5px; text-transform: uppercase; color: #334155; text-align: left; }
        .text-center { text-align: center; }
        .text-right { text-align: right; }
        .mono { font-family: monospace; font-size: 8.5px; }
        .summary { margin-top: 12px; font-weight: bold; text-align: right; font-size: 10px; }
        .footer { margin-top: 22px; text-align: right; font-size: 9px; color: #475569; }
    </style>
</head>
<body>
    <div class="header">
        <h1>{{ $school['name'] }} &mdash; Laporan Inventaris Sarana &amp; Prasarana</h1>
        <p>NPSN: {{ $school['npsn'] }} &bull; {{ $school['address'] }} &bull; Dicetak: {{ $printedAt }}</p>
    </div>

    <table>
        <thead>
            <tr>
                <th class="text-center" style="width: 24px;">No</th>
                <th style="width: 96px;">Kode Aset</th>
                <th>Nama Barang / Ruangan</th>
                <th style="width: 78px;">Kategori</th>
                <th style="width: 110px;">Lokasi</th>
                <th class="text-center" style="width: 44px;">Jml</th>
                <th class="text-center" style="width: 82px;">Kondisi</th>
                <th style="width: 72px;">Sumber</th>
                <th class="text-right" style="width: 100px;">Nilai Perolehan</th>
            </tr>
        </thead>
        <tbody>
            @forelse ($assets as $i => $asset)
                <tr>
                    <td class="text-center">{{ $i + 1 }}</td>
                    <td class="mono">{{ $asset->asset_code }}</td>
                    <td>{{ $asset->name }}</td>
                    <td>{{ strtoupper($asset->category) }}</td>
                    <td>{{ $asset->location ?: '-' }}</td>
                    <td class="text-center">{{ $asset->quantity }}</td>
                    <td class="text-center">{{ strtoupper(str_replace('_', ' ', $asset->condition)) }}</td>
                    <td>{{ $asset->funding_source ?: '-' }}</td>
                    <td class="text-right">Rp {{ number_format($asset->purchase_price, 0, ',', '.') }}</td>
                </tr>
            @empty
                <tr>
                    <td colspan="9" class="text-center" style="padding: 18px; color: #64748b;">Belum ada data aset sarpras tercatat.</td>
                </tr>
            @endforelse
        </tbody>
    </table>

    <div class="summary">Total Nilai Aset Tercatat: Rp {{ number_format($totalValue, 0, ',', '.') }}</div>
    <div class="footer">Mengetahui, Kepala {{ $school['name'] }} &mdash; <strong>{{ $school['principal_name'] }}</strong></div>
</body>
</html>
