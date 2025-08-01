<?php

namespace App\Http\Controllers;

use App\Models\Classe;
use App\Models\Level;
use App\Models\LevelSubject;
use App\Models\Mark;
use App\Models\Subject;
use App\Models\Year;
use Illuminate\Http\Request;

class LevelSubjectController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index()
    {
        $subjects = Subject::all();

        $subjects_ = [];
        foreach ($subjects as $subject) {
            $levels = [];
            foreach ($subject->levelSubjects as $levelSubject) {
                $level = $levelSubject->level;
                $level['coefficient'] = $levelSubject->coefficient;
                $levels[] = $level;
            }

            $more_details = [
                "subject" => $subject,
            ];
            array_push($subjects_, $more_details);
        }
        return $subjects_;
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
        //
    }

    /**
     * Display the specified resource.
     */
    public function show(LevelSubject $levelSubject)
    {
        //
    }

    /**
     * Show the form for editing the specified resource.
     */
    public function edit(LevelSubject $levelSubject)
    {
        //
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, LevelSubject $levelSubject)
    {
        //
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(LevelSubject $levelSubject)
    {
        //
    }
    public function assignSubjectToLevel(Request $request)
    {
        $request->validate([
            'level_id' => 'required|exists:levels,id',
            'subject_id' => 'required|exists:subjects,id',
            "coefficient" => "required|integer",
            "number_of_hours" => "integer",
            "number_exams_in_first_semester" => "required|integer",
            "number_exams_in_second_semester" => "required|integer",
        ]);
        // check the subject is not already assigned to the level
        $levelSubject = LevelSubject::where('level_id', $request->level_id)
            ->where('subject_id', $request->subject_id)
            ->first();
        // if it is, return an error message
        if ($levelSubject) {
            return response()->json([
                'message' => 'Subject already assigned to level',
            ], 409);
        }
        // if it is not, assign the subject to the level
        $levelSubject = LevelSubject::create([
            'level_id' => $request->level_id,
            'subject_id' => $request->subject_id,
            "coefficient" => $request->coefficient,
            "number_of_hours" => $request->number_of_hours,
            "number_exams_in_first_semester" => $request->number_exams_in_first_semester,
            "number_exams_in_second_semester" => $request->number_exams_in_second_semester,

        ]);
        // get classes on that level
        $classes = Classe::where("level_id", $request->level_id)->pluck("id")->toArray();
        // get the current year_id
        $currentYear = Year::where("is_current", 1)->first();
        // get students on these classes 
        foreach ($classes as $classe) {
            $students = Classe::where("id", $classe)->first()->students;
            foreach ($students as $student) {
                // get the student id 
                $student_id = $student->id;
                // get the level_subject_id
                $level_subject_id = $levelSubject->id;
                // get array of marks fulled with undefined on both semesters
                $s1_marks = array_fill(0, $request->number_exams_in_first_semester, "");
                $s2_marks = array_fill(0, $request->number_exams_in_second_semester, "");
                // post the marks to the students on both semesters
                $mark = Mark::create([
                    'year_id' => $currentYear->id,
                    'level_subject_id' => $level_subject_id,
                    'student_id' => $student_id,
                    's1_marks' => $s1_marks,
                    's2_marks' =>  $s2_marks,
                ]);
            }
        }


        // post nots to the students in that level
        return response()->json([
            'message' => 'Subject assigned to level successfully',
            'levelSubject' => $levelSubject,
        ], 201);
    }
    public function removeSignedSubjectsFromLevel(Request $request)
    {
        $request->validate([
            'level_id' => 'required|exists:levels,id',
            'subject_id' => 'required|exists:subjects,id',
        ]);
        $levelSubjects = LevelSubject::where('level_id', $request->level_id)->where('subject_id', $request->subject_id)->first();
        if (!$levelSubjects) {
            return response()->json([
                'message' => 'Subject not assigned to level',
            ], 400);
        }
        $levelSubjects->delete();
        return response()->json([
            'message' => 'Subject unsigned from level successfully',
        ], 201);
    }
}
