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
        Schema::create('user_postes', function (Blueprint $table) {
            $table->id();
            $table->string('title');
            $table->text('content')->nullable();
            $table->json('attached_file')->nullable();
            $table->unsignedBigInteger('user_id');
            $table->unsignedBigInteger('year_id');
            $table->string('type');
            $table->string('category');
            $table->json('permission'); 

            $table->foreign('user_id')->references('id')->on('users');
            $table->foreign('year_id')->references('id')->on('years');

            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('user_postes');
    }
};
