<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <title>Jadwal Piket & Guru Pengganti</title>
    <style>
        body { font-family: DejaVu Sans, sans-serif; font-size: 9.5px; color: #0f172a; margin: 18px 22px; }
        .header { border-bottom: 2px solid #0f172a; padding-bottom: 8px; margin-bottom: 14px; }
        .header h1 { margin: 0; font-size: 14px; text-transform: uppercase; }
        .header p { margin: 2px 0 0; font-size: 9px; color: #475569; }
        h2 { font-size: 11px; margin: 14px 0 6px; text-transform: uppercase; color: #1e293b; }
        table { width: 100%; border-collapse: collapse; margin-bottom: 12px; }
        th, td { border: 1px solid #cbd5e1; padding: 5px 6px; vertical-align: top; }
        th { background: #f1f5f9; font-size: 8.5px; text-transform: uppercase; color: #334155; text-align: left; }
        .text-center { text-align: center; }
        .footer { margin-top: 18px; text-align: right; font-size: 9px; color: #475569; }
    </style>
</head>
<body>
    <div class="header">
        <h1>{{ $school['name'] }} &mdash; Jadwal Piket &amp; Penugasan Guru Pengganti</h1>
        <p>NPSN: {{ $school['npsn'] }} &bull; {{ $school['address'] }} &bull; Dicetak: {{ $printedAt }}</p>
    </div>

    <h2>A. Jadwal Piket Mingguan</h2>
    <table>
        <thead>
            <tr>
                <th class="text-center" style="width: 24px;">No</th>
                <th style="width: 80px;">Hari</th>
                <th>Nama Guru Piket</th>
                <th style="width: 80px;">Shift</th>
                <th style="width: 140px;">Lokasi</th>
                <th>Catatan</th>
            </tr>
        </thead>
        <tbody>
            @forelse ($duties as $i => $d)
                <tr>
                    <td class="text-center">{{ $i + 1 }}</td>
                    <td>{{ ucfirst($d->day_of_week) }}</td>
                    <td><strong>{{ $d->teacher->name ?? '-' }}</strong></td>
                    <td>{{ $d->shift_label }}</td>
                    <td>{{ $d->location ?: '-' }}</td>
                    <td>{{ $d->notes ?: '-' }}</td>
                </tr>
            @empty
                <tr><td colspan="6" class="text-center" style="padding: 12px; color: #64748b;">Belum ada jadwal piket terdaftar.</td></tr>
            @endforelse
        </tbody>
    </table>

    <h2>B. Penugasan Guru Pengganti Terbaru</h2>
    <table>
        <thead>
            <tr>
                <th class="text-center" style="width: 24px;">No</th>
                <th style="width: 72px;">Tanggal</th>
                <th style="width: 80px;">Jam</th>
                <th>Guru Berhalangan</th>
                <th>Guru Pengganti</th>
                <th>Kelas &amp; Mapel</th>
                <th>Keterangan</th>
                <th class="text-center" style="width: 72px;">Status</th>
            </tr>
        </thead>
        <tbody>
            @forelse ($substitutes as $i => $s)
                <tr>
                    <td class="text-center">{{ $i + 1 }}</td>
                    <td>{{ $s->date->format('d/m/Y') }}</td>
                    <td>{{ $s->time_slot ?: '-' }}</td>
                    <td>{{ $s->absentTeacher->name ?? '-' }}</td>
                    <td><strong>{{ $s->substituteTeacher->name ?? '-' }}</strong></td>
                    <td>{{ $s->classroom->name ?? '-' }} &bull; {{ $s->subject->name ?? '-' }}</td>
                    <td>{{ $s->reason ?: '-' }}</td>
                    <td class="text-center">{{ strtoupper($s->status) }}</td>
                </tr>
            @empty
                <tr><td colspan="8" class="text-center" style="padding: 12px; color: #64748b;">Belum ada penugasan guru pengganti.</td></tr>
            @endforelse
        </tbody>
    </table>

    <div class="footer">Mengetahui, Kepala {{ $school['name'] }} &mdash; <strong>{{ $school['principal_name'] }}</strong></div>
</body>
</html>
