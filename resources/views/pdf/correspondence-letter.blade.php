<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <title>{{ $letter->reference_number }} - {{ $letter->subject }}</title>
    <style>
        body { font-family: DejaVu Sans, sans-serif; font-size: 11px; color: #0f172a; margin: 28px 34px; line-height: 1.55; }
        .letterhead { border-bottom: 3px double #0f172a; padding-bottom: 10px; margin-bottom: 18px; text-align: center; }
        .letterhead h1 { margin: 0; font-size: 17px; text-transform: uppercase; letter-spacing: 0.4px; }
        .letterhead p { margin: 2px 0 0; font-size: 9.5px; color: #334155; }
        .meta { width: 100%; border-collapse: collapse; margin-bottom: 18px; }
        .meta td { padding: 2px 0; vertical-align: top; }
        .meta .label { width: 115px; color: #334155; }
        .meta .colon { width: 12px; }
        .content { min-height: 220px; text-align: justify; white-space: pre-line; margin-bottom: 24px; }
        .student-box { border: 1px solid #cbd5e1; background: #f8fafc; padding: 10px 14px; margin: 12px 0 18px; border-radius: 6px; }
        .footer-table { width: 100%; border-collapse: collapse; margin-top: 26px; }
        .footer-table td { vertical-align: top; }
        .verify-box { border: 1px solid #0f766e; background: #f0fdfa; padding: 10px; border-radius: 6px; width: 250px; }
        .verify-title { font-size: 8.5px; text-transform: uppercase; font-weight: bold; color: #0f766e; margin-bottom: 3px; }
        .verify-code { font-family: monospace; font-size: 12px; font-weight: bold; color: #0f172a; margin-bottom: 3px; }
        .verify-url { font-size: 7.5px; color: #334155; word-break: break-all; }
        .sig-box { text-align: left; width: 220px; margin-left: auto; }
        .sig-space { height: 58px; }
        .sig-name { font-weight: bold; text-decoration: underline; }
        .badge { display: inline-block; padding: 2px 6px; font-size: 8.5px; font-weight: bold; border-radius: 4px; background: #dcfce7; color: #166534; }
    </style>
</head>
<body>
    <div class="letterhead">
        <h1>{{ $school['name'] }}</h1>
        <p>NPSN: {{ $school['npsn'] }} &bull; {{ $school['address'] }}</p>
        <p>Telp: {{ $school['phone'] }} &bull; Email: {{ $school['email'] }}</p>
    </div>

    <table class="meta">
        <tr>
            <td class="label">Nomor Surat</td>
            <td class="colon">:</td>
            <td><strong>{{ $letter->reference_number }}</strong></td>
            <td style="text-align: right; color: #334155;">{{ $letter->letter_date->translatedFormat('d F Y') }}</td>
        </tr>
        <tr>
            <td class="label">Perihal</td>
            <td class="colon">:</td>
            <td colspan="2"><strong>{{ $letter->subject }}</strong></td>
        </tr>
        <tr>
            <td class="label">{{ $letter->direction === 'inbound' ? 'Pengirim' : 'Kepada Yth.' }}</td>
            <td class="colon">:</td>
            <td colspan="2">{{ $letter->counterparty_name }}</td>
        </tr>
    </table>

    @if ($letter->student)
        <div class="student-box">
            <strong>Data Siswa Terkait:</strong><br>
            Nama: {{ $letter->student->user->name ?? '-' }} &bull;
            NISN: {{ $letter->student->nisn ?? '-' }} &bull;
            Kelas: {{ $letter->student->classroom->name ?? '-' }}
        </div>
    @endif

    <div class="content">
        @if ($letter->body)
            {{ $letter->body }}
        @else
            Dengan hormat, bersama surat ini kami sampaikan dokumen resmi dari {{ $school['name'] }} terkait perihal "{{ $letter->subject }}" untuk dapat dipergunakan sebagaimana mestinya.

            Demikian surat ini dibuat dengan sebenar-benarnya untuk menjadi perhatian pihak terkait.
        @endif
    </div>

    <table class="footer-table">
        <tr>
            <td>
                <div class="verify-box">
                    <div class="verify-title">Verifikasi Keaslian Dokumen</div>
                    <div class="verify-code">{{ $letter->verification_token }}</div>
                    <div class="verify-url">Cek online: {{ $verifyUrl }}</div>
                    @if ($letter->approved_at)
                        <div style="margin-top: 5px;"><span class="badge">TERVERIFIKASI {{ $letter->approved_at->format('d/m/Y') }}</span></div>
                    @endif
                </div>
            </td>
            <td>
                <div class="sig-box">
                    <div>{{ $letter->signer_title ?: 'Kepala Sekolah' }},</div>
                    <div class="sig-space"></div>
                    <div class="sig-name">{{ $letter->signer_name ?: $school['principal_name'] }}</div>
                    <div style="font-size: 9px; color: #475569;">{{ $school['name'] }}</div>
                </div>
            </td>
        </tr>
    </table>
</body>
</html>
