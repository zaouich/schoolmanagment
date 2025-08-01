<?php

namespace App\Http\Controllers;

use App\Models\LevelSubject;
use App\Models\Mark;
use App\Models\Student;
use App\Models\Year;
use Illuminate\Http\Request;

class MarkController extends Controller
{
    public function getStudentsMarks(Request $request)
    {
        // check if we passed the student id in the query ?student_id=1
        if ($request->has('student_id')) {
            $student = Student::where("id", $request->student_id)->firstOrFail();
            $studentMarks = $student->marks;

            // get the name of the subject in addition to the level_subject_id
            foreach ($studentMarks as $mark) {
                $subject = LevelSubject::where('id', $mark->level_subject_id)->firstOrFail()->subject;
                $mark->subject_name = $subject->name;
                $mark->coefficient = LevelSubject::where('id', $mark->level_subject_id)->firstOrFail()->coefficient;
            }
            // convert all the marks to an easy mui table one table is for the first semester and the other is for the second semester  with naming the mark like mark1 , mark2 , mark3
            foreach ($studentMarks as $mark) {
                $mark->s1_marks = array_map(function ($mark) {
                    return ["mark" => $mark];
                }, $mark->s1_marks);
                $mark->s2_marks = array_map(function ($mark) {
                    return ["mark" => $mark];
                }, $mark->s2_marks);
            }
            // getting mark1 : 10 , mark2 : 12 , mark3 : 14
            foreach ($studentMarks as $mark) {
                $mark->s1_marks = array_map(function ($mark, $index) {
                    return ["mark" . ($index + 1) => $mark["mark"]];
                }, $mark->s1_marks, array_keys($mark->s1_marks));
                $mark->s2_marks = array_map(function ($mark, $index) {
                    return ["mark" . ($index + 1) => $mark["mark"]];
                }, $mark->s2_marks, array_keys($mark->s2_marks));
            }
            // separete the marks in the first semester and the second semester
            foreach ($studentMarks as $mark) {
                $mark->s1_marks = array_reduce($mark->s1_marks, function ($carry, $item) {
                    return array_merge($carry, $item);
                }, []);
                $mark->s2_marks = array_reduce($mark->s2_marks, function ($carry, $item) {
                    return array_merge($carry, $item);
                }, []);
            }

            // get access to the year_id from the query ?year_id=1

            // get marks based on the year
            $studentMarks = array_filter($studentMarks->toArray(), function ($mark) use ($request) {
                return $mark["year_id"] == $request->input('year_id');
            });

            // Reindex the array
            $studentMarks = array_values($studentMarks);

            return response()->json($studentMarks);
        }
        return response()->json(['message' => 'student_id is required'], 400);
    }


    public function get_level_of_student_and_exams_in_each_semester(Request $request)
    {
        // check if we passed the student id in the query ?student_id=1
        if ($request->has('student_id')) {
            $student = Student::where("id", $request->student_id)->firstOrFail();
            if (!$student->classe)
                return response()->json(['message' => 'student is not assigned to a class'], 400);

            $level_id = $student->classe->level->id;

            $levelSubjects = LevelSubject::where('level_id', $level_id)->with('subject')->get();
            // just for clarification
            $studentSubjects = $levelSubjects;

            $result = [];
            // for each subject we will add the number of exams in each semester
            foreach ($studentSubjects as $subject) {
                $result[] = [
                    'subject' => $subject->subject->name,
                    'number_of_exams_in_first_semester' => $subject->number_exams_in_first_semester,
                    'number_of_exams_in_second_semester' => $subject->number_exams_in_second_semester,
                ];
            }
            return response()->json($result);




            return response()->json($subject);



            return response()->json($levelSubjects);
        }
        return response()->json(['message' => 'student_id is required'], 400);
    }
    /**
     * Display a listing of the resource.
     */
    public function index()
    {
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request)
    {
        $currentYear = Year::where('is_current', 1)->firstOrFail();
        $data = $request->validate([
            'year_id' => 'required|exists:years,id',
            'level_subject_id' => 'required|exists:level_subjects,id',
            'student_id' => 'required|exists:students,id',
            'semester_one_marks' => 'required|array',
            'semester_two_marks' => 'required|array',
        ]);


        if ($currentYear->id != $data['year_id']) {
            return response()->json(['message' => 'the selected year is not the current year
                so you can not add marks to it'], 400);
        }
        // check if the student is assigned to a classe
        $student = Student::where('id', $data['student_id'])->firstOrFail();
        if (!$student->classe) {
            return response()->json(['message' => 'the student is not assigned to a classe'], 400);
        }
        $number_marks_in_first_semester = LevelSubject::where('id', $data['level_subject_id'])->firstOrFail()->{"number_exams_in_first_semester"};
        // marks can be float or undefined
        // the marks array should have the same number of marks as the number of exams in the semester
        if (count($data['semester_one_marks']) != $number_marks_in_first_semester) {
            return response()->json(['message' => 'the number of marks in the first semester should be equal to the number of exams in the semester you should add ' . $number_marks_in_first_semester . ' marks'], 400);
        }
        $number_marks_in_second_semester = LevelSubject::where('id', $data['level_subject_id'])->firstOrFail()->{"number_exams_in_second_semester"};
        if (count($data['semester_two_marks']) != $number_marks_in_second_semester) {
            return response()->json(['message' => 'the number of marks in the second semester should be equal to the number of exams in the semester you should add ' . $number_marks_in_second_semester . ' marks'], 400);
        }
        // check if there is marks in the current year for the subject_level and student
        $_mark = Mark::where('year_id', $data['year_id'])
            ->where('level_subject_id', $data['level_subject_id'])
            ->where('student_id', $data['student_id'])
            ->first();
        if ($_mark) { // if so update the marks
            $_mark->update([
                's1_marks' => $data["semester_one_marks"],
                's2_marks' => $data["semester_two_marks"],
            ]);
            return response()->json($_mark);
        }
        $mark = Mark::create([
            'year_id' => $data['year_id'],
            'level_subject_id' => $data['level_subject_id'],
            'student_id' => $data['student_id'],
            's1_marks' => $data["semester_one_marks"],
            's2_marks' => $data["semester_two_marks"],
        ]);
        return response()->json($mark);
    }

    /**
     * Display the specified resource.
     */
    public function show(string $id)
    {
        // 
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, string $id)
    {
        //
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(string $id)
    {
        //
    }
}


/* 

{
    '
    year_id
    level_subject_id
    student_id 
    semester
    marks : {
        {
            mark1 : 10
            mark2 : 12
        }
    }



}
*/