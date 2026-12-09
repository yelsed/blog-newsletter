<?php

declare(strict_types=1);

use App\Services\LocalMediaStorage;
use Illuminate\Contracts\Filesystem\Filesystem;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;

function pngNamed(string $name): UploadedFile
{
    $onePixel = base64_decode('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=');

    $temporaryPath = (string) tempnam(sys_get_temp_dir(), 'upload');
    file_put_contents($temporaryPath, $onePixel);

    return new UploadedFile($temporaryPath, $name, null, null, true);
}

it('names a stored file after its content, not after the name the client sent', function (): void {
    $disk = Storage::fake('public');
    $storage = new LocalMediaStorage(disk: $disk);

    $path = $storage->put(pngNamed('page.html'), 'emails/1');

    expect($path)->toStartWith('emails/1/page-')
        ->toEndWith('.png');
    $disk->assertExists('media/'.$path);
});

it('throws when the disk does not write the file', function (): void {
    $disk = Mockery::mock(Filesystem::class);
    $disk->shouldReceive('putFileAs')->once()->andReturn(false);
    $storage = new LocalMediaStorage(disk: $disk);

    $storage->put(pngNamed('cat.png'), 'emails/1');
})->throws(RuntimeException::class);
