<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <title>Buku Agenda Persuratan</title>
    <style>
        body { font-family: DejaVu Sans, sans-serif; font-size: 9.5px; color: #0f172a; margin: 18px 22px; }
        .header { border-bottom: 2px solid #0f172a; padding-bottom: 8px; margin-bottom: 12px; }
        .header h1 { margin: 0; font-size: 14px; text-transform: uppercase; }
        .header p { margin: 2px 0 0; font-size: 9px; color: #475569; }
        table { width: 100%; border-collapse: collapse; margin-top: 8px; }
        th, td { border: 1px solid #cbd5e1; padding: 5px 6px; vertical-align: top; }
        th { background: #f1f5f9; font-size: 8.5px; text-transform: uppercase; color: #334155; text-align: left; }
        .text-center { text-align: center; }
        .mono { font-family: monospace; font-size: 8.5px; }
        .footer { margin-top: 18px; text-align: right; font-size: 9px; color: #475569; }
    </style>
</head>
<body>
    <div class="header">
        <h1>{{ $school['name'] }} &mdash; Buku Agenda Surat {{ $direction === 'inbound' ? 'Masuk' : ($direction === 'outbound' ? 'Keluar' : 'Masuk & Keluar') }}</h1>
        <p>NPSN: {{ $school['npsn'] }} &bull; {{ $school['address'] }} &bull; Dicetak: {{ $printedAt }}</p>
    </div>

    <table>
        <thead>
            <tr>
                <th class="text-center" style="width: 24px;">No</th>
                <th style="width: 66px;">Arah</th>
                <th style="width: 115px;">Nomor Surat</th>
                <th style="width: 72px;">Tanggal</th>
                <th>Perihal</th>
                <th style="width: 130px;">Pengirim / Tujuan</th>
                <th style="width: 105px;">Disposisi / Acc</th>
                <th style="width: 90px;">Kode Verifikasi</th>
                <th style="width: 68px;">Status</th>
            </tr>
        </thead>
        <tbody>
            @forelse ($letters as $i => $letter)
                <tr>
                    <td class="text-center">{{ $i + 1 }}</td>
                    <td>{{ $letter->direction === 'inbound' ? 'Masuk' : 'Keluar' }}</td>
                    <td class="mono">{{ $letter->reference_number }}</td>
                    <td>{{ $letter->letter_date->format('d/m/Y') }}</td>
                    <td>{{ $letter->subject }}</td>
                    <td>{{ $letter->counterparty_name }}</td>
                    <td>{{ $letter->direction === 'inbound' ? ($letter->dispositionTo->name ?? '-') : ($letter->approvedBy->name ?? '-') }}</td>
                    <td class="mono">{{ $letter->verification_token }}</td>
                    <td>{{ strtoupper(str_replace('_', ' ', $letter->status)) }}</td>
                </tr>
            @empty
                <tr>
                    <td colspan="9" class="text-center" style="padding: 18px; color: #64748b;">Belum ada arsip surat tercatat.</td>
                </tr>
            @endforelse
        </tbody>
    </table>

    <div class="footer">
        Mengetahui, Kepala {{ $school['name'] }} &mdash; <strong>{{ $school['principal_name'] }}</strong>
    </div>
</body>
</html>
