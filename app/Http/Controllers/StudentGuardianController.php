<?php

namespace App\Http\Controllers;

use App\Models\Guardian;
use App\Models\Student;
use App\Models\StudentGuardian;
use Illuminate\Http\Request;

class StudentGuardianController extends Controller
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

    public function assignGuardian(Request $request, string $student_id, string $guardian_id)
    {
        $student = Student::find($student_id);
        if (!$student) {
            return response()->json(["message" => "Student not found"], 404);
        }
        $guardian = Guardian::find($guardian_id);
        if (!$guardian) {
            return response()->json(["message" => "Guardian not found"], 404);
        }
        $_studentGuardian = StudentGuardian::where("student_id", $student_id)->where("guardian_id", $guardian_id)->first();
        if ($_studentGuardian) {
            return response()->json(["message" => "Guardian already assigned to the student"], 400);
        }
        $studentGuardian = new StudentGuardian();
        $studentGuardian->student_id = $student_id;
        $studentGuardian->guardian_id = $guardian_id;
        $studentGuardian->save();
        return response()->json(["message" => "Guardian assigned successfully"], 200);
    }
    public function removeGuardian(Request $request, string $student_id, string $guardian_id)
    {
        $student = Student::find($student_id);
        if (!$student) {
            return response()->json(["message" => "Student not found"], 404);
        }
        $guardian = Guardian::find($guardian_id);
        if (!$guardian) {
            return response()->json(["message" => "Guardian not found"], 404);
        }

        $studentGuardian = StudentGuardian::where("student_id", $student_id)->where("guardian_id", $guardian_id)->first();
        if (!$studentGuardian) {
            return response()->json(["message" => "Guardian not assigned to the student in the first place"], 404);
        }
        $studentGuardian->delete();
        return response()->json(["message" => "Guardian removed successfully"], 200);
    }
    public function getStudentGuardians($student_id)
    {
        $studentGuardians = StudentGuardian::with("guardian.user")->where("student_id", $student_id)->get();
        return response()->json($studentGuardians, 200);
    }
    public function getGuardianStudents($guardian_id)
    {
        $guardianStudents = StudentGuardian::with("student.user")->where("guardian_id", $guardian_id)->get();
        return response()->json($guardianStudents, 200);
    }
}
