<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('teacher_histories', function (Blueprint $table) {
            $table->id();
            $table->foreignId('teacher_id');
            $table->json('subjects_id');
            $table->json('classes_id');
            $table->foreignId('year_id');
            $table->timestamps();

            $table->foreign('teacher_id')->references('id')->on('teachers')->onDelete('cascade');
            $table->foreign('year_id')->references('id')->on('years');

            $table->unique(['teacher_id', 'year_id']);

        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('teacher_histories');
    }
};
