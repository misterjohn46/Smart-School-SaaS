<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <title>Jadwal Pengawas Ujian</title>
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
        .footer { margin-top: 20px; text-align: right; font-size: 9px; color: #475569; }
    </style>
</head>
<body>
    <div class="header">
        <h1>{{ $school['name'] }} &mdash; Jadwal Pengawas Ujian</h1>
        <p>NPSN: {{ $school['npsn'] }} &bull; {{ $school['address'] }} &bull; Dicetak: {{ $printedAt }}</p>
    </div>

    <table>
        <thead>
            <tr>
                <th class="text-center" style="width: 24px;">No</th>
                <th style="width: 72px;">Tanggal</th>
                <th style="width: 82px;">Jam</th>
                <th style="width: 58px;">Sesi</th>
                <th style="width: 90px;">Ruang</th>
                <th>Mata Pelajaran / Ujian</th>
                <th>Pengawas 1</th>
                <th>Pengawas 2</th>
                <th class="text-center" style="width: 68px;">Status</th>
            </tr>
        </thead>
        <tbody>
            @forelse ($schedules as $i => $s)
                <tr>
                    <td class="text-center">{{ $i + 1 }}</td>
                    <td>{{ $s->exam_date->format('d/m/Y') }}</td>
                    <td class="mono">{{ $s->start_time }} - {{ $s->end_time }}</td>
                    <td>{{ $s->session_label }}</td>
                    <td><strong>{{ $s->room_name }}</strong></td>
                    <td>{{ $s->exam_name }}</td>
                    <td>{{ $s->proctorOne->name ?? '-' }} {{ $s->proctor_one_present ? '(H)' : '' }}</td>
                    <td>{{ $s->proctorTwo->name ?? '-' }} {{ $s->proctor_two_present ? '(H)' : '' }}</td>
                    <td class="text-center">{{ strtoupper($s->status) }}</td>
                </tr>
            @empty
                <tr>
                    <td colspan="9" class="text-center" style="padding: 16px; color: #64748b;">Belum ada jadwal pengawas ujian.</td>
                </tr>
            @endforelse
        </tbody>
    </table>

    <div class="footer">Mengetahui, Kepala {{ $school['name'] }} &mdash; <strong>{{ $school['principal_name'] }}</strong></div>
</body>
</html>
