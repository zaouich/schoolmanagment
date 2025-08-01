<?php

namespace Database\Factories;

use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends \Illuminate\Database\Eloquent\Factories\Factory<\App\Models\TeacherClass>
 */
class TeacherClasseFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'teacher_id' => function () {
                return \App\Models\Teacher::factory()->create()->id;
            },
            'classe_id' => function () {
                return \App\Models\Classe::factory()->create()->id;
            },
        ];
    }
}
