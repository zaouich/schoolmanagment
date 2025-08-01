<?php

namespace App\Http\Controllers;

use App\Models\Email;
use App\Models\Guardian;
use App\Models\Phone;
use App\Models\Student;
use App\Models\StudentGuardian;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;

class GuardianController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index()
    {
        //
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request)
    {
        $data = $request->validate([

            "first_name" => "required|min:3|max:40",
            "last_name" => "required|min:3|max:40",
            "arabic_first_name" => "min:3|max:40",
            "arabic_last_name" => "min:3|max:40",
            "email" => "required|array",
            "email.*" => "email",
            "birth_date" => "date|required",
            "gender" => "required|in:male,female",
            "lang" => "in:ar,fr,en",
            'photo' => 'image|mimes:jpeg,png,jpg,gif|max:2048',
            "phone" => "required|array",
            "phone.0" => "required",
            "adresse" => "required",
            "password" => "required|min:8",
            "confirm_password" => "required|same:password",
        ]);

        // handle image
        $currentDateTime = time();
        if ($request->hasFile('photo')) {
            $photo = $request->file('photo');
            $mimeType = $photo->getClientOriginalExtension();
            $img_name = "student$currentDateTime.$mimeType";
            $photo->storeAs('public/images', $img_name);
        } else {
            $img_name = "default.jpeg";
        }

        // create user 
        $username = substr($data["first_name"], 0, 2) . "-" . substr($data["last_name"], 0, 2) . "-" . time();
        $user = User::create([
            "username" => $username,
            "password" => Hash::make($data["password"]),
            "birth_date" => $data["birth_date"],
            "role" => "guardian",
            "firstName" => $data["first_name"],
            "lastName" => $data["last_name"],
            "lastName_ar" => $data["arabic_last_name"] ?? null,
            "firstName_ar" => $data["arabic_first_name"] ?? null,
            "gender" => $data["gender"],
            "lang" => $data["lang"] ?? null,
            "address" => $data["address"] ?? null,
            "user_profile" => $img_name ?? null,

        ]);
        // create user emails and phones
        $existingEmails = [];
        foreach ($data["email"] as $email) {
            $existingEmail = Email::firstWhere('email', $email);
            if ($existingEmail) {
                $existingEmails[] = $email;
            }
        }

        if (!empty($existingEmails)) {
            return response()->json(["message" => "Emails " . implode(', ', $existingEmails) . " already exist"], 400);
        }

        foreach ($data["email"] as $email) {
            Email::create([
                "email" => $email,
                "user_id" => $user->id
            ]);
        }
        // create user phones
        $existingPhones = [];
        foreach ($data["phone"] as $phone) {
            $existingPhone = Phone::firstWhere('number', $phone);
            if ($existingPhone) {
                $existingPhones[] = $phone;
            }
        }

        if (!empty($existingPhones)) {
            return response()->json(["message" => "Phones " . implode(', ', $existingPhones) . " already exist"], 400);
        }

        foreach ($data["phone"] as $phone) {
            Phone::create([
                "number" => $phone,
                "user_id" => $user->id
            ]);
        }

        // create guardian
        $guardian = Guardian::create([
            "user_id" => $user->id,
        ]);

        return response()->json(["message" => "Guardian created successfully "], 201);
    }

    /**
     * Display the specified resource.
     */
    public function show(Guardian $guardian)
    {
        //
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, Guardian $guardian)
    {
        //
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(Guardian $guardian)
    {
        //
    }
}
