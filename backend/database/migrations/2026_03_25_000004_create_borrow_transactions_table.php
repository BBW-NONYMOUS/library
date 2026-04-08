<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('borrow_transactions', function (Blueprint $table) {
            $table->id();
            $table->foreignId('holding_id')->constrained()->cascadeOnDelete();
            $table->string('borrower_name');
            $table->string('borrower_email');
            $table->string('borrower_type', 50);
            $table->string('borrower_id_number')->nullable()->index();
            $table->foreignId('borrowed_by_staff_id')->nullable()->constrained('users')->nullOnDelete();
            $table->date('borrow_date');
            $table->date('due_date');
            $table->date('return_date')->nullable();
            $table->unsignedInteger('loan_duration_days');
            $table->string('status', 50)->default('active')->index();
            $table->text('remarks')->nullable();
            $table->timestamps();

            $table->index(['holding_id', 'status']);
            $table->index(['due_date', 'status']);
        });

        DB::table('holdings')
            ->where('status', 'checked_out')
            ->update(['status' => 'borrowed']);

        DB::table('holdings')
            ->where('status', 'processing')
            ->update(['status' => 'under_processing']);
    }

    public function down(): void
    {
        Schema::dropIfExists('borrow_transactions');

        DB::table('holdings')
            ->where('status', 'borrowed')
            ->update(['status' => 'checked_out']);

        DB::table('holdings')
            ->where('status', 'under_processing')
            ->update(['status' => 'processing']);
    }
};
