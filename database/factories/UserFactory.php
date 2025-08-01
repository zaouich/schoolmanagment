<?php

namespace Database\Factories;

use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;

/**
 * @extends \Illuminate\Database\Eloquent\Factories\Factory<\App\Models\User>
 */
class UserFactory extends Factory
{
    /**
     * The current password being used by the factory.
     */
    protected static ?string $password;

    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'role' => 'user',
            'username' => $this->faker->unique()->userName,
            'password' => Hash::make('password'),
            'lastName' => $this->faker->lastName,
            'firstName' => $this->faker->firstName,
            'lastName_ar' => $this->faker->optional()->lastName, // nullable
            'firstName_ar' => $this->faker->optional()->firstName, // nullable
            'gender' => $this->faker->randomElement(['male', 'female']),
            'birth_date' => $this->faker->date(),
            'email' => $this->faker->unique()->safeEmail,
            'lang' => $this->faker->randomElement(['en', 'ar']),
            'user_profile' => $this->faker->imageUrl(), // You might want to customize this
            'address' => $this->faker->address, // nullable
            'phone' => $this->faker->phoneNumber, // nullable
            'change_password' => false,
            'password_changed_at' => null,
            'remember_token' => Str::random(10),
            'created_at' => $this->faker->dateTimeBetween('-1 years', 'now'),
            'updated_at' => $this->faker->dateTimeBetween('-1 years', 'now'),
        ];
    }

    /**
     * Indicate that the model's email address should be unverified.
     */
    public function unverified(): static
    {
        return $this->state(fn (array $attributes) => [
            'email_verified_at' => null,
        ]);
    }
}
