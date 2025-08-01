<?php

namespace App\Http\Controllers;

use App\Models\Classe;
use App\Models\Subject;
use App\Models\Teacher;
use App\Models\TeacherClasse;
use App\Models\TeacherHistory;
use App\Models\TeacherSubject;
use App\Models\User;
use App\Models\Year;
use Exception;
use Illuminate\Database\Eloquent\ModelNotFoundException;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;

class TeacherController extends Controller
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

        // Get the teachers based on the current year
        $teachers = Teacher::with([
            'user' => function ($query) {
                $query->select('id', 'firstName', 'lastName', 'username', 'phone', 'email');
            }, 'teacher_classes', 'teacher_subjects',
        ])->where('year_id', $year_id)->get();

        // Get the teachers' history only if the app year is not the current year
        if ($year_id != Year::where('is_current', 1)->firstOrFail()->id) {
            $teachers_history = TeacherHistory::with([
                'teacher.user' => function ($query) {
                    $query->select('id', 'firstName', 'lastName', 'username', 'phone', 'email');
                },
            ])->where('year_id', $year_id)->get();

            // Transform the history data to match the desired output structure
            $historyOutput = $teachers_history->map(function ($history) {
                // Fetch subjects and classes based on IDs
                $subjects = Subject::whereIn('id', $history->subjects_id)->get();
                $classes = Classe::whereIn('id', $history->classes_id)->get();

                return [
                    'id' => $history->id,
                    'teacher_id' => $history->teacher_id,
                    'subjects' => $subjects,
                    'classes' => $classes,
                    'year_id' => $history->year_id,
                    'user' => $history->teacher->user,
                    'created_at' => $history->created_at,
                    'updated_at' => $history->updated_at,
                ];
            });

            // Concatenate the current teachers with history output
            $teachers = $teachers->concat($historyOutput);
        }

        return response()->json($teachers);
    }

    /**
     * Show the form for creating a new resource.
     */
    public function create()
    {
        //
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request)
    {

        // validate the data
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
            "year_id" => "required|exists:years,id",
            "subject_ids.*" => "exists:subjects,id",
            "class_ids.*" => "exists:classes,id",
            "phone" => "required",
        ]);
        // check that we are in the current year before adding teacher to it
        $current_year = Year::where("id", $data["year_id"])->firstOrFail();
        if ($current_year->is_current == 0) {
            return response()->json(["error" => "You can't add teachers to a year that is not current"], 400);
        };
        // add the teachers to the current year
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
        // store teacher in user table :
        $user = User::create([
            "email" => $data["email"], //
            "username" => $username, //
            "password" => Hash::make($password), //
            "birth_date" => $data["birth_date"], //
            "role" => "teacher", //
            "firstName" => $data["first_name"], //
            "lastName" => $data["last_name"], //
            "firstName_ar" => $data["arabic_first_name"] ?? null, //
            "lastName_ar" => $data["arabic_last_name"] ?? null, //
            "gender" => $data["gender"] ?? null, //
            "lang" => $data["lang"] ?? null,
            "user_profile" => $img_name ?? null,
            "address" => $data["address"] ?? null,
            "phone" => $data["phone"] ?? null, //
        ]);

        $teacher = Teacher::create([
            "user_id" => $user->id,
            "year_id" => $current_year->id,
        ]);

        // Get the selected classes and subjects
        $class_ids = $request->input('class_ids');
        $subject_ids = $request->input('subject_ids');

        // Create records in teacher_classes for each selected class
        if ($class_ids != null) {
            foreach ($class_ids as $class_id) {
                TeacherClasse::create([
                    "teacher_id" => $teacher->id,
                    "classe_id" => $class_id,
                ]);
            }
        }

        // Create records in teacher_subjects table for each selected subject
        if ($subject_ids != null) {

            foreach ($subject_ids as $subject_id) {
                TeacherSubject::create([
                    "teacher_id" => $teacher->id,
                    "subject_id" => $subject_id,
                ]);
            }
        }

        // get the teacher with the classes and subjects
        $classes = TeacherClasse::where("teacher_id", $teacher->id)->get();
        $subjects = TeacherSubject::where("teacher_id", $teacher->id)->get();

        // merge the classes and subjects with the teacher
        $teacher->classes = $classes;
        $teacher->subjects = $subjects;
        $teacher->user = $user;

        return response()->json([
            "status" => "success",
            "teacher" => $teacher,
        ]);
    }

    /**
     * Display the specified resource.
     */
    public function show($id)
    {
        $teacher = Teacher::with("teacher_classes", "teacher_subjects", "user")
            ->where("id", $id)
            ->first();

        if (!$teacher) {
            return response()->json(["message" => "There is no teacher with that id"], 404);
        }

        return response()->json($teacher);
    }

    /**
     * Show the form for editing the specified resource.
     */
    public function edit(Teacher $teacher)
    {
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, $id)
    {

        try {
            // Retrieve the teacher based on the provided $id
            $teacher = Teacher::where("id", $id)->firstOrFail();

            // Validate the request data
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
                "subject_ids.*" => "exists:subjects,id",
                "class_ids.*" => "exists:classes,id",
                "phone" => "required",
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
            $teacher->user->update([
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

            // Update teacher's associated classes
            $class_ids = $request->input('class_ids');
            $teacher->teacher_classes()->sync($class_ids);

            // Update teacher's associated subjects
            $subject_ids = $request->input('subject_ids');
            $teacher->teacher_subjects()->sync($subject_ids);

            // Reload the complete teacher information
            $teacherSubjects = TeacherSubject::where("teacher_id", $teacher->id)->get();
            $teacherClasses = TeacherClasse::where("teacher_id", $teacher->id)->get();
            // merge the classes and subjects with the teacher
            $complete_teacher = $teacher;
            $complete_teacher->classes = $teacherClasses;
            $complete_teacher->subjects = $teacherSubjects;

            return response()->json([
                "status" => "success",
                "teacher" => $complete_teacher,
            ]);
        } catch (ModelNotFoundException $e) {
            // Handle the case where the teacher with the given ID is not found
            return response()->json(["message" => "There is no teacher with that id"], 404);
        } catch (Exception $e) {
            // Handle other exceptions
            return response()->json(["message" => $e->getMessage()], 500);
        }
    }

    /**
     * Remove the specified resource from storage.
     */
    public function delete($id)
    {
        try {
            $teacher = Teacher::findOrFail($id);

            // Soft delete the teacher
            $teacher->delete();

            return response()->json(["message" => "Teacher soft-deleted successfully"]);
        } catch (ModelNotFoundException $e) {
            // Handle the case where the teacher with the given ID is not found
            return response()->json(["message" => "There is no teacher with that id"], 404);
        }
    }
    public function delete_many_Teachers(Request $request)
    {
        $ids = $request->input('ids');

        if (is_array($ids)) {
            Teacher::destroy($ids);
            return response()->json([
                "status" => "success",
                "message" => "Teachers deleted successfully"
            ]);
        } else {
            return response()->json([
                "status" => "error",
                "message" => "Invalid request"
            ], 400);
        }
    }
    /**
     * Retrieve soft-deleted teachers.
     */
    public function getTrashTeachers(Request $request)
    {
        $teachers = Teacher::onlyTrashed()
            ->with(['user' => function ($query) {
                $query->select('id', 'firstName', 'lastName', 'username', 'phone', 'email');
            }])
            ->get();

        return response()->json($teachers);
    }

    // rstore the deleted teachers
    public function restore($id)
    {
        try {
            $teacher = Teacher::withTrashed()->findOrFail($id);

            // Check if the teacher is already active
            if (!$teacher->trashed()) {
                return response()->json(["message" => "The teacher is already restored"], 400);
            }

            // Restore the soft-deleted teacher
            $teacher->restore();

            return response()->json(["message" => "Teacher restored successfully"]);
        } catch (ModelNotFoundException $e) {
            // Handle the case where the teacher with the given ID is not found
            return response()->json(["message" => "There is no teacher with that id"], 404);
        }
    }

    public function forceDelete($id)
    {
        try {
            $teacher = Teacher::withTrashed()->findOrFail($id);

            // Check if the teacher is already deleted
            if (!$teacher->trashed()) {
                return response()->json(["message" => "The teacher is not soft-deleted"], 400);
            }

            // Delete related records
            $teacher->teacher_classes()->delete();
            $teacher->teacher_subjects()->delete();
            $teacher->user()->delete();

            // Perform the force delete
            $teacher->forceDelete();

            return response()->json(["message" => "Teacher force-deleted successfully"]);
        } catch (ModelNotFoundException $e) {
            // Handle the case where the teacher with the given ID is not found
            return response()->json(["message" => "There is no soft-deleted teacher with that id"], 404);
        }
    }

    public function upgradeTeacher(Request $request, $id)
    {
        try {
            // Retrieve the teacher based on the provided $id
            $teacher = Teacher::where("id", $id)->firstOrFail();

            // Get the current year
            $currentYear = Year::where("is_current", 1)->firstOrFail();

            // Check if the teacher is already in the current year
            if ($teacher->year_id == $currentYear->id) {
                return response()->json(["message" => "Teacher is already in the current year"], 422);
            }
            // Check if the teacher's year_id is different from the current year
            if ($teacher->year_id != $currentYear->id) {
                // Check if a record with the same teacher_id and year_id already exists
                $existingHistory = TeacherHistory::where('teacher_id', $teacher->id)
                    ->where('year_id', $teacher->year_id)
                    ->first();

                if ($existingHistory) {
                    // Update the existing record if it exists
                    $existingHistory->update([
                        'subjects_id' => $teacher->teacher_subjects->pluck('id')->toArray(),
                        'classes_id' => $teacher->teacher_classes->pluck('id')->toArray(),
                    ]);
                } else {
                    // Insert a new record if it doesn't exist
                    TeacherHistory::create([
                        'teacher_id' => $teacher->id,
                        'subjects_id' => $teacher->teacher_subjects->pluck('id')->toArray(),
                        'classes_id' => $teacher->teacher_classes->pluck('id')->toArray(),
                        'year_id' => $teacher->year_id, // Store the old year_id
                    ]);
                }
            }

            // Update teacher's year_id to the current year
            $teacher->update([
                'year_id' => $currentYear->id,
            ]);

            // Reload the complete teacher information
            $teacherSubjects = TeacherSubject::where("teacher_id", $teacher->id)->get();
            $teacherClasses = TeacherClasse::where("teacher_id", $teacher->id)->get();

            // merge the classes and subjects with the teacher
            $complete_teacher = $teacher;
            $complete_teacher->classes = $teacherClasses;
            $complete_teacher->subjects = $teacherSubjects;

            return response()->json([
                "status" => "success",
                "teacher" => $complete_teacher,
            ]);
        } catch (ModelNotFoundException $e) {
            // Handle the case where the teacher with the given ID is not found
            return response()->json(["message" => "There is no teacher with that id"], 404);
        } catch (Exception $e) {
            // Handle other exceptions
            return response()->json(["message" => $e->getMessage()], 500);
        }
    }

    public function dropOutTeacher(Request $request, $id)
    {
        try {
            // Retrieve the teacher based on the provided $id
            $teacher = Teacher::where("id", $id)->firstOrFail();

            // Check if the teacher is already dropped out
            if ($teacher->year_id === null) {
                return response()->json(["message" => "Teacher is already dropped out"], 422);
            }

            // Store the current year ID for reference
            $currentYear = Year::where("is_current", 1)->firstOrFail();
            $currentYearId = $currentYear->id;

            // Check if a record with the same teacher_id and year_id already exists in history
            $existingHistory = TeacherHistory::where('teacher_id', $teacher->id)
                ->where('year_id', $currentYearId)
                ->first();

            if ($existingHistory) {
                // Update the existing record if it exists
                $existingHistory->update([
                    'subjects_id' => $teacher->teacher_subjects->pluck('id')->toArray(),
                    'classes_id' => $teacher->teacher_classes->pluck('id')->toArray(),
                ]);
            } else {
                // Insert a new record if it doesn't exist
                TeacherHistory::create([
                    'teacher_id' => $teacher->id,
                    'subjects_id' => $teacher->teacher_subjects->pluck('id')->toArray(),
                    'classes_id' => $teacher->teacher_classes->pluck('id')->toArray(),
                    'year_id' => $currentYearId, // Store the current year_id
                ]);
            }

            // Set teacher's year_id to null (dropout)
            $teacher->update([
                'year_id' => null,
            ]);

            // Reload the complete teacher information
            $teacherSubjects = TeacherSubject::where("teacher_id", $teacher->id)->get();
            $teacherClasses = TeacherClasse::where("teacher_id", $teacher->id)->get();

            // Merge the classes and subjects with the teacher
            $completeTeacher = $teacher;
            $completeTeacher->classes = $teacherClasses;
            $completeTeacher->subjects = $teacherSubjects;

            return response()->json([
                "status" => "success",
                "teacher" => $completeTeacher,
            ]);
        } catch (ModelNotFoundException $e) {
            // Handle the case where the teacher with the given ID is not found
            return response()->json(["message" => "There is no teacher with that id"], 404);
        } catch (Exception $e) {
            // Handle other exceptions
            return response()->json(["message" => $e->getMessage()], 500);
        }
    }

}
