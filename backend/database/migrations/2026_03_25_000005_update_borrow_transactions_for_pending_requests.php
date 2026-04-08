<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('borrow_transactions', function (Blueprint $table) {
            $table->string('borrower_email')->nullable()->change();
            $table->date('borrow_date')->nullable()->change();
            $table->date('due_date')->nullable()->change();
        });
    }

    public function down(): void
    {
        Schema::table('borrow_transactions', function (Blueprint $table) {
            $table->string('borrower_email')->nullable(false)->change();
            $table->date('borrow_date')->nullable(false)->change();
            $table->date('due_date')->nullable(false)->change();
        });
    }
};
