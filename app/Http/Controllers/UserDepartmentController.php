<?php

namespace App\Http\Controllers;

use App\Models\User;
use App\Models\UserDepartment;
use Exception;
use Illuminate\Database\Eloquent\ModelNotFoundException;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;

class UserDepartmentController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index(Request $request)
    {
        $userDepartments = UserDepartment::with([
            'user' => function ($query) {
                $query->select('id', 'firstName', 'lastName', 'username', 'phone', 'email');
            },
        ])->get();
        return response()->json($userDepartments);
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
            "email" => "email|required",
            "birth_date" => "date|required",
            "gender" => "required|in:male,female",
            "lang" => "in:ar,fr,en",
            'photo' => 'image|mimes:jpeg,png,jpg,gif|max:2048',
            'permissions' => 'array|size:40',
        ]);

        // Generate username and password
        $username = substr($data["first_name"], 0, 2) . "-" . substr($data["last_name"], 0, 2) . "-" . time();
        $password = $username;

        $img_name = "";
        $currentDateTime = time();
        if ($request->hasFile('photo')) {
            $photo = $request->file('photo');
            $mimeType = $photo->getClientOriginalExtension();
            $img_name = "student$currentDateTime.$mimeType";
            $photo->storeAs('public/images', $img_name);
        } else {
            $img_name = "default.jpeg";
        }

        // Create a new user department
        $user = User::create([
            "email" => $data["email"],
            "username" => $username,
            "password" => Hash::make($password),
            "birth_date" => $data["birth_date"],
            "role" => "department",
            "firstName" => $data["first_name"],
            "lastName" => $data["last_name"],
            "firstName_ar" => $data["arabic_first_name"] ?? null,
            "lastName_ar" => $data["arabic_last_name"] ?? null,
            "gender" => $data["gender"] ?? null,
            "lang" => $data["lang"] ?? null,
            "user_profile" => $img_name ?? null,
            "address" => $data["address"] ?? null,
            "phone" => $data["phone"] ?? null,
        ]);
        $userDepartment = UserDepartment::create([
            "user_id" => $user->id,
            "permissions" => $data["permissions"] ?? [
                0, 0, 0, 0,/* student */
                0, 0, 0, 0,/* teacher */
                0, 0, 0, 0,/* parent */
                0, 0, 0, 0,/* classe */
                0, 0, 0, 0,/* level */
                0, 0, 0, 0,/* marks */
                0, 0, 0, 0,/* subject */
                0, 0, 0, 0,/* year */
                0, 0, 0, 0,/* absence */
            ],
        ]);
        // create access token
        $token = $user->createToken($user->name . '-AuthToken')->plainTextToken;


        return response()->json([
            'status' => 'success',
            'department_user' => $userDepartment,
            'user' => $user,
            'token' => $token,
        ]);
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, $id)
    {
        try {
            $userDepartment = UserDepartment::where("id", $id)->firstOrFail();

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
            ]);

            // Update user information
            $img_name = ""; // Make sure to initialize $img_name
            if ($request->hasFile('photo')) {
                $photo = $request->file('photo');
                $mimeType = $photo->getClientOriginalExtension();
                $img_name = "teacher" . time() . ".$mimeType";
                $photo->storeAs('public/images', $img_name);
            } else {
                $img_name = "default.jpeg";
            }

            // Update user information
            $userDepartment->user->update([
                "email" => $data["email"],
                "birth_date" => $data["birth_date"],
                "role" => "teacher",
                "firstName" => $data["first_name"],
                "lastName" => $data["last_name"],
                "firstName_ar" => $data["arabic_first_name"] ?? null,
                "lastName_ar" => $data["arabic_last_name"] ?? null,
                "gender" => $data["gender"] ?? null,
                "lang" => $data["lang"] ?? null,
                "user_profile" => $img_name ?? null,
                "address" => $data["address"] ?? null,
                "phone" => $data["phone"] ?? null,
            ]);

            return response()->json([
                'status' => 'success',
                'message' => 'User Department updated successfully',
                'department_user' => $userDepartment,
            ]);
        } catch (ModelNotFoundException $e) {
            // Handle the case where the user department with the given ID is not found
            return response()->json(["message" => "There is no user department with that id"], 404);
        } catch (Exception $e) {
            // Handle other exceptions
            return response()->json(["message" => $e->getMessage()], 500);
        }
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy($id)
    {
        $userDepartment = UserDepartment::findOrFail($id);

        // Delete the user department
        $userDepartment->delete();

        return response()->json([
            'status' => 'success',
            'message' => 'User Department deleted successfully',
        ]);
    }

    /**
     * Display the specified resource.
     */
    public function show($id)
    {
        $userDepartment = UserDepartment::with("user")
            ->where("id", $id)
            ->first();

        if (!$userDepartment) {
            return response()->json(["message" => "There is no user department with that id"], 404);
        }

        return response()->json($userDepartment);
    }

    /**
     * Update the specified resource in storage.
     */
    public function updatePermestion(Request $request, $id)
    {
        try {
            $userDepartment = UserDepartment::where("id", $id)->firstOrFail();

            $data = $request->validate([
                'permissions' => 'array|size:40'
            ]);

            // Update user permissions
            $userDepartment->update([
                "permissions" => $data["permissions"],
            ]);

            return response()->json([
                'status' => 'success',
                'message' => 'Permetion Updated successfully',
                'department_user' => $userDepartment,
            ]);
        } catch (ModelNotFoundException $e) {
            // Handle the case where the user department with the given ID is not found
            return response()->json(["message" => "There is no user department with that id"], 404);
        } catch (Exception $e) {
            // Handle other exceptions
            return response()->json(["message" => $e->getMessage()], 500);
        }
    }
}
