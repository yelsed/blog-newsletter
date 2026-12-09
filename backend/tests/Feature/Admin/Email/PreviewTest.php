<?php

declare(strict_types=1);

use App\Contracts\MediaStorage;

beforeEach(function (): void {
    $this->admin = adminUser();
});

it('renders HTML containing fragments for each block type', function (): void {
    $this->mock(MediaStorage::class, function ($mock): void {
        $mock->shouldReceive('url')
            ->andReturnUsing(fn (string $path): string => 'https://cdn.example.test/'.$path);
    });

    $response = $this->actingAs($this->admin)
        ->postJson('/api/admin/emails/preview', [
            'subject' => 'Sample',
            'blocks' => [
                ['type' => 'text', 'body' => 'Hello from the text block', 'align' => 'center'],
                ['type' => 'link', 'label' => 'DocsLink', 'href' => 'https://example.com/docs'],
                ['type' => 'list', 'items' => ['apples', 'pears'], 'ordered' => false],
                ['type' => 'image', 'path' => 'emails/1/cat.png', 'alt' => 'A cat'],
                ['type' => 'gif', 'path' => 'emails/1/wave.gif', 'alt' => 'Wave'],
                ['type' => 'button', 'label' => 'OpenIt', 'href' => 'https://example.com/open'],
            ],
        ])
        ->assertOk();

    $html = $response->json('html');

    expect($html)->toContain('Hello from the text block')
        ->toContain('DocsLink')
        ->toContain('https://example.com/docs')
        ->toContain('<ul')
        ->toContain('apples')
        ->toContain('pears')
        ->toContain('https://cdn.example.test/emails/1/cat.png')
        ->toContain('alt="A cat"')
        ->toContain('https://cdn.example.test/emails/1/wave.gif')
        ->toContain('OpenIt')
        ->toContain('https://example.com/open');
});

it('renders an ordered list when ordered is true', function (): void {
    $response = $this->actingAs($this->admin)
        ->postJson('/api/admin/emails/preview', [
            'subject' => 'Ordered',
            'blocks' => [
                ['type' => 'list', 'items' => ['first', 'second'], 'ordered' => true],
            ],
        ])
        ->assertOk();

    expect($response->json('html'))->toContain('<ol');
});

it('rejects preview requests without auth', function (): void {
    $this->postJson('/api/admin/emails/preview', [
        'subject' => 'x',
        'blocks' => [['type' => 'text', 'body' => 'x']],
    ])->assertUnauthorized();
});

it('renders blocks that are only half filled in', function (): void {
    $this->mock(MediaStorage::class, function ($mock): void {
        $mock->shouldReceive('url')->andReturn('https://cdn.example.test/');
    });

    $this->actingAs($this->admin)
        ->postJson('/api/admin/emails/preview', [
            'subject' => '',
            'blocks' => [
                ['type' => 'text', 'body' => ''],
                ['type' => 'link', 'label' => 'Docs'],
                ['type' => 'list', 'items' => ['']],
                ['type' => 'image', 'path' => '', 'alt' => ''],
                ['type' => 'gif'],
                ['type' => 'button', 'label' => '', 'href' => ''],
            ],
        ])
        ->assertOk()
        ->assertJsonStructure(['html']);
});

it('leaves out a link that is not a web or mail address', function (): void {
    $response = $this->actingAs($this->admin)
        ->postJson('/api/admin/emails/preview', [
            'subject' => 'Links',
            'blocks' => [
                ['type' => 'link', 'label' => 'Bad', 'href' => 'javascript:alert(1)'],
                ['type' => 'button', 'label' => 'Mail', 'href' => 'mailto:hello@example.com'],
            ],
        ])
        ->assertOk();

    expect($response->json('html'))->not->toContain('javascript:')
        ->toContain('mailto:hello@example.com');
});
