<?php

declare(strict_types=1);

namespace App\Services;

use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;
use RuntimeException;

final class WebpImage
{
    public static function storeUpload(UploadedFile $file, string $directory, string $disk, string $field, bool $allowPdf = false): string
    {
        if ($allowPdf && $file->getMimeType() === 'application/pdf') {
            app(TenantSubscriptionService::class)->assertCanStoreBytes((int) ($file->getSize() ?: 0), $field);
            $path = $file->store($directory, $disk);
            if ($path === false) {
                throw new RuntimeException('Dokumen gagal disimpan.');
            }

            return $path;
        }

        $binary = $file->get();
        if ($binary === false) {
            throw ValidationException::withMessages([$field => 'Berkas gambar tidak dapat dibaca.']);
        }

        return self::store($binary, $directory, $disk, $field);
    }

    public static function store(string $binary, string $directory, string $disk, string $field): string
    {
        $image = self::encode($binary, $field);
        app(TenantSubscriptionService::class)->assertCanStoreBytes(strlen($image), $field);
        $path = $directory.'/'.Str::uuid().'.webp';
        if (! Storage::disk($disk)->put($path, $image)) {
            throw new RuntimeException('Gambar gagal disimpan.');
        }

        return $path;
    }

    public static function dataUrl(?string $value, string $field): ?string
    {
        if ($value === null || $value === '') {
            return null;
        }

        return 'data:image/webp;base64,'.base64_encode(self::encode(self::decodeDataUrl($value, $field), $field));
    }

    public static function decodeDataUrl(string $value, string $field): string
    {
        if (strlen($value) > 6 * 1024 * 1024
            || ! preg_match('~^data:image/(?:png|jpe?g|webp|gif);base64,(.+)$~D', $value, $matches)
            || ($binary = base64_decode($matches[1], true)) === false) {
            throw ValidationException::withMessages([$field => 'Data gambar tidak valid atau melebihi batas ukuran.']);
        }

        return $binary;
    }

    private static function encode(string $binary, string $field): string
    {
        $size = @getimagesizefromstring($binary);
        if ($size === false || $size[0] * $size[1] > 24_000_000) {
            throw ValidationException::withMessages([$field => 'Gambar tidak valid atau melebihi 24 megapiksel.']);
        }

        if ($size[2] === IMAGETYPE_WEBP) {
            return $binary;
        }

        if (! function_exists('imagewebp') || ! (imagetypes() & IMG_WEBP)) {
            throw new RuntimeException('PHP GD dengan dukungan WebP diperlukan untuk menyimpan gambar.');
        }

        $image = @imagecreatefromstring($binary);
        if ($image === false) {
            throw ValidationException::withMessages([$field => 'Format gambar tidak dapat dikonversi ke WebP.']);
        }

        imagepalettetotruecolor($image);
        imagealphablending($image, false);
        imagesavealpha($image, true);

        ob_start();
        try {
            $written = imagewebp($image, null, 90);
            $webp = ob_get_contents();
        } finally {
            ob_end_clean();
        }
        if (! $written || ! is_string($webp) || $webp === '') {
            throw new RuntimeException('Konversi gambar ke WebP gagal.');
        }

        return $webp;
    }
}
