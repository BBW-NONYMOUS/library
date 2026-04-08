<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('materials', function (Blueprint $table) {
            $table->string('issn', 20)->nullable()->after('isbn');
            $table->string('material_type', 50)->nullable()->default('Book')->after('language');
            $table->string('ddc_class', 30)->nullable()->after('material_type');
            $table->string('series_title', 300)->nullable()->after('ddc_class');
            $table->string('series_number', 50)->nullable()->after('series_title');
            $table->string('physical_description', 300)->nullable()->after('series_number');
            $table->text('notes')->nullable()->after('description');
            $table->text('table_of_contents')->nullable()->after('notes');
        });

        Schema::table('holdings', function (Blueprint $table) {
            $table->string('volume', 30)->nullable()->after('copy_number');
            $table->string('source', 30)->nullable()->default('purchase')->after('price');
            $table->string('fund_source', 100)->nullable()->after('source');
            $table->boolean('barcode_printed')->default(false)->after('fund_source');
            $table->string('withdrawal_reason')->nullable()->after('remarks');
        });
    }

    public function down(): void
    {
        Schema::table('materials', function (Blueprint $table) {
            $table->dropColumn([
                'issn', 'material_type', 'ddc_class',
                'series_title', 'series_number', 'physical_description',
                'notes', 'table_of_contents',
            ]);
        });

        Schema::table('holdings', function (Blueprint $table) {
            $table->dropColumn([
                'volume', 'source', 'fund_source',
                'barcode_printed', 'withdrawal_reason',
            ]);
        });
    }
};
