<?php

namespace App\Http\Controllers;

use App\Models\Student;
use App\Models\Teacher;
use App\Models\UserDepartment;
use App\Models\Year;
use Exception;
use Illuminate\Database\QueryException;
use Illuminate\Http\Request;

class YearController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index(Request $request)
    {
        $current = $request->query('current');

        $years = Year::query();
        
        if ($current) {
            $years->where('is_current', $current);
        }

        $years = $years->get();
        return response()->json($years);
    }

    /**
     * Show the form for creating a new resource.
     */

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request)
    {

        $data = request()->validate([
            'name' => ['required', 'unique:years', 'regex:/^\d{4}-\d{4}$/'],
        ]);

        $currentYear = Year::where('is_current', 1)->first();

        // If there is a current year, check if all students and teachers are upgraded
        if ($currentYear) {
            $hasTeachers = Teacher::exists();
            $hasStudents = Student::exists();

            if (!$hasTeachers || !$hasStudents) {
                return response()->json(['message' => 'You must add at least one teacher and one student before creating a new year.'], 400);
            }

            $teachersPendingUpgrade = Teacher::where('year_id', '<', $currentYear->id)->exists();
            $studentsPendingUpgrade = Student::where('year_id', '<', $currentYear->id)->exists();

            if ($teachersPendingUpgrade || $studentsPendingUpgrade) {
                return response()->json(['message' => 'Cannot create a new year until all teachers and students are upgraded for the current year.'], 400);
            }
        }

        $year = Year::create([
            'name' => $data['name'],
            'is_current' => true,
        ]);

        // If there was a current year, set its is_current field to false
        if ($currentYear) {
            $currentYear->update([
                'is_current' => false,
            ]);
        }

        return response()->json($year);
    }

    /**
     * Display the specified resource.
     */
    public function show(Year $year)
    {
        //
    }

    /**
     * Show the form for editing the specified resource.
     */
    public function edit(Year $year)
    {
        //
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(string $id)
    {
        $data = request()->validate([
            'name' => ['required', 'unique:years,name,' . $id, 'regex:/^\d{4}-\d{4}$/'],
        ]);
        // check the year doesnt have any childs
        $year = Year::where('id', $id)->firstOrFail();
        if ($year->students->count() > 0 || $year->teachers->count() > 0) {
            return response()->json([
                'message' => 'Year not updated, because it is used in another table',
            ], 400);
        }
        $year->update([
            'name' => $data['name'],
        ]);
        return response()->json($year);
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(string $id)
    {
        try {
            $year = Year::where("id", $id)->firstOrFail();
            $year->delete();
            return response()->json([
                'message' => 'Year deleted successfully',
            ]);
        } catch (QueryException $th) {
            if ($th->getCode() == 23000) {
                return response()->json([
                    'message' => 'Year not deleted, because it is used in another table',
                ], 400);
            }
        }
    }
}
