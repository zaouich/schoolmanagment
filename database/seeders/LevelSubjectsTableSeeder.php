<?php

namespace Database\Seeders;

use App\Models\LevelSubject;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class LevelSubjectsTableSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        LevelSubject::factory()->count(10)->create();
    }
}
