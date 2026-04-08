<?php

namespace App\Http\Controllers\Api;

use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Http;

class IsbnLookupController extends BaseApiController
{
    public function show(string $isbn): JsonResponse
    {
        $cleanIsbn = preg_replace('/[^0-9X]/', '', strtoupper($isbn));

        $response = Http::timeout(8)
            ->get("https://openlibrary.org/api/books", [
                'bibkeys' => "ISBN:{$cleanIsbn}",
                'format'  => 'json',
                'jscmd'   => 'data',
            ]);

        if (! $response->ok()) {
            return $this->error('ISBN lookup service unavailable.', 503);
        }

        $body = $response->json();
        $key  = "ISBN:{$cleanIsbn}";

        if (empty($body[$key])) {
            return $this->error('No record found for this ISBN.', 404);
        }

        $book = $body[$key];

        $authors = collect($book['authors'] ?? [])
            ->map(fn ($a) => $a['name'] ?? null)
            ->filter()
            ->values()
            ->toArray();

        $subjects = collect($book['subjects'] ?? [])
            ->map(fn ($s) => $s['name'] ?? null)
            ->filter()
            ->take(6)
            ->values()
            ->toArray();

        $publisher = collect($book['publishers'] ?? [])->first()['name'] ?? null;
        $place     = collect($book['publish_places'] ?? [])->first()['name'] ?? null;

        return $this->success([
            'title'            => $book['title'] ?? null,
            'subtitle'         => $book['subtitle'] ?? null,
            'isbn'             => $cleanIsbn,
            'publication_year' => isset($book['publish_date'])
                ? (int) preg_replace('/\D/', '', $book['publish_date'])
                : null,
            'publisher'        => $publisher,
            'place'            => $place,
            'physical_description' => isset($book['number_of_pages'])
                ? "{$book['number_of_pages']} p."
                : null,
            'description'      => $book['notes'] ?? null,
            'cover_image'      => $book['cover']['large']
                ?? $book['cover']['medium']
                ?? $book['cover']['small']
                ?? null,
            'authors'          => $authors,
            'subjects'         => $subjects,
        ]);
    }
}
