<?php

declare(strict_types=1);

namespace App\Services;

use App\Contracts\MediaStorage;
use Illuminate\Contracts\Filesystem\Filesystem;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Str;
use RuntimeException;

class LocalMediaStorage implements MediaStorage
{
    private const PREFIX = 'media';

    public function __construct(private readonly Filesystem $disk) {}

    public function put(UploadedFile $file, string $directory): string
    {
        $filename = $this->generateFilename($file);
        $directory = trim($directory, '/');
        $relativePath = $directory.'/'.$filename;

        $stored = $this->disk->putFileAs(
            self::PREFIX.'/'.$directory,
            $file,
            $filename,
        );

        if ($stored === false) {
            throw new RuntimeException('Local media write failed for '.$relativePath);
        }

        return $relativePath;
    }

    public function url(string $path): string
    {
        return $this->disk->url(self::PREFIX.'/'.ltrim($path, '/'));
    }

    private function generateFilename(UploadedFile $file): string
    {
        $original = (string) $file->getClientOriginalName();
        // The extension comes from the content, never from the name the client sent, so a file cannot be served as HTML or SVG.
        $extension = (string) $file->extension();
        $base = pathinfo($original, PATHINFO_FILENAME);
        $slug = Str::slug($base) ?: 'file';

        return $slug.'-'.Str::ulid()->toBase32().($extension !== '' ? '.'.$extension : '');
    }
}
