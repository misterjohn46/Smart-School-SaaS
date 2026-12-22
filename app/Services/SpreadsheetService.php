<?php

declare(strict_types=1);

namespace App\Services;

use DOMDocument;
use DOMElement;
use Illuminate\Http\UploadedFile;
use RuntimeException;
use Symfony\Component\HttpFoundation\StreamedResponse;
use ZipArchive;

class SpreadsheetService
{
    /**
     * @param  list<string>  $headers
     * @param  list<string>  $example
     */
    public function streamXlsxTemplate(string $filename, array $headers, array $example): StreamedResponse
    {
        return $this->streamXlsxRows($filename, $headers, [$example], 'Data Siswa');
    }

    /**
     * Stream berkas Excel (.xlsx) multi-baris berbasis ZipArchive tanpa dependensi tambahan.
     *
     * @param  list<string>  $headers
     * @param  iterable<int, list<string|int|float|null>>  $rows
     */
    public function streamXlsxRows(string $filename, array $headers, iterable $rows, string $sheetName = 'Sheet1'): StreamedResponse
    {
        return response()->streamDownload(function () use ($headers, $rows, $sheetName): void {
            $path = tempnam(sys_get_temp_dir(), 'school-xlsx-');
            if ($path === false) {
                throw new RuntimeException('Tidak dapat membuat berkas Excel.');
            }

            try {
                $safeSheetName = htmlspecialchars(substr(preg_replace('/[\\\\\\/\\?\\*\\[\\]:]/', '', $sheetName) ?: 'Sheet1', 0, 31), ENT_XML1 | ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
                $namespace = 'http://schemas.openxmlformats.org/spreadsheetml/2006/main';
                $relationships = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships';
                $packageRelationships = 'http://schemas.openxmlformats.org/package/2006/relationships';
                $colCount = max(1, count($headers));
                $sheet = '<worksheet xmlns="'.$namespace.'"><cols><col min="1" max="'.$colCount.'" width="24" customWidth="1" style="1"/></cols><sheetData>';

                $rowIndex = 1;
                $sheet .= '<row r="'.$rowIndex.'">';
                foreach ($headers as $value) {
                    $sheet .= '<c t="inlineStr" s="1"><is><t xml:space="preserve">'.htmlspecialchars($value, ENT_XML1 | ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8').'</t></is></c>';
                }
                $sheet .= '</row>';

                foreach ($rows as $row) {
                    $rowIndex++;
                    $sheet .= '<row r="'.$rowIndex.'">';
                    foreach ($row as $value) {
                        $strVal = $value === null ? '' : (string) $value;
                        $sheet .= '<c t="inlineStr" s="1"><is><t xml:space="preserve">'.htmlspecialchars($strVal, ENT_XML1 | ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8').'</t></is></c>';
                    }
                    $sheet .= '</row>';
                }
                $sheet .= '</sheetData></worksheet>';

                $parts = [
                    '[Content_Types].xml' => '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/></Types>',
                    '_rels/.rels' => '<Relationships xmlns="'.$packageRelationships.'"><Relationship Id="rId1" Type="'.$relationships.'/officeDocument" Target="xl/workbook.xml"/></Relationships>',
                    'xl/workbook.xml' => '<workbook xmlns="'.$namespace.'" xmlns:r="'.$relationships.'"><sheets><sheet name="'.$safeSheetName.'" sheetId="1" r:id="rId1"/></sheets></workbook>',
                    'xl/_rels/workbook.xml.rels' => '<Relationships xmlns="'.$packageRelationships.'"><Relationship Id="rId1" Type="'.$relationships.'/worksheet" Target="worksheets/sheet1.xml"/><Relationship Id="rId2" Type="'.$relationships.'/styles" Target="styles.xml"/></Relationships>',
                    'xl/worksheets/sheet1.xml' => $sheet,
                    'xl/styles.xml' => '<styleSheet xmlns="'.$namespace.'"><fonts count="1"><font><sz val="11"/><name val="Calibri"/></font></fonts><fills count="2"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill></fills><borders count="1"><border/></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="2"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/><xf numFmtId="49" fontId="0" fillId="0" borderId="0" xfId="0" applyNumberFormat="1"/></cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>',
                ];
                $zip = new ZipArchive;
                if ($zip->open($path, ZipArchive::OVERWRITE) !== true) {
                    throw new RuntimeException('Berkas Excel tidak dapat dibuka untuk penulisan.');
                }
                foreach ($parts as $part => $xml) {
                    $zip->addFromString($part, $xml);
                }
                if (! $zip->close()) {
                    throw new RuntimeException('Berkas Excel gagal disimpan.');
                }

                readfile($path);
            } finally {
                unlink($path);
            }
        }, $filename, [
            'Content-Type' => 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        ]);
    }

    /**
     * Baca berkas CSV atau XLSX menjadi daftar baris asosiatif bernormalisasi header.
     *
     * @return list<array<string, string>>
     */
    public function parseRows(UploadedFile $file, int $maxRows = 500): array
    {
        $ext = strtolower((string) ($file->getClientOriginalExtension() ?: $file->guessExtension()));
        $path = $file->getRealPath();

        if (! is_string($path) || $path === '' || ! is_file($path)) {
            throw new RuntimeException('Berkas upload tidak ditemukan di penyimpanan sementara.');
        }

        $rawRows = $ext === 'xlsx'
            ? $this->readXlsxRows($path, $maxRows + 2)
            : $this->readCsvRows($path, $maxRows + 2);

        if (count($rawRows) > $maxRows + 1) {
            throw new RuntimeException("Berkas melebihi batas {$maxRows} baris data. Bagi berkas dan unggah kembali.");
        }

        if (count($rawRows) < 2) {
            return [];
        }

        $headerRaw = array_shift($rawRows);
        $headers = array_map(fn (string $h): string => $this->normalizeHeader($h), $headerRaw);

        $rows = [];
        foreach ($rawRows as $row) {
            if ($this->isEmptyRow($row)) {
                continue;
            }

            $assoc = [];
            foreach ($headers as $idx => $key) {
                if ($key === '') {
                    continue;
                }
                $assoc[$key] = trim((string) ($row[$idx] ?? ''));
            }

            if ($assoc !== []) {
                $rows[] = $assoc;
            }
        }

        return $rows;
    }

    /**
     * Stream unduhan CSV ber-UTF-8 BOM agar terbuka rapi di Microsoft Excel.
     *
     * @param  list<string>  $headers
     * @param  iterable<int, list<string|int|float|null>>  $rows
     */
    public function streamCsv(string $filename, array $headers, iterable $rows): StreamedResponse
    {
        return new StreamedResponse(function () use ($headers, $rows): void {
            $output = fopen('php://output', 'w');
            if ($output === false) {
                return;
            }

            // BOM UTF-8 agar karakter non-ASCII dan kolom Excel terbaca benar.
            fwrite($output, "\xEF\xBB\xBF");
            fputcsv($output, $headers);

            foreach ($rows as $row) {
                fputcsv($output, array_map(
                    static fn (string|int|float|null $val): string => $val === null ? '' : (string) $val,
                    $row
                ));
            }

            fclose($output);
        }, 200, [
            'Content-Type' => 'text/csv; charset=UTF-8',
            'Content-Disposition' => 'attachment; filename="'.$filename.'"',
            'Pragma' => 'no-cache',
            'Cache-Control' => 'must-revalidate, post-check=0, pre-check=0',
            'Expires' => '0',
        ]);
    }

    /**
     * @return list<list<string>>
     */
    protected function readCsvRows(string $path, int $maxLines): array
    {
        $handle = fopen($path, 'rb');
        if ($handle === false) {
            throw new RuntimeException('Berkas CSV tidak dapat dibuka.');
        }

        $firstLine = fgets($handle);
        if ($firstLine === false) {
            fclose($handle);

            return [];
        }

        // Hapus BOM UTF-8 bila ada.
        $firstLineClean = preg_replace('/^\xEF\xBB\xBF/', '', $firstLine) ?? $firstLine;
        $delimiter = substr_count($firstLineClean, ';') > substr_count($firstLineClean, ',') ? ';' : ',';

        rewind($handle);
        $rows = [];
        $lineIndex = 0;

        while (($data = fgetcsv($handle, 0, $delimiter)) !== false) {
            $lineIndex++;
            if ($lineIndex === 1 && isset($data[0])) {
                $data[0] = preg_replace('/^\xEF\xBB\xBF/', '', (string) $data[0]) ?? (string) $data[0];
            }

            $rows[] = array_map(static fn ($cell): string => trim((string) $cell), $data);

            if ($lineIndex >= $maxLines) {
                break;
            }
        }

        fclose($handle);

        return $rows;
    }

    /**
     * Parser ringan XLSX native berbasis ZipArchive + DOMDocument tanpa dependensi tambahan.
     *
     * @return list<list<string>>
     */
    protected function readXlsxRows(string $path, int $maxRows): array
    {
        $zip = new ZipArchive;
        if ($zip->open($path) !== true) {
            throw new RuntimeException('Berkas Excel (.xlsx) tidak dapat dibuka atau korup.');
        }

        foreach (['xl/sharedStrings.xml', 'xl/worksheets/sheet1.xml'] as $entry) {
            $metadata = $zip->statName($entry);
            if ($metadata !== false && $metadata['size'] > 8 * 1024 * 1024) {
                $zip->close();

                throw new RuntimeException('Isi lembar Excel terlalu besar. Bagi berkas atau gunakan CSV.');
            }
        }

        $sharedStrings = [];
        $sharedXml = $zip->getFromName('xl/sharedStrings.xml');
        if (is_string($sharedXml) && $sharedXml !== '') {
            $sDoc = new DOMDocument;
            if (@$sDoc->loadXML($sharedXml)) {
                foreach ($sDoc->getElementsByTagName('si') as $si) {
                    $sharedStrings[] = trim((string) $si->textContent);
                }
            }
        }

        $sheetXml = $zip->getFromName('xl/worksheets/sheet1.xml');
        $zip->close();

        if (! is_string($sheetXml) || $sheetXml === '') {
            throw new RuntimeException('Sheet utama (sheet1.xml) tidak ditemukan pada berkas XLSX.');
        }

        $doc = new DOMDocument;
        if (! @$doc->loadXML($sheetXml)) {
            throw new RuntimeException('Struktur XML sheet1.xml tidak valid.');
        }

        $rows = [];
        foreach ($doc->getElementsByTagName('row') as $rowNode) {
            $cells = [];
            $maxColIndex = -1;

            foreach ($rowNode->childNodes as $cellNode) {
                if (! $cellNode instanceof DOMElement || $cellNode->localName !== 'c') {
                    continue;
                }

                $ref = (string) $cellNode->getAttribute('r');
                $colIndex = $this->columnIndexFromReference($ref, $maxColIndex + 1);
                if ($colIndex >= 256) {
                    throw new RuntimeException('Lembar Excel memiliki kolom di luar batas. Gunakan template impor.');
                }
                $maxColIndex = max($maxColIndex, $colIndex);

                $type = (string) $cellNode->getAttribute('t');
                $value = '';

                if ($type === 'inlineStr') {
                    $value = trim((string) $cellNode->textContent);
                } else {
                    $vNodes = $cellNode->getElementsByTagName('v');
                    $rawValue = $vNodes->length > 0 ? trim((string) $vNodes->item(0)?->textContent) : '';
                    if ($type === 's' && $rawValue !== '' && isset($sharedStrings[(int) $rawValue])) {
                        $value = $sharedStrings[(int) $rawValue];
                    } else {
                        $value = $rawValue;
                    }
                }

                $cells[$colIndex] = $value;
            }

            if ($maxColIndex >= 0) {
                $denseRow = [];
                for ($i = 0; $i <= $maxColIndex; $i++) {
                    $denseRow[] = $cells[$i] ?? '';
                }
                $rows[] = $denseRow;
            }

            if (count($rows) >= $maxRows) {
                break;
            }
        }

        return $rows;
    }

    protected function columnIndexFromReference(string $ref, int $fallback): int
    {
        if (! preg_match('/^([A-Z]+)\d+$/i', $ref, $matches)) {
            return $fallback;
        }

        $letters = strtoupper($matches[1]);
        if (strlen($letters) > 3) {
            throw new RuntimeException('Referensi kolom Excel tidak valid.');
        }

        $index = 0;
        $length = strlen($letters);

        for ($i = 0; $i < $length; $i++) {
            $index = ($index * 26) + (ord($letters[$i]) - ord('A') + 1);
        }

        return $index - 1;
    }

    protected function normalizeHeader(string $header): string
    {
        $clean = strtolower(trim($header));
        $clean = preg_replace('/[^a-z0-9]+/', '_', $clean) ?? $clean;

        return trim($clean, '_');
    }

    /**
     * @param  list<string>  $row
     */
    protected function isEmptyRow(array $row): bool
    {
        foreach ($row as $cell) {
            if (trim($cell) !== '') {
                return false;
            }
        }

        return true;
    }
}
