<?php

namespace App\Http\Controllers;

use App\Models\Classe;
use App\Models\Level;
use App\Models\LevelSubject;
use App\Models\Mark;
use App\Models\Student;
use App\Models\StudentHistory;
use App\Models\User;
use App\Models\Year;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;

class StudentController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index(Request $request)
    {
        $year_id = $request->query('year_id');

        $classe_id = $request->query('class');


        if (!$year_id || !Year::where('id', $year_id)->exists()) {
            return response()->json(['error' => 'Invalid year_id'], 400);
        }


        // get the students based on the current year
        $students = Student::with("user", "classe.level")->where("year_id", $year_id);

        if ($classe_id) {
            $students->where('classe_id', $classe_id);
        }

        $students = $students->get();

        // get the students from the history only if the app year is not the current year
        if ($year_id != Year::where("is_current", 1)->firstOrFail()->id) {
            $students_history = StudentHistory::where("year_id", $year_id)->get()->toArray();


            $details = array_map(function ($student_history) {
                $student_id = $student_history["student_id"];
                $user_id = Student::where("id", $student_id)->first()->user_id;
                $user = User::where("id", $user_id)->first();
                $classe = Classe::with("level")->where("id", $student_history["classe_id"])->first();
                // merge the two arrays
                return [
                    "id" => $student_id,
                    "classe" => $classe,
                    "user" => $user
                ];
            }, $students_history);
            $students = array_merge($students->toArray(), $details);

            return response()->json($students);
        }

        return response()->json($students);
    }
    /**
     * Show the form for creating a new resource.
     */
    public function create()
    {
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

            "phone" => "required",
            "address" => "required",
            "year_id" => "required|exists:years,id",
            "classe_id" => "exists:classes,id",
        ]);

        // check that we are in the current year before adding students to it
        $current_year = Year::where("id", $data["year_id"])->firstOrFail();
        if ($current_year->is_current == 0) {
            return response()->json(["error" => "You can't add students to a year that is not current"], 400);
        };
        // add the students to the current year
        // validate the data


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
        $user = User::create([

            "email" => $data["email"],
            "username" => $username,
            "password" => Hash::make($password),
            "birth_date" => $data["birth_date"],
            "role" => "student",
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
        $student = Student::create([
            "user_id" => $user["id"],
            "classe_id" => $data["classe_id"] ?? null,
            "year_id" => $current_year->id
        ]);
        if (isset($data["classe_id"])) {
            // get the level of the classe
            $level = Classe::where("id", $data["classe_id"])->first()->level;
            // get the levelSubjects
            $levelSubjects = LevelSubject::where("level_id", $level->id)->get()->toArray();
            foreach ($levelSubjects as $levelSubject) {
                $student_id = $student->id;
                $level_subject_id = $levelSubject["id"];
                $s1_marks = array_fill(0, $levelSubject["number_exams_in_first_semester"], "");
                $s2_marks = array_fill(0, $levelSubject["number_exams_in_second_semester"], "");
                Mark::create([
                    'year_id' => $current_year->id,
                    'level_subject_id' => $level_subject_id,
                    'student_id' => $student_id,
                    's1_marks' => $s1_marks,
                    's2_marks' =>  $s2_marks,
                ]);
            }
        }

        $complete_student = Student::with("classe.level", "user")->where('id', $student["id"])->first();
        return response()->json([
            "status" => "success",
            "student" => $complete_student,

        ]);
    }

    /**
     * Display the specified resource.
     */
    public function show(Student $student)
    {
    }

    /**
     * Show the form for editing the specified resource.
     */
    public function edit(Student $student)
    {
        //
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, String $id)
    {
        //we should check if the student is in the current year before updating it

        $current_year = Year::where("is_current", 1)->firstOrFail();
        // get the year created before the current year
        $previous_year = Year::where('created_at', '<', $current_year->created_at)->orderBy('created_at', 'desc')->first();

        if (
            Student::where("id", $id)->where("year_id", Year::where("is_current", 1)->firstOrFail()->id)->count() == 0
            && Student::where("id", $id)->where("year_id", $previous_year->id)->count() == 0
        ) {
            return response()->json([
                "status" => "fail",
                "message" => "you can't update a student that is not in the current or the previous year"
            ], 400);
        } else {
            $student = Student::where("id", $id)->firstOrFail();
            // get the current user
            $user = User::where("id", $student["user_id"])->firstOrFail();
            $data = $request->validate([

                "first_name" => "required|min:3|max:40",
                "last_name" => "required|min:3|max:40",
                "arabic_first_name" => "min:3|max:40",
                "arabic_last_name" => "min:3|max:40",
                "email" => "email|required",
                "birth_date" => "date|required",
                "gender" => "required|in:male,female",
                "lang" => "in:ar,fr,eng",
                'photo' => 'image|mimes:jpeg,png,jpg,gif|max:2048',
                "phone" => "required",
                "address" => "required",
                "year_id" => "exists:years,id",
                'classe_id' => 'exists:classes,id',
            ]);

            // get the current student
            $student = Student::where("id", $id)->firstOrFail();
            // get the current user
            $user = User::where("id", $student["user_id"])->firstOrFail();
            // update the student
            $student->update([
                "user_id" => $user["id"],
                "classe_id" => $data["classe_id"] ?? null,
                "year_id" => $student["year_id"]
            ]);
            $img_name = "";
            $currentDateTime = time();

            if ($request->hasFile('photo')) {
                $photo = $request->file('photo');
                $mimeType = $photo->getClientOriginalExtension();
                $img_name = "student$currentDateTime.$mimeType";
                $photo->storeAs('public/images', $img_name);
            } else {
                $img_name = $user->user_profile;
            }
            // update the user 
            // before update the student we should check if the student have some marks in the current year if he have some marks then we should mark update him
            if ($request->classe_id && $student->classe_id != $request->classe_id) {
                $marks = Mark::where("student_id", $id)->where("year_id", $current_year->id)->get();
                $marks->toArray();

                foreach ($marks as $subjectMark) {
                    $s1_marks = $subjectMark->s1_marks;
                    $s2_marks = $subjectMark->s2_marks;
                    $notMarks = ["", null, "null"];
                    $haveMarks = false;
                    foreach ($s1_marks as $mark) {
                        if (!in_array($mark, $notMarks)) {
                            $haveMarks = true;
                            break;
                        }
                    }
                    foreach ($s2_marks as $mark) {
                        if (!in_array($mark, $notMarks)) {
                            $haveMarks = true;
                            break;
                        }
                    }
                    // if he have some marks then we should not update him
                    if ($haveMarks) {
                        return response()->json([
                            "status" => "fail",
                            "message" => "you can't update a student that have marks in the current year"
                        ], 400);
                    }
                }

                // else we can update him and we should give him the new marks as a empty string
                // get the level of the classe
                $level = Classe::where("id", $data["classe_id"])->first()->level;
                // get the levelSubjects
                $levelSubjects = LevelSubject::where("level_id", $level->id)->get();
                // before adding the marks we should remove the old marks for the student as an empty string or null
                Mark::where("student_id", $id)->where("year_id", $current_year->id)->delete();
                // the new marks
                foreach ($levelSubjects as $levelSubject) {
                    $student_id = $student->id;
                    $level_subject_id = $levelSubject["id"];
                    $s1_marks = array_fill(0, $levelSubject["number_exams_in_first_semester"], "");
                    $s2_marks = array_fill(0, $levelSubject["number_exams_in_second_semester"], "");
                    Mark::create([
                        'year_id' => $current_year->id,
                        'level_subject_id' => $level_subject_id,
                        'student_id' => $student_id,
                        's1_marks' => $s1_marks,
                        's2_marks' =>  $s2_marks,
                    ]);
                }
            }
            $user->update([
                "email" => $data["email"],
                "username" => $user["username"],
                "password" => $user["password"],
                "birth_date" => $data["birth_date"],
                "role" => "student",
                "firstName" => $data["first_name"],
                "lastName" => $data["last_name"],
                "firstName_ar" => $data["arabic_first_name"] ?? null,
                "lastName_ar" => $data["arabic_last_name"] ?? null,
                "gender" => $data["gender"] ?? null,
                "lang" => $data["lang"] ?? null,
                "user_profile" => $img_name,
                "address" => $data["address"] ?? null,
                "phone" => $data["phone"] ?? null,
            ]);
            $full_student = Student::with("classe.level", "user")->where("id", $id)->firstOrFail();

            return response()->json([
                "status" => "success",
                "message" => "student updated successfully",
                "student" => $full_student
            ]);
        }
    }
    /**
     * upgrade the specified student.
     */
    public function upgrade(Request $request, string $id)
    {
        $data = $request->validate([
            "new_classe_id" => "exists:classes,id",
            "app_current_year" => "required|exists:years,id", // got from the cookies (selected year)
            "upgradeType" => "required|in:toNull,nextYear"
        ]);
        if ($data["upgradeType"] !== "toNull" && !$data["new_classe_id"]) {
            return response()->json([
                "status" => "fail",
                "message" => "please provide the new classe id"
            ], 400);
        }
        // get the global current year
        $current_year = Year::where("is_current", 1)->firstOrFail();

        // check if the student is in the app current year
        $student = Student::where("id", $id)->where("year_id", $data["app_current_year"])->firstOrFail();
        // check if the student have a classe
        if (!$student->classe_id) {
            return response()->json([
                "status" => "fail",
                "message" => "the student is not in a classe"
            ], 400);
        }
        // if the student is in the app current year then we can add him to the history
        $app_current_year = Year::where("id", $data["app_current_year"])->firstOrFail();

        $nextYear = Year::where('created_at', '>', $app_current_year->created_at)->orderBy('created_at', 'asc')->first();
        // check if there is a next year
        if (
            !$nextYear
        ) {
            return response()->json([
                "status" => "fail",
                "message" => "please create a new year first"
            ], 400);
        }
        StudentHistory::create([
            "classe_id" => $student->classe_id,
            "year_id" => $data["app_current_year"],
            "student_id" => $student->id,
            "user_id" => $student->user_id,
        ]);
        // after adding the student to the history we should remove him from the current year and give him the id of the next year
        /*  return  $app_current_year->created_at; */


        $student->update([
            "classe_id" => $data["upgradeType"] == "nextYear" ? $data["new_classe_id"] : null,
            "year_id" => $data["upgradeType"] == "nextYear" ? $nextYear->id : null
        ]);
        // after upgrading the student we should give him new marks based on his new classe (marks should be empty strings)
        if ($data["upgradeType"] == "nextYear") {
            // get the level of the classe
            $level = Classe::where("id", $data["new_classe_id"])->first()->level;
            // get the levelSubjects
            $levelSubjects = LevelSubject::where("level_id", $level->id)->get()->toArray();
            foreach ($levelSubjects as $levelSubject) {
                $student_id = $student->id;
                $level_subject_id = $levelSubject["id"];
                $s1_marks = array_fill(0, $levelSubject["number_exams_in_first_semester"], "");
                $s2_marks = array_fill(0, $levelSubject["number_exams_in_second_semester"], "");
                Mark::create([
                    'year_id' => $nextYear->id,
                    'level_subject_id' => $level_subject_id,
                    'student_id' => $student_id,
                    's1_marks' => $s1_marks,
                    's2_marks' =>  $s2_marks,
                ]);
            }
        }
        return response()->json([
            "status" => "success",
            "message" => "student upgraded successfully",
            "student" => $student
        ]);
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(Request $request, string $id)
    {
        $data = $request->validate([
            "delete_permanently" => "required|boolean",
            "current_year" => "required|exists:years,id" // got from the cookies (selected year)
        ]);
        $the_actual_current_year = Year::where("is_current", 1)->firstOrFail();
        // get the target student 
        $student = Student::where("id", $id)->firstOrFail();
        // if the student dont have a classe and the delete is not permanent then we cant delete it
        if (!$student->classe_id && !$data["delete_permanently"]) {
            return response()->json([
                "status" => "fail",
                "message" => "the student is not in a classe so try to delete it permanently"
            ], 400);
        }

        if ($the_actual_current_year->id == $data["current_year"] && !$data["delete_permanently"]) {
            // add the student to the history , later in the previous years we should fetch from both the history and the users table based on the year
            // check if the student has no history
            $student_history_ = StudentHistory::where("student_id", $id)->count();

            if (StudentHistory::where("student_id", $id)->count() == 0) {
                return response()->json([
                    "status" => "fail",
                    "message" => "this student has just created in the current year so you can't delete it to the history"
                ], 400);
            }



            StudentHistory::create([
                "classe_id" => $student->classe_id,
                "year_id" => $data["current_year"],
                "student_id" => $id,
            ]);
            // then remove its year to not be in the current year
            $student->update([
                "year_id" => null
            ]);
            return response()->json([
                "status" => "success",
                "message" => "student  still in the history"
            ]);
        } else if ($data["delete_permanently"]) {
            // remove the student permanently
            $student->delete();
            return response()->json([
                "status" => "success",
                "message" => "student deleted permanently"
            ]);
        } else {
            // you cant add a student to the history if we are not in current year
            return response()->json([
                "status" => "fail",
                "message" => "you cant delete a student to the history if we are not in current year"
            ], 400);
        }
    }
}
