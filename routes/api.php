<?php

use App\Http\Controllers\AbsenceController;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\CategoryController;
use App\Http\Controllers\ClasseController;
use App\Http\Controllers\GuardianController;
use App\Http\Controllers\LevelController;
use App\Http\Controllers\LevelSubjectController;
use App\Http\Controllers\MarkController;
use App\Http\Controllers\StudentController;
use App\Http\Controllers\StudentGuardianController;
use App\Http\Controllers\SubjectController;
use App\Http\Controllers\TeacherController;
use App\Http\Controllers\UserController;
use App\Http\Controllers\UserDepartmentController;
use App\Http\Controllers\UserPostController;
use App\Http\Controllers\YearController;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

/*
|--------------------------------------------------------------------------
| API Routes
|--------------------------------------------------------------------------
|
| Here is where you can register API routes for your application. These
| routes are loaded by the RouteServiceProvider and all of them will
| be assigned to the "api" middleware group. Make something great!
|
 */

Route::post("/users/admin", [AuthController::class, "create_app_admin"]); // create an app admin just for development
Route::post("/users/login", [AuthController::class, "login"]); //login
Route::get("/checkLogin", [AuthController::class, "check_login"])->middleware('auth:sanctum');

Route::middleware(['auth:sanctum'])->group(function () {
    Route::post("/guardians", [GuardianController::class, "store"])->middleware("authorization:8");
    Route::post("/students/{student_id}/guardian/{guardian_id}", [StudentGuardianController::class, "assignGuardian"])->middleware("authorization:9");
    Route::delete("/students/{student_id}/guardian/{guardian_id}", [StudentGuardianController::class, "removeGuardian"])->middleware("authorization:11");

    Route::post("/checkCurrentYear", [AuthController::class, "checkCurrentYear"]);

    Route::get("/users", [UserController::class, "index"]);

    Route::get("/students", [StudentController::class, "index"])->middleware("authorization:0");
    Route::post("/students", [StudentController::class, "store"])->middleware("authorization:1"); // 
    Route::delete("/students/{id}", [StudentController::class, "destroy"])->middleware("authorization:3");
    Route::put("/students/{id}", [StudentController::class, "update"])->middleware("authorization:2");
    Route::patch("/students/{id}", [StudentController::class, "upgrade"])->middleware("authorization:2");

    // get student absences
    Route::get("/students/{student_id}/absences", [AbsenceController::class, "getStudentsAbsences"])->middleware("department:32"); // student , parent
    Route::post("/absences", [AbsenceController::class, "store"])->middleware("authorization:33");  // teacher  
    Route::put("/absences/{id}", [AbsenceController::class, "update"])->middleware("authorization:34"); // teacher  
    // delete absences 
    Route::get("/years", [YearController::class, "index"]);
    Route::post("/years", [YearController::class, "store"])->middleware("authorization:29");
    Route::put("/years/{id}", [YearController::class, "update"])->middleware("authorization:30");
    Route::delete("/years/{id}", [YearController::class, "destroy"])->middleware("authorization:31");

    Route::get("/levels", [LevelController::class, "index"])->middleware("authorization:16"); // teacher
    Route::get("/levelsSubjects", [LevelSubjectController::class, "index"])->middleware("authorization:16"); // teacher
    Route::post("/levels", [LevelController::class, "store"])->middleware("authorization:17");
    Route::put("/levels/{id}", [LevelController::class, "update"])->middleware("authorization:18");
    Route::delete("/levels/{id}", [LevelController::class, "destroy"])->middleware("authorization:19");
    Route::post("/categories", [CategoryController::class, "store"])->middleware("authorization:17");
    Route::get("/categories", [CategoryController::class, "index"])->middleware("authorization:16");

    Route::get("/classes", [ClasseController::class, "index"])->middleware("authorization:12"); // teacher ,student his own classe
    Route::post("/classes", [ClasseController::class, "store"])->middleware("authorization:13");
    Route::put("/classes/{id}", [ClasseController::class, "update"])->middleware("authorization:14");
    Route::delete("/classes/{id}", [ClasseController::class, "destroy"])->middleware("authorization:15");
    Route::get("/classes/{id}/studentsHistory", [ClasseController::class, "getStudentsWasInClasse"])->middleware("authorization:12"); // get students that was in the classe

    Route::get("/subjects", [SubjectController::class, "index"])->middleware("authorization:24"); // teacher , student
    Route::post("/subjects", [SubjectController::class, "store"])->middleware("authorization:25");
    Route::put("/subjects/{id}", [SubjectController::class, "update"])->middleware("authorization:26");
    Route::delete("/subjects/{id}", [SubjectController::class, "destroy"])->middleware("authorization:27");

    Route::post("/levelsSubjects", [LevelSubjectController::class, "assignSubjectToLevel"]); // 
    Route::delete("/levelsSubjects", [LevelSubjectController::class, "removeSignedSubjectsFromLevel"]);

    Route::get("/teachers", [TeacherController::class, "index"])->middleware("authorization:4");  // teacher , student
    Route::put("/upgrade-teacher/{id}", [TeacherController::class, "upgradeTeacher"])->middleware("authorization:6");
    Route::put("/dropout-teacher/{id}", [TeacherController::class, "dropOutTeacher"])->middleware("authorization:7");
    Route::get("/teachers/{id}", [TeacherController::class, "show"])->middleware("authorization:4");
    Route::post("/teachers", [TeacherController::class, "store"])->middleware("authorization:5");
    Route::put("/teachers/{id}", [TeacherController::class, "update"])->middleware("authorization:6");
    Route::delete("/teachers/{id}", [TeacherController::class, "delete"])->middleware("authorization:7");
    Route::delete("/teachers/force-delete/{id}", [TeacherController::class, "forceDelete"])->middleware("authorization:7");

    Route::get("/trash-teachers", [TeacherController::class, "getTrashTeachers"])->middleware("authorization:7"); // who have all the permissions 
    Route::put("/teachers/{id}/restore", [TeacherController::class, "restore"])->middleware("authorization:7");  // who have all the permissions 


    Route::get("/studentMarks", [MarkController::class, "getStudentsMarks"])->middleware("authorization:20"); // student , parents , teacher 

    Route::get("/studentLevelAndExams", [MarkController::class, "get_level_of_student_and_exams_in_each_semester"])->middleware("authorization:20");  // student , parents , teacher 
    Route::post("/studentMarks", [MarkController::class, "store"])->middleware("authorization:21"); // teacher



    Route::get("/students/{student_id}/guardians", [StudentGuardianController::class, "getStudentGuardians"])->middleware("authorization:8"); // teacher , student 
    Route::get("/guardians/{guardian_id}/students", [StudentGuardianController::class, "getGuardianStudents"])->middleware("authorization:8"); // parent 

    Route::get("/user-departments", [UserDepartmentController::class, "index"]);
    Route::post("/user-departments", [UserDepartmentController::class, "store"]);
    Route::put("/user-departments/{id}", [UserDepartmentController::class, "update"]);
    Route::delete("/user-departments/{id}", [UserDepartmentController::class, "destroy"]);
    Route::get("/user-departments/{id}", [UserDepartmentController::class, "show"]);
    Route::put("/permestions/{id}", [UserDepartmentController::class, "updatePermestion"]);


    // Route::post("/posts", [UserPostController::class, "store"]);
    // Route::put("/posts/{id}", [UserPostController::class, "update"]);
    // Route::get("/posts", [UserPostController::class, "index"]);
    // Route::get("/posts/{id}", [UserPostController::class, "show"]);

});

Route::get("/posts", [UserPostController::class, "index"]);
Route::post("/posts", [UserPostController::class, "store"]);
Route::get("/students", [StudentController::class, "index"]);
Route::get("/classes", [ClasseController::class, "index"]);
Route::get("/years", [YearController::class, "index"]);
Route::get("/subjects", [SubjectController::class, "index"]);
Route::get("/teachers", [TeacherController::class, "index"]);
Route::post("/absences", [AbsenceController::class, "store"]);

Route::get("/absences", [AbsenceController::class, "index"]);
Route::get("/absencess", [AbsenceController::class, "show"]);

Route::delete("/absences/{id}", [AbsenceController::class, "destroy"]);
Route::put("/absences/{id}", [AbsenceController::class, "update"]);
Route::delete("/teachers", [TeacherController::class, "delete_many_Teachers"]);
Route::put("/upgrade-teacher/{id}", [TeacherController::class, "upgradeTeacher"]);

Route::middleware('auth:sanctum')->get('/user', function (Request $request) {
    return $request->user();
});
