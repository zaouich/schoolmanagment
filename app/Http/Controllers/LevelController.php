<?php

namespace App\Http\Controllers;

use App\Models\Classe;
use App\Models\Level;
use App\Models\LevelSubject;
use Illuminate\Http\Request;

class LevelController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index()
    {
        $levels = Level::with("classes")->get();
        return response()->json($levels);
    }


    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request)
    {
        $data = request()->validate([
            'name' => ['required', 'unique:levels'],
            'category' => 'required|exists:categories,name',
        ]);

        $level = Level::create([
            'name' => $data['name'],
            'category' => $data['category'],
        ]);

        return response()->json($level);
    }

    /**
     * Display the specified resource.
     */
    public function show(Level $level)
    {
        //
    }

    /**
     * Show the form for editing the specified resource.
     */
    public function edit(string $id)
    {
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, string $id)
    {
        $levelSubject = LevelSubject::where("level_id", $id)->count();
        $classe = Classe::where("level_id", $id)->count();
        if ($levelSubject > 0 || $classe > 0) {
            return response()->json(['success' => false, 'message' => "you cant update this level because it has classes or subjects"], 400);
        }
        $data = $request->validate([
            "name" => "required|unique:levels,name," . $id,
            'category' => 'required',
        ]);
        $level = Level::where("id", $id)->firstOrFail();
        $level->update([
            "name" => $data["name"],
            "category" => $data["category"],
        ]);
        return response()->json(['success' => true, 'level' => $level]);
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(string $id)
    {
        $levelSubject = LevelSubject::where("level_id", $id)->count();
        $classe = Classe::where("level_id", $id)->count();
        if ($levelSubject > 0 || $classe > 0) {
            return response()->json(['fail' => false, 'message' => "you cant delete this level because it has classes or subjects"], 400);
        };
        $level = Level::where("id", $id)->firstOrFail();
        $level->delete();
    }
}
