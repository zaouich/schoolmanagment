<?php

namespace Database\Factories;

use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends \Illuminate\Database\Eloquent\Factories\Factory<\App\Models\LevelSubject>
 */
class LevelSubjectFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'level_id' => function () {
                return \App\Models\Level::factory()->create()->id;
            },
            'subject_id' => function () {
                return \App\Models\Subject::factory()->create()->id;
            },
            'coefficient' => $this->faker->randomFloat(2, 0, 10), // Generate a random float between 0 and 10 with 2 decimal places
        ];
    }
}
