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
        Schema::create('students', function (Blueprint $table) {
            $table->id();



            $table->unsignedBigInteger('classe_id')->nullable();
            $table->unsignedBigInteger("user_id");
            $table->unsignedBigInteger("year_id")->nullable();

            $table->foreign('user_id')->references('id')->on('users');
            $table->foreign('classe_id')->references('id')->on('classes');
            $table->foreign('year_id')->references('id')->on('years');

            $table->timestamps();
            $table->softDeletes();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('students');
    }
};
