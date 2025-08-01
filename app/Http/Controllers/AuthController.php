<?php

namespace App\Http\Controllers;

use App\Models\User;
use App\Models\Year;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;

class AuthController extends Controller
{
    public function checkCurrentYear(Request $request)
    {
        $data = request()->validate([

            "year_id" => "required|exists:years,id",
        ]);

        $currentYear = Year::where('is_current', true)->first();
        if (!$currentYear) {
            return response()->json([
                'message' => 'No current year found',
            ], 404);
        }
        if ($currentYear->id != $request->year_id) {
            return false;
        };
        return true;


        return $currentYear;
    }
    // login 
    public function create_app_admin(Request $request)
    {
        $data = $request->validate([
            "first_name" => "required|min:3|max:40",
            "last_name" => "required|min:3|max:40",
            "arabic_first_name" => "min:3|max:40",
            "arabic_last_name" => "min:3|max:40",
            "email" => "email|required",
            "birth_date" => "date|required",
            "gender" => "required|in:male,female",
            "lang" => "in:ar,fr,en",
            'photo' => 'image|mimes:jpeg,png,jpg,gif|max:2048',
            "phone" => "required",
            "address" => "required",
            "password" => "required|min:6",
            "confirm_password" => "required|same:password",
        ]);

        $img_name = "";
        $currentDateTime = time();

        if ($request->hasFile('photo')) {
            $photo = $request->file('photo');
            $mimeType = $photo->getClientOriginalExtension();
            $img_name = "admin$currentDateTime.$mimeType";
            $photo->storeAs('public/images', $img_name);
        } else {
            $img_name = "default.jpeg";
        }
        $admin = User::create([
            "username" => "admin-$currentDateTime",
            "firstName" => $data["first_name"],
            "lastName" => $data["last_name"],
            "firstName_ar" => $data["firstName_ar"] ?? null,
            "lastName_ar" => $data["lastName_ar"] ?? null,
            "gender" => $data["gender"],
            "lang" => $data["lang"] ?? null,
            "user_profile" => $img_name,
            "address" => $data["address"] ?? null,
            "phone" => $data["phone"] ?? null,
            "email" => $data["email"],
            "password" => Hash::make($data["password"]),
            "role" => "admin",
        ]);
        $token = $admin->createToken($admin->username . '-AuthToken')->plainTextToken;
        return [
            "admin" => $admin,
            "accessToken" => $token
        ];
    }
    public function login(Request $request)
    {

        $data  = $request->validate([
            "username" => "required",
            "password" => "required",
        ]);
        // get user based on the username
        $user = User::where("username", $data["username"])->first();
        if (!$user) return response()->json([
            "status" => "fail",
            "message" => "invalid username"
        ], 401);
        // check if the password is correct 

        if (!Hash::check($data["password"], $user["password"])) {
            return response()->json([
                "status" => "fail",
                "message" => "invalid password"
            ], 401);
        };
        $token = $user->createToken($user->username . '-AuthToken')->plainTextToken;

        return response()->json([
            "status" => "success",
            "accessToken" => $token,
            "user" => $user
        ]);
    }
    public function check_login(Request $request)
    {
        $user =  $request->user();
        return response()->json([
            "status" => "success",
            "logged" => true,
            "user" => $user
        ]);
    }
}
