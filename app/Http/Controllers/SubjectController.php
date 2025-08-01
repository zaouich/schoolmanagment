<?php

namespace App\Http\Controllers;

use App\Models\LevelSubject;
use App\Models\Subject;
use App\Models\TeacherSubject;
use Illuminate\Http\Request;
use PDOException;

class SubjectController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index()
    {
        $subjects = Subject::all();
        return response()->json($subjects);
    }


    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request)
    {
        $request->validate([
            'name' => 'required|string|max:255|unique:subjects',
        ]);

        $subject = Subject::create($request->all());

        return response()->json($subject);
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, string $id)
    {

        $levelSubject = LevelSubject::where("subject_id", $id)->count();
        $teacherSubject = TeacherSubject::where("subject_id", $id)->count();
        if ($levelSubject > 0 || $teacherSubject > 0) {
            return response()->json(["error" => "This subject is used in other tables, you can't update it"], 400);
        }
        $subject = Subject::where("id", $id)->firstOrFail();

        $data = $request->validate([
            'name' => 'required|string|max:255|unique:subjects,name,' .  $subject->id,
        ]);
        $subject->update([
            "name" => $data["name"]
        ]);
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(string $id)
    {
        try {

            $subject = Subject::where("id", $id)->firstOrFail();
            $subject->delete();
            return response()->json(["message" => $subject->name . " has been deleted successfully"]);
        } catch (PDOException $e) {
            if ($e->getCode() === '23000') {
                return response()->json(["message" => $subject->name . " : this subject  is used in other tables, you can't delete it"], 400);
            }

            // Handle any other database errors
            return response()->json(["error" => "A database error occurred"], 500);
        }
    }
}
