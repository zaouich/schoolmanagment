<?php

namespace App\Http\Controllers;

use App\Models\Student;
use App\Models\User;
use App\Models\UserPost;
use App\Models\Year;
use Exception;
use Illuminate\Http\Request;

class UserPostController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index(Request $request)
    {
        $year_id = $request->query('year_id');

        if (!$year_id || !Year::where('id', $year_id)->exists()) {
            return response()->json(['error' => 'Invalid year_id'], 400);
        }

        $user_id = 1;

        $userPosts = UserPost::where(function ($query) use ($user_id) {
            $query->where(function ($subQuery) use ($user_id) {
                $subQuery->whereNull('permission')
                    ->orWhereJsonContains('permission', $user_id);
            })->orWhereJsonLength('permission', 0);
        })->get();

        return response()->json(['data' => $userPosts]);
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request)
    {
        try {
            $data = $request->validate([
                "title" => "required|min:3",
                "content" => "required|min:3",
                "user_id" => "required|exists:users,id",
                "type" => "required",
                "category" => "required|in:all,departments,students,teachers,classes",
                "selected_users" => "array",
                "selected_classes" => "array",
                "year_id" => "required|exists:years,id",
                "files" => "array",
                "files.*" => "file|mimes:jpeg,png,pdf,docx,xlsx",
                "permission" => "array",
            ]);
           
            // check that we are in the current year before adding post to it
            $current_year = Year::where("id", $data["year_id"])->firstOrFail();
            if ($current_year->is_current == 0) {
                return response()->json(["error" => "You can't add post to a year that is not current"], 400);
            }

            $defaultPermission = [];

            // Set permission based on category
            switch ($data["category"]) {
                case "departments":
                    if ($data["selected_users"] == []) {
                        $data["permission"] = User::where('role', 'department')->pluck('id')->toArray();
                    } else {
                        $data["permission"] = $data["selected_users"];
                    }
                    break;

                case "students":
                    if ($data["selected_users"] == []) {
                        $data["permission"] = User::where('role', 'student')->pluck('id')->toArray();
                    } else {
                        $data["permission"] = $data["selected_users"];
                    }
                    break;

                case "teachers":
                    if ($data["selected_users"] == []) {
                        $data["permission"] = User::where('role', 'teacher')->pluck('id')->toArray();
                    } else {
                        $data["permission"] = $data["selected_users"];
                    }
                    break;

                case "classes":
                    // Check if selected_classes is provided
                    if (isset($data["selected_classes"]) && is_array($data["selected_classes"]) && $data["selected_classes"] != []) {
                        // Get user IDs from students table for the selected classes
                        $usersWithRole = Student::whereIn('classe_id', $data["selected_classes"])->pluck('user_id')->toArray();
                        $data["permission"] = $usersWithRole;
                    } else {
                        // If selected_classes is not provided, use defaultPermission or set it to an empty array
                        return response()->json(['message' => 'You have to select one or more specific class'], 500);
                    }
                    break;

                case "all":
                default:
                    $data["permission"] = $defaultPermission;
                    break;
            }
            $file_names = [];
            if ($request->hasFile('files')) {
                foreach ($request->file('files') as $file) {
                    $user_id = $data["user_id"];
                    $currentTimeInMilliseconds = round(microtime(true) * 1000);
                    $filename = $user_id . '_' . $currentTimeInMilliseconds . '.' . $file->getClientOriginalExtension();
                    $file->storeAs('public/files', $filename);
                    array_push($file_names, $filename);
                }
            }

            $post = UserPost::create([
                "title" => $data["title"],
                "content" => $data["content"],
                "user_id" => $data["user_id"],
                "type" => $data["type"],
                "category" => $data["category"],
                "permission" => json_encode($data["permission"] ?? []),
                "year_id" => $data["year_id"],
                "attached_file" => json_encode($file_names),
            ]);

            return response()->json(['data' => $post], 201);
        } catch (Exception $e) {
            return response()->json(['error' => $e->getMessage()], 500);
        }
    }

    /**
     * Display the specified resource.
     */
    public function show(string $id)
    {
        try {
            $post = UserPost::findOrFail($id);

            $postData = [
                'id' => $post->id,
                'title' => $post->title,
                'content' => $post->content,
                'user_id' => $post->user_id,
                'type' => $post->type,
                'category' => $post->category,
            ];

            return response()->json(['data' => $postData], 200);
        } catch (Exception $e) {
            return response()->json(['error' => $e->getMessage()], 404);
        }
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, $id)
    {
        try {
            $data = $request->validate([
                "title" => "required|min:3",
                "content" => "required|min:3",
                "user_id" => "required|exists:users,id",
                "type" => "required",
                "category" => "required",
                "year_id" => "required|exists:years,id",
            ]);

            // check that we are in the current year before updating post
            $current_year = Year::where("id", $data["year_id"])->firstOrFail();
            if ($current_year->is_current == 0) {
                return response()->json(["error" => "You can't update a post in a year that is not current"], 400);
            }

            $file_names = [];

            $post = UserPost::findOrFail($id);

            $post->update([
                "title" => $data["title"],
                "content" => $data["content"],
                "user_id" => $data["user_id"],
                "type" => $data["type"],
                "category" => $data["category"],
                "permission" => json_encode($data["permission"] ?? []),
                "year_id" => $data["year_id"],
                "attached_file" => json_encode($file_names),
            ]);

            return response()->json(['data' => $post], 200);
        } catch (Exception $e) {
            return response()->json(['error' => $e->getMessage()], 500);
        }
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(string $id)
    {
        try {
            $post = UserPost::findOrFail($id);

            $post->delete();

            return response()->json(['message' => 'Post deleted successfully'], 200);
        } catch (Exception $e) {
            return response()->json(['error' => $e->getMessage()], 500);
        }
    }
}
