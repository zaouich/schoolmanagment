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
        Schema::create('marks', function (Blueprint $table) {
            $table->id();
            /* students_id , year_id , level_subject_id , s1_marks , s2_marks */
            $table->unsignedBigInteger('student_id');
            $table->unsignedBigInteger('year_id');
            $table->unsignedBigInteger('level_subject_id');

            $table->string('s1_marks');
            $table->string('s2_marks');

            $table->foreign('student_id')->references('id')->on('students');
            $table->foreign('year_id')->references('id')->on('years');
            $table->foreign('level_subject_id')->references('id')->on('level_subjects');

            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('marks');
    }
};
