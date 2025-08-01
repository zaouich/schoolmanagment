<?php

namespace App\Http\Controllers;

use App\Models\Mark;
use App\Models\User;
use App\Models\Year;
use App\Models\Classe;
use App\Models\Absence;
use App\Models\Student;
use App\Models\Teacher;
use App\Models\Guardian;
use App\Models\LevelSubject;
use Illuminate\Http\Request;
use App\Models\StudentHistory;
use App\Models\TeacherHistory;
use App\Models\StudentGuardian;

class UserController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index(Request $request)
    {
        $app_year = $request->query("app_year");
        $current_year = Year::where("is_current", 1)->first();
        if (!$app_year) {
            return response()->json(["message" => "year is required"], 400);
        } else {
            // check if the year is valid
            $year = Year::where("id", $app_year)->first();
            if (!$year) {
                return response()->json(["message" => "year is not valid"], 400);
            }
        }
        // parent can see his children + his children marks + his children absences + his children classe + his children level

        // get the user role
        $user = $request->user();
        $role = $user->role;
        // if student
        // student can see him self + his marks + his absences + his parents + his classe + his level + his subjects
        if ($role == 'admin') {
            $admin = User::where("id", $user->id)->first();
            return response()->json(["admin" => $admin], 200);
        }

        if ($role == "student") {
            // get the student id
            $student = Student::where("user_id", $user->id)->first();
            $student_data = $student;
            if ($app_year != $current_year->id) {
                // get infos from history

                $student_ = StudentHistory::with("classe.level")->where("student_id", $student->id)->where("year_id", $app_year)->first();
                $student_data = $student_;
            } else {
                $subjects = LevelSubject::with("subject")->where("level_id", $student->classe->level->id)->get()->pluck('subject');
            }
            // get the subjects from the level
            $subjects = LevelSubject::with("subject")->where("level_id", $student_data->classe->level->id)->get()->pluck('subject');
            // getting the coefficient and the number of exams for each subject
            foreach ($subjects as $subject) {
                $subject->coefficient = LevelSubject::where("level_id", $student_data->classe->level->id)->where("subject_id", $subject->id)->first()->coefficient;
                $subject->number_of_exams_in_first_semester = LevelSubject::where("level_id", $student_data->classe->level->id)->where("subject_id", $subject->id)->first()->number_exams_in_first_semester;
                $subject->number_of_exams_in_second_semester = LevelSubject::where("level_id", $student_data->classe->level->id)->where("subject_id", $subject->id)->first()->number_exams_in_second_semester;
            }
            $student_guardians = StudentGuardian::with("guardian")->where("student_id", $student->id)->get()->pluck('guardian');
            $marks = Mark::where("student_id", $student->id)->where("year_id", $app_year)->get();
            $absences = Absence::where("student_id", $student->id)->where("year_id", $app_year)->get();
            return response()->json(["student" => $student_data, "subjects" => $subjects, "guardians" => $student_guardians, "marks" => $marks, "absences" => $absences], 200);
        }
        // if guardian

        else if ($role == "guardian") {
            // get guardian from user
            $guardian = Guardian::where("user_id", $user->id)->first();
            $students_as_users = StudentGuardian::with("student.user")->where("guardian_id", $guardian->id)->get()->pluck("student.user");
            // same previous code for student but for each student
            $guardian_children = [];
            foreach ($students_as_users as $user) {
                $student = Student::where("user_id", $user->id)->first();
                $student_data = $student;
                if ($app_year != $current_year->id) {
                    // get infos from history

                    $student_ = StudentHistory::with("classe.level")->where("student_id", $student->id)->where("year_id", $app_year)->first();
                    $student_data = $student_;
                } else {
                    $subjects = LevelSubject::with("subject")->where("level_id", $student->classe->level->id)->get()->pluck('subject');
                }
                // get the subjects from the level
                $subjects = LevelSubject::with("subject")->where("level_id", $student_data->classe->level->id)->get()->pluck('subject');
                $student_guardians = StudentGuardian::with("guardian")->where("student_id", $student->id)->get()->pluck('guardian');
                $marks = Mark::where("student_id", $student->id)->where("year_id", $app_year)->get();
                $absences = Absence::where("student_id", $student->id)->where("year_id", $app_year)->get();
                $guardian_children[] = ["student" => $student_data, "subjects" => $subjects, "guardians" => $student_guardians, "marks" => $marks, "absences" => $absences];
            }
            return response()->json(["children" => $guardian_children], 200);
        }

        // if teacher
        // teacher can see all students in his classes + his students marks + his students absences + his students parents + subject in each classe
        else if ($role == "teacher") {
            // if the current year is not the app year we get teacher from history with the classe and the students that was in the classe
            $teacher = null;
            $teacher_students = null;
            $teacher_students_marks = null;
            $teacher_students_absences = null;
            $teacher_students_parents = null;
            if ($current_year->id != $app_year) {
                $teacher_from_user = Teacher::where("user_id", $user->id)->first();
                $teacher = TeacherHistory::where("teacher_id", $teacher_from_user->id)->first();
                // get the students that was in each classe
                $teacher_students = [];
                foreach ($teacher->classes_id as $classe_id) {
                    $classe = Classe::where("id", $classe_id)->first();
                    $students = StudentHistory::where("classe_id", $classe_id)->where("year_id", $app_year)->get();
                    $teacher_students[] = ["classe" => $classe, "students" => $students];
                }
                // get marks and absences for each student in the classe from the history
                $teacher_students_marks = [];
                $teacher_students_absences = [];
                $teacher_students_parents = [];
                foreach ($teacher_students as $classe) {
                    foreach ($classe["students"] as $student) {
                        $marks = Mark::where("student_id", $student->id)->where("year_id", $app_year)->get();
                        $absences = Absence::where("student_id", $student->id)->where("year_id", $app_year)->get();
                        $guardians = StudentGuardian::with("guardian")->where("student_id", $student->id)->get()->pluck('guardian');
                        $teacher_students_marks[] = ["student" => $student, "marks" => $marks];
                        $teacher_students_absences[] = ["student" => $student, "absences" => $absences];
                        $teacher_students_parents[] = ["student" => $student, "guardians" => $guardians];
                    }
                }
                return response()->json(["teacher" => $teacher, "students" => $teacher_students, "marks" => $teacher_students_marks, "absences" => $teacher_students_absences, "parents" => $teacher_students_parents], 200);
            } else {
            };
        }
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
