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
        Schema::create('absences', function (Blueprint $table) {
            $table->id();
            $table->timestamps();

            $table->unsignedBigInteger('classe_id');
            $table->unsignedBigInteger('student_id');
            $table->unsignedBigInteger('subject_id');
            $table->unsignedBigInteger('year_id');
            $table->unsignedBigInteger('Teacher_id');
            $table->unsignedBigInteger('created_by');

            $table->date('date');
            $table->time('from');
            $table->time('to');
            $table->integer("semester");

            $table->string("type");
            $table->boolean("is_justified")->default(false);
            $table->text('comment');

            $table->foreign('classe_id')->references('id')->on('classes');
            $table->foreign('student_id')->references('id')->on('students');
            $table->foreign('subject_id')->references('id')->on('subjects');
            $table->foreign('year_id')->references('id')->on('years');
            $table->foreign('teacher_id')->references('id')->on('teachers');
            $table->foreign('created_by')->references('id')->on('users');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('absences');
    }
};
