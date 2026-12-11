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
            ? $this->readXlsxRows($path, $maxRows + 1)
            : $this->readCsvRows($path, $maxRows + 1);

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
