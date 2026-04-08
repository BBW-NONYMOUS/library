<?php

namespace App\Services;

use Illuminate\Support\Facades\Storage;

class SettingsService
{
    private string $path = 'settings/library.json';

    public function all(): array
    {
        if (! Storage::disk('local')->exists($this->path)) {
            return $this->defaults();
        }

        $contents = Storage::disk('local')->get($this->path);
        $stored = json_decode($contents, true);

        return array_merge($this->defaults(), is_array($stored) ? $stored : []);
    }

    public function update(array $payload): array
    {
        $settings = array_merge($this->all(), $payload);

        Storage::disk('local')->put($this->path, json_encode($settings, JSON_PRETTY_PRINT | JSON_UNESCAPED_SLASHES));

        return $settings;
    }

    public function defaults(): array
    {
        return [
            'library_name' => 'Campus Learning Commons',
            'library_code' => 'CLC',
            'contact_email' => 'library@example.com',
            'contact_phone' => '+63 900 000 0000',
            'default_language' => 'English',
            'max_search_results' => 24,
            'allow_guest_view' => true,
            'catalog_notice' => 'Search the catalog by title, author, subject, ISBN, or call number.',
        ];
    }
}
