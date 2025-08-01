<?php

namespace App\Http\Controllers;

use App\Models\Classe;
use App\Models\Student;
use App\Models\StudentHistory;
use App\Models\TeacherClasse;
use Illuminate\Database\QueryException;
use Illuminate\Http\Request;

class ClasseController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index()
    {
        $classes = Classe::with('level', 'students.user')->get();
        return response()->json($classes);
    }


    public function getStudentsWasInClasse(Request $request, string $id)
    {
        // get the year from the query string
        $year_id = $request->query('year_id');

        $students = StudentHistory::with('student.user')->where('classe_id', $id)

            ->where("year_id", $year_id)
            ->get();
        return response()->json($students);
    }
    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request)
    {
        $request->validate([
            'name' => 'required|string',
            'level_id' => 'exists:levels,id',
        ]);

        try {
            $classe = new Classe();
            $classe->name = $request->input('name');
            $classe->level_id = $request->input('level_id');
            $classe->save();
            $fullClasse = Classe::with("level")->where('id', $classe->id)->firstOrFail();
            return response()->json(['success' => true, 'classe' => $fullClasse]);
        } catch (QueryException $e) {
            if ($e->errorInfo[1] == 1062) {
                return response()->json(['message' => "the class name already exists in the level"], 400);;
            }
        };
    }



    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, string $id)
    {
        $students = Student::where('classe_id', $id)->count();
        $teacher_classe = TeacherClasse::where('classe_id', $id)->count();
        if ($students > 0 || $teacher_classe > 0) {
            return response()->json(['message' => "you can't update this classe because it has students or teachers"], 400);
        }
        $data = $request->validate([
            'name' => 'required|string',
            'level_id' => 'exists:levels,id',
        ]);
        $classe = Classe::with("level")->where('id', $id)->firstOrFail();
        $classe->update([
            "name" => $data["name"],
            "level_id" => isset($data["level_id"]) ? $data["level_id"] : null,
        ]);
        return response()->json(['success' => true, 'classe' => $classe]);
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(string $id)
    {
        try {
            $classe = Classe::where("id", $id)->firstOrFail();
            $classe->delete();
            return response()->json([
                'message' => 'Year deleted successfully',
            ]);
        } catch (QueryException $th) {
            if ($th->getCode() == 23000) {
                return response()->json([
                    'message' => 'Classe not deleted, because it is used in another table',
                ], 400);
            }
        }
    }
}
