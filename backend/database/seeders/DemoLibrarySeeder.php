<?php

namespace Database\Seeders;

use App\Models\ActivityLog;
use App\Models\Author;
use App\Models\BorrowTransaction;
use App\Models\Category;
use App\Models\Holding;
use App\Models\Material;
use App\Models\Publisher;
use App\Models\Subject;
use App\Models\User;
use Illuminate\Database\Seeder;

class DemoLibrarySeeder extends Seeder
{
    public function run(): void
    {
        $admin = User::firstWhere('email', 'admin@library.local');
        $librarian = User::firstWhere('email', 'librarian@library.local') ?? $admin;
        $staff = User::firstWhere('email', 'staff@library.local') ?? $admin;

        $categories = collect([
            ['name' => 'General Reference', 'description' => 'Foundational reference materials and encyclopedic works.'],
            ['name' => 'Computer Science', 'description' => 'Programming, systems, data, and software engineering titles.'],
            ['name' => 'Education', 'description' => 'Teaching methods, curriculum, and learning resources.'],
            ['name' => 'Literature', 'description' => 'Poetry, fiction, essays, and literary criticism.'],
        ])->map(fn (array $payload) => Category::firstOrCreate(['name' => $payload['name']], $payload));

        $subjects = collect([
            'Library Science',
            'Software Engineering',
            'Information Retrieval',
            'Research Methods',
            'Cataloging',
            'Academic Writing',
        ])->map(fn (string $name) => Subject::firstOrCreate(['name' => $name]));

        $publishers = collect([
            ['name' => 'Open Shelf Press', 'address' => 'Manila, Philippines'],
            ['name' => 'Scholars House', 'address' => 'Singapore'],
            ['name' => 'Northbridge Academic', 'address' => 'Quezon City, Philippines'],
        ])->map(fn (array $payload) => Publisher::firstOrCreate(['name' => $payload['name']], $payload));

        $authors = collect([
            ['first_name' => 'Maria', 'middle_name' => 'S.', 'last_name' => 'Delos Reyes', 'suffix' => null],
            ['first_name' => 'James', 'middle_name' => null, 'last_name' => 'Tan', 'suffix' => null],
            ['first_name' => 'Anika', 'middle_name' => 'P.', 'last_name' => 'Santos', 'suffix' => 'PhD'],
            ['first_name' => 'Liam', 'middle_name' => null, 'last_name' => 'Cruz', 'suffix' => null],
        ])->map(fn (array $payload) => Author::firstOrCreate($payload));

        $materials = [
            [
                'title' => 'Practical Cataloging for Academic Libraries',
                'subtitle' => 'Metadata Workflows for Modern Collections',
                'edition' => '3rd Edition',
                'isbn' => '978-1-55555-100-1',
                'publication_year' => 2024,
                'category_id' => $categories->firstWhere('name', 'General Reference')->id,
                'publisher_id' => $publishers->firstWhere('name', 'Open Shelf Press')->id,
                'language' => 'English',
                'description' => 'A working guide for librarians managing bibliographic records and holdings.',
                'cover_image' => 'https://images.unsplash.com/photo-1521587760476-6c12a4b040da?auto=format&fit=crop&w=900&q=80',
                'author_ids' => [$authors[0]->id, $authors[2]->id],
                'subject_ids' => [$subjects->firstWhere('name', 'Library Science')->id, $subjects->firstWhere('name', 'Cataloging')->id],
            ],
            [
                'title' => 'Building Search Systems with React and Laravel',
                'subtitle' => 'Patterns for Academic Discovery Interfaces',
                'edition' => '1st Edition',
                'isbn' => '978-1-55555-100-2',
                'publication_year' => 2025,
                'category_id' => $categories->firstWhere('name', 'Computer Science')->id,
                'publisher_id' => $publishers->firstWhere('name', 'Scholars House')->id,
                'language' => 'English',
                'description' => 'A practical look at building search-first academic web applications.',
                'cover_image' => 'https://images.unsplash.com/photo-1481627834876-b7833e8f5570?auto=format&fit=crop&w=900&q=80',
                'author_ids' => [$authors[1]->id, $authors[3]->id],
                'subject_ids' => [$subjects->firstWhere('name', 'Software Engineering')->id, $subjects->firstWhere('name', 'Information Retrieval')->id],
            ],
            [
                'title' => 'Research Writing for Student Scholars',
                'subtitle' => 'An Academic Communication Guide',
                'edition' => '2nd Edition',
                'isbn' => '978-1-55555-100-3',
                'publication_year' => 2023,
                'category_id' => $categories->firstWhere('name', 'Education')->id,
                'publisher_id' => $publishers->firstWhere('name', 'Northbridge Academic')->id,
                'language' => 'English',
                'description' => 'A structured guide for students producing research papers and capstone studies.',
                'cover_image' => 'https://images.unsplash.com/photo-1512820790803-83ca734da794?auto=format&fit=crop&w=900&q=80',
                'author_ids' => [$authors[2]->id],
                'subject_ids' => [$subjects->firstWhere('name', 'Research Methods')->id, $subjects->firstWhere('name', 'Academic Writing')->id],
            ],
        ];

        foreach ($materials as $index => $payload) {
            $authorIds = $payload['author_ids'];
            $subjectIds = $payload['subject_ids'];
            unset($payload['author_ids'], $payload['subject_ids']);

            $material = Material::firstOrCreate(
                ['isbn' => $payload['isbn']],
                array_merge($payload, [
                    'created_by' => $admin?->id,
                    'updated_by' => $admin?->id,
                ])
            );

            $material->authors()->sync($authorIds);
            $material->subjects()->sync($subjectIds);

            foreach (range(1, 2) as $copyNumber) {
                Holding::firstOrCreate(
                    ['accession_number' => sprintf('ACC-%04d-%02d', $index + 1, $copyNumber)],
                    [
                        'material_id' => $material->id,
                        'barcode' => sprintf('BC-%04d-%02d', $index + 1, $copyNumber),
                        'call_number' => sprintf('LIB %03d.%02d', $index + 10, $copyNumber),
                        'copy_number' => $copyNumber,
                        'shelf_location' => 'Stacks '.chr(64 + $index + 1),
                        'acquisition_date' => now()->subDays(($index + 1) * 14),
                        'price' => 1250 + ($index * 250),
                        'status' => $copyNumber === 2 && $index === 1 ? Holding::STATUS_DAMAGED : Holding::STATUS_AVAILABLE,
                        'remarks' => $copyNumber === 2 && $index === 1 ? 'Cover repair required.' : null,
                    ]
                );
            }
        }

        $activeHolding = Holding::firstWhere('accession_number', 'ACC-0001-01');
        $pendingHolding = Holding::firstWhere('accession_number', 'ACC-0001-02');
        $overdueHolding = Holding::firstWhere('accession_number', 'ACC-0002-01');
        $returnedHolding = Holding::firstWhere('accession_number', 'ACC-0003-01');

        if ($activeHolding) {
            BorrowTransaction::updateOrCreate(
                [
                    'holding_id' => $activeHolding->id,
                    'borrower_id_number' => 'STU-2026-001',
                    'borrow_date' => now()->subDays(2)->toDateString(),
                ],
                [
                    'borrower_name' => 'Marin Villanueva',
                    'borrower_email' => 'marin.student@library.local',
                    'borrower_type' => BorrowTransaction::BORROWER_TYPE_STUDENT,
                    'borrowed_by_staff_id' => $staff?->id,
                    'due_date' => now()->addDays(5)->toDateString(),
                    'return_date' => null,
                    'loan_duration_days' => 7,
                    'status' => BorrowTransaction::STATUS_ACTIVE,
                    'remarks' => 'Issued from circulation desk.',
                ]
            );

            $activeHolding->update(['status' => Holding::STATUS_BORROWED]);
        }

        if ($overdueHolding) {
            BorrowTransaction::updateOrCreate(
                [
                    'holding_id' => $overdueHolding->id,
                    'borrower_id_number' => 'GST-2026-004',
                    'borrow_date' => now()->subDays(10)->toDateString(),
                ],
                [
                    'borrower_name' => 'Leah Navarro',
                    'borrower_email' => 'leah.guest@library.local',
                    'borrower_type' => BorrowTransaction::BORROWER_TYPE_GUEST,
                    'borrowed_by_staff_id' => $librarian?->id,
                    'due_date' => now()->subDays(3)->toDateString(),
                    'return_date' => null,
                    'loan_duration_days' => 7,
                    'status' => BorrowTransaction::STATUS_OVERDUE,
                    'remarks' => 'Follow up with borrower for overdue copy.',
                ]
            );

            $overdueHolding->update(['status' => Holding::STATUS_BORROWED]);
        }

        if ($pendingHolding) {
            BorrowTransaction::updateOrCreate(
                [
                    'holding_id' => $pendingHolding->id,
                    'borrower_id_number' => 'STU-2026-009',
                    'status' => BorrowTransaction::STATUS_PENDING,
                ],
                [
                    'borrower_name' => 'Arielle Mendoza',
                    'borrower_email' => null,
                    'borrower_type' => BorrowTransaction::BORROWER_TYPE_STUDENT,
                    'borrowed_by_staff_id' => null,
                    'borrow_date' => null,
                    'due_date' => null,
                    'return_date' => null,
                    'loan_duration_days' => 14,
                    'remarks' => 'Requested from public catalog search.',
                ]
            );

            $pendingHolding->update(['status' => Holding::STATUS_AVAILABLE]);
        }

        if ($returnedHolding) {
            BorrowTransaction::updateOrCreate(
                [
                    'holding_id' => $returnedHolding->id,
                    'borrower_id_number' => 'FAC-2026-015',
                    'borrow_date' => now()->subDays(21)->toDateString(),
                ],
                [
                    'borrower_name' => 'Prof. Carla Ramos',
                    'borrower_email' => 'carla.ramos@library.local',
                    'borrower_type' => BorrowTransaction::BORROWER_TYPE_FACULTY,
                    'borrowed_by_staff_id' => $staff?->id,
                    'due_date' => now()->subDays(14)->toDateString(),
                    'return_date' => now()->subDays(12)->toDateString(),
                    'loan_duration_days' => 7,
                    'status' => BorrowTransaction::STATUS_RETURNED,
                    'remarks' => 'Returned in good condition.',
                ]
            );

            if ($returnedHolding->status === Holding::STATUS_BORROWED) {
                $returnedHolding->update(['status' => Holding::STATUS_AVAILABLE]);
            }
        }

        if ($admin) {
            ActivityLog::firstOrCreate(
                [
                    'module' => 'materials',
                    'action' => 'seed',
                    'description' => 'Seeded baseline bibliographic records and holdings.',
                ],
                [
                    'user_id' => $admin->id,
                    'ip_address' => '127.0.0.1',
                ]
            );
        }

        if ($staff) {
            ActivityLog::firstOrCreate(
                [
                    'module' => 'borrow_transactions',
                    'action' => 'seed',
                    'description' => 'Seeded baseline borrowing transactions and circulation states.',
                ],
                [
                    'user_id' => $staff->id,
                    'ip_address' => '127.0.0.1',
                ]
            );
        }
    }
}
