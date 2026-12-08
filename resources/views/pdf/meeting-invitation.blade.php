<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <title>Surat Undangan Rapat - {{ $meeting->title }}</title>
    <style>
        @page {
            margin: 18mm 20mm;
        }
        * {
            box-sizing: border-box;
        }
        body {
            font-family: 'DejaVu Sans', Arial, sans-serif;
            font-size: 10.5px;
            line-height: 1.55;
            color: #1e293b;
            margin: 0;
            padding: 0;
        }
        .kop-surat {
            text-align: center;
            border-bottom: 3px double #0f172a;
            padding-bottom: 10px;
            margin-bottom: 16px;
        }
        .kop-surat .unit {
            font-size: 9.5px;
            font-weight: bold;
            text-transform: uppercase;
            letter-spacing: 1px;
            color: #475569;
        }
        .kop-surat h1 {
            margin: 2px 0 0;
            font-size: 15px;
            font-weight: bold;
            text-transform: uppercase;
            color: #0f172a;
        }
        .kop-surat .meta {
            margin-top: 3px;
            font-size: 8.8px;
            color: #475569;
        }
        table.header-meta {
            width: 100%;
            border-collapse: collapse;
            margin-bottom: 14px;
        }
        table.header-meta td {
            padding: 1.5px 0;
            vertical-align: top;
            font-size: 10px;
        }
        .recipient {
            margin-bottom: 14px;
            font-size: 10.5px;
        }
        .paragraph {
            margin: 0 0 12px;
            text-align: justify;
        }
        table.schedule-box {
            width: 100%;
            border-collapse: collapse;
            margin: 10px 0 14px;
            border: 1px solid #cbd5e1;
            background-color: #f8fafc;
        }
        table.schedule-box td {
            padding: 6px 10px;
            font-size: 10px;
            border-bottom: 1px solid #e2e8f0;
            vertical-align: top;
        }
        table.schedule-box tr:last-child td {
            border-bottom: none;
        }
        .label-col {
            width: 150px;
            font-weight: bold;
            color: #334155;
        }
        .agenda-box {
            border-left: 3px solid #4f46e5;
            background-color: #f8fafc;
            padding: 8px 12px;
            margin-bottom: 14px;
            font-size: 10px;
            white-space: pre-line;
        }
        table.signature {
            width: 100%;
            border-collapse: collapse;
            margin-top: 24px;
        }
        table.signature td {
            width: 50%;
            vertical-align: top;
            font-size: 10px;
        }
        .sig-space {
            height: 54px;
        }
        .footer-note {
            margin-top: 22px;
            padding-top: 8px;
            border-top: 1px dashed #cbd5e1;
            font-size: 8.5px;
            color: #64748b;
        }
    </style>
</head>
<body>
    <div class="kop-surat">
        <div class="unit">Sekretariat &amp; Tata Usaha Sekolah</div>
        <h1>{{ $schoolInfo['name'] }}</h1>
        <div class="meta">
            NPSN: {{ $schoolInfo['npsn'] }} &bull; {{ $schoolInfo['address'] }}
            @if(($schoolInfo['phone'] ?? '-') !== '-' || ($schoolInfo['email'] ?? '-') !== '-')
                <br>Telp: {{ $schoolInfo['phone'] }} &bull; Email: {{ $schoolInfo['email'] }}
            @endif
        </div>
    </div>

    <table class="header-meta">
        <tr>
            <td style="width: 78px;">Nomor</td>
            <td style="width: 10px;">:</td>
            <td style="width: 56%;">{{ $invitationNumber }}</td>
            <td style="text-align: right;">{{ $printedAt->translatedFormat('d F Y') }}</td>
        </tr>
        <tr>
            <td>Sifat</td>
            <td>:</td>
            <td colspan="2">Penting / Segera</td>
        </tr>
        <tr>
            <td>Lampiran</td>
            <td>:</td>
            <td colspan="2">-</td>
        </tr>
        <tr>
            <td>Perihal</td>
            <td>:</td>
            <td colspan="2"><strong>Undangan {{ $meeting->type_label }}</strong></td>
        </tr>
    </table>

    <div class="recipient">
        Kepada Yth.<br>
        <strong>{{ $recipientLabel }}</strong><br>
        {{ $schoolInfo['name'] }}<br>
        Di Tempat
    </div>

    <p class="paragraph">
        Dengan hormat,<br>
        Sehubungan dengan agenda kegiatan sekolah, bersama ini kami mengundang Bapak/Ibu untuk berkenan hadir pada pertemuan yang akan diselenggarakan pada:
    </p>

    <table class="schedule-box">
        <tr>
            <td class="label-col">Agenda Pertemuan</td>
            <td><strong>{{ $meeting->title }}</strong> ({{ $meeting->type_label }})</td>
        </tr>
        <tr>
            <td class="label-col">Hari / Tanggal</td>
            <td>{{ $meeting->meeting_date->translatedFormat('l, d F Y') }}</td>
        </tr>
        <tr>
            <td class="label-col">Waktu</td>
            <td>Pukul {{ $meeting->start_time }} WIB {{ $meeting->end_time ? 's/d ' . $meeting->end_time . ' WIB' : 's/d Selesai' }}</td>
        </tr>
        <tr>
            <td class="label-col">Tempat / Ruang</td>
            <td>{{ $meeting->location }}</td>
        </tr>
        @if($meeting->meeting_link)
        <tr>
            <td class="label-col">Tautan Daring</td>
            <td>{{ $meeting->meeting_link }}</td>
        </tr>
        @endif
        <tr>
            <td class="label-col">Pimpinan Rapat</td>
            <td>{{ $meeting->leader_name ?: $schoolInfo['principal_name'] }}</td>
        </tr>
    </table>

    @if($meeting->agenda)
        <div style="font-weight: bold; font-size: 10px; margin-bottom: 4px; color: #0f172a;">Pokok Pembahasan / Susunan Acara:</div>
        <div class="agenda-box">{{ $meeting->agenda }}</div>
    @endif

    <p class="paragraph">
        Mengingat pentingnya pembahasan pada pertemuan tersebut, kami mengharapkan kehadiran Bapak/Ibu tepat pada waktunya.
        @if(in_array($meeting->meeting_type, ['wali_murid', 'komite'], true))
            Konfirmasi kehadiran juga dapat disampaikan melalui Portal Orang Tua / Wali Murid.
        @endif
        Atas perhatian dan kerja sama Bapak/Ibu, kami ucapkan terima kasih.
    </p>

    <table class="signature">
        <tr>
            <td></td>
            <td style="padding-left: 30px;">
                Hormat kami,<br>
                Kepala {{ $schoolInfo['name'] }}
                <div class="sig-space"></div>
                <strong><u>{{ $schoolInfo['principal_name'] }}</u></strong>
            </td>
        </tr>
    </table>

    <div class="footer-note">
        Dokumen undangan resmi dicetak melalui Sistem Informasi Sekolah &bull; No. Referensi: {{ $invitationNumber }}
    </div>
</body>
</html>
