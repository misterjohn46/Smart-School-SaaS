<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <title>Laporan Buku Tamu Digital - {{ $schoolInfo['name'] }}</title>
    <style>
        @page {
            margin: 14mm 15mm;
        }
        * {
            box-sizing: border-box;
        }
        body {
            font-family: 'DejaVu Sans', Arial, sans-serif;
            font-size: 9.5px;
            line-height: 1.4;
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
            font-size: 14px;
            font-weight: bold;
            text-transform: uppercase;
            color: #0f172a;
        }
        .kop-surat .meta {
            margin-top: 2px;
            font-size: 8.5px;
            color: #475569;
        }
        .title-row {
            margin-bottom: 10px;
        }
        .title-row h2 {
            margin: 0;
            font-size: 11.5px;
            font-weight: bold;
            color: #0f172a;
        }
        .title-row .sub {
            font-size: 8.5px;
            color: #475569;
            margin-top: 2px;
        }
        table.report {
            width: 100%;
            border-collapse: collapse;
        }
        table.report th,
        table.report td {
            border: 1px solid #cbd5e1;
            padding: 5px 6px;
            vertical-align: top;
            font-size: 8.8px;
        }
        table.report th {
            background-color: #f1f5f9;
            color: #0f172a;
            font-weight: bold;
            text-align: left;
        }
        .text-center {
            text-align: center;
        }
        .badge {
            display: inline-block;
            padding: 1.5px 5px;
            border-radius: 3px;
            font-size: 8px;
            font-weight: bold;
        }
        .badge-in {
            background-color: #fef3c7;
            color: #92400e;
        }
        .badge-out {
            background-color: #dcfce7;
            color: #166534;
        }
        .sig-img {
            max-width: 72px;
            max-height: 28px;
            display: block;
            margin: 0 auto;
        }
        .footer {
            margin-top: 14px;
            font-size: 8px;
            color: #64748b;
            border-top: 1px dashed #cbd5e1;
            padding-top: 6px;
        }
    </style>
</head>
<body>
    <div class="kop-surat">
        <div class="unit">Front Office &amp; Pelayanan Tamu Sekolah</div>
        <h1>{{ $schoolInfo['name'] }}</h1>
        <div class="meta">
            NPSN: {{ $schoolInfo['npsn'] }} &bull; {{ $schoolInfo['address'] }}
            @if(($schoolInfo['phone'] ?? '-') !== '-')
                &bull; Telp: {{ $schoolInfo['phone'] }}
            @endif
        </div>
    </div>

    <div class="title-row">
        <h2>REKAPITULASI BUKU TAMU DIGITAL</h2>
        <div class="sub">
            Total Data: {{ $entries->count() }} Kunjungan
            @if(! empty($filters['date_from']) || ! empty($filters['date_to']))
                &bull; Periode: {{ $filters['date_from'] ?: 'Awal' }} s/d {{ $filters['date_to'] ?: 'Sekarang' }}
            @endif
            &bull; Dicetak: {{ $printedAt->format('d/m/Y H:i') }} WIB
        </div>
    </div>

    @php
        $typeLabels = [
            'wali_murid' => 'Wali Murid',
            'tamu_dinas' => 'Tamu Dinas',
            'mitra_industri' => 'Mitra / DUDI',
            'calon_siswa' => 'Calon Siswa',
            'alumni' => 'Alumni',
            'tamu_umum' => 'Tamu Umum',
        ];
    @endphp

    <table class="report">
        <thead>
            <tr>
                <th style="width: 24px;" class="text-center">No</th>
                <th style="width: 90px;">Kode &amp; Waktu</th>
                <th style="width: 140px;">Nama Tamu &amp; Instansi</th>
                <th style="width: 76px;">Kategori</th>
                <th style="width: 110px;">Bertemu Dengan</th>
                <th>Keperluan Kunjungan</th>
                <th style="width: 76px;" class="text-center">Status</th>
                <th style="width: 82px;" class="text-center">Paraf</th>
            </tr>
        </thead>
        <tbody>
            @forelse($entries as $idx => $entry)
                <tr>
                    <td class="text-center">{{ $idx + 1 }}</td>
                    <td>
                        <strong>{{ $entry->visitor_code }}</strong><br>
                        Masuk: {{ $entry->checked_in_at?->format('d/m/Y H:i') }}<br>
                        @if($entry->checked_out_at)
                            Pulang: {{ $entry->checked_out_at->format('d/m/Y H:i') }}
                        @else
                            <span style="color: #64748b;">Pulang: -</span>
                        @endif
                    </td>
                    <td>
                        <strong>{{ $entry->full_name }}</strong><br>
                        {{ $entry->institution ?: '-' }}
                        @if($entry->phone)
                            <br><span style="color: #475569;">HP: {{ $entry->phone }}</span>
                        @endif
                        @if($entry->vehicle_plate)
                            <br><span style="color: #475569;">Nopol: {{ $entry->vehicle_plate }}</span>
                        @endif
                    </td>
                    <td>{{ $typeLabels[$entry->visitor_type] ?? $entry->visitor_type }}</td>
                    <td>
                        {{ $entry->host_name }}
                        @if($entry->badge_number)
                            <br><span style="color: #475569;">Badge: {{ $entry->badge_number }}</span>
                        @endif
                    </td>
                    <td>{{ $entry->purpose }}</td>
                    <td class="text-center">
                        @if($entry->status === 'checked_out')
                            <span class="badge badge-out">Selesai</span>
                        @else
                            <span class="badge badge-in">Berkunjung</span>
                        @endif
                    </td>
                    <td class="text-center">
                        @if($entry->signature && str_starts_with($entry->signature, 'data:image/'))
                            <img src="{{ $entry->signature }}" alt="TTD" class="sig-img">
                        @else
                            <span style="color: #94a3b8;">-</span>
                        @endif
                    </td>
                </tr>
            @empty
                <tr>
                    <td colspan="8" class="text-center" style="padding: 14px; color: #64748b;">
                        Belum ada data kunjungan tamu pada filter yang dipilih.
                    </td>
                </tr>
            @endforelse
        </tbody>
    </table>

    <div class="footer">
        Dokumen rekap resmi Buku Tamu Digital {{ $schoolInfo['name'] }} &bull; Dihasilkan otomatis oleh Sistem Informasi Sekolah.
    </div>
</body>
</html>
