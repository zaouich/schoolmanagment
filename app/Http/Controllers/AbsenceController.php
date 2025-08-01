<?php

namespace App\Http\Controllers;

use App\Models\Absence;
use App\Models\Student;
use App\Models\Year;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class AbsenceController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function getStudentsAbsences(Request $request, string $student_id)
    {

        if (
            $request->query('year_id') == null || $request->query('semester') == null
        ) {
            return response()->json(["error" => "year_id and semester are required"], 400);
        }
        // check if the student exist
        $student = Student::where("id", $student_id)->firstOrFail();
        $student_absences = Absence::where("student_id", $student_id)
            ->where("year_id", $request->query('year_id'))
            ->where("semester", $request->query('semester'))
            ->get();

        return response()->json($student_absences);
    }
    public function index(Request $request)
    {
        $student_absences = Absence::with("classe")
            ->where("year_id", $request->query('year_id'))
            ->orderBy('date')
            ->orderBy('semester')
            ->get();

        $grouped_absences = [];

        foreach ($student_absences as $absence) {
            $key = $absence->classe->name . '-' . $absence->date . '-' . $absence->semester;

            if (!array_key_exists($key, $grouped_absences)) {
                $grouped_absences[$key] = [
                    'id' => count($grouped_absences),
                    'class' => $absence->classe->name,
                    'date' => $absence->date,
                    'semester' => $absence->semester,
                    'noAbsences' => 0,
                    'absences' => [],
                ];
            }

            $grouped_absences[$key]['noAbsences']++;
            $grouped_absences[$key]['absences'][] = $absence;
        }

        $grouped_absences = array_values($grouped_absences);

        return response()->json($grouped_absences);
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request)
    {
        $request->validate([
            'classe_id' => 'required',
            'student_id' => 'required',
            'date' => [
                'required',
                Rule::unique('absences')->where(function ($query) use ($request) {
                    return $query->where('classe_id', $request->classe_id)
                        ->where('student_id', $request->student_id)
                        ->where('date', $request->date)
                        ->where(function ($query) use ($request) {
                            $query->where('from', '<=', $request->to)
                                ->where('to', '>=', $request->from);
                        });
                }),
            ],
            'from' => 'required|date_format:H:i',
            'to' => 'required|date_format:H:i|after:from',
        ]);

        $data = $request->validate([
            "classe_id" => "required|exists:classes,id",
            "student_id" => "required|exists:students,id",
            "subject_id" => "required|exists:subjects,id",
            "year_id" => "required|exists:years,id",
            "teacher_id" => "required|exists:teachers,id",
            "created_by" => "required|exists:users,id",
            "date" => "required|date",
            "from" => "required|date_format:H:i",
            "to" => "required|date_format:H:i",
            "semester" => "required|integer",
            "type" => "required|string",
            "is_justified" => "required|boolean",
            "comment" => "nullable|string",
        ]);
        $current_year = Year::where("is_current", true)->firstOrFail();
        if ($current_year->id != $request->year_id) {
            return response()->json(["error" => "You can't add absence to another year"], 400);
        }
        $absence = Absence::create([
            "classe_id" => $data['classe_id'],
            "student_id" => $data["student_id"],
            "subject_id" => $data["subject_id"],
            "year_id" => $data["year_id"],
            "teacher_id" => $data["teacher_id"],
            "created_by" => $data["created_by"],
            "date" => $data["date"],
            "from" => $data["from"],
            "to" => $data["to"],
            "semester" => $data["semester"],
            "type" => $data["type"],
            "is_justified" => $data["is_justified"],
            'comment' => $data['comment'] ?? "",
        ]);

        $absence->load('classe');

        return response()->json($absence);
    }

    /**
     * Display the specified resource.
     */
    public function show(Request $request)
    {
        $classeId = $request->input('classe');
        $date = $request->input('date');
        $semester = $request->input('semester');

        $studentAbsences = Absence::with("classe", "student.user", 'subject', "teacher")
            ->where("year_id", $request->query('year_id'))
            ->where("classe_id", $classeId)
            ->where("date", $date)
            ->where("semester", $semester)
            ->orderBy('date')
            ->orderBy('semester')
            ->get();

        if ($studentAbsences->isEmpty()) {
            return response()->json(['error' => 'Grouped absence not found'], 404);
        }

        $groupedAbsences = [
            'classe_id' => $classeId,
            'date' => $date,
            'semester' => $semester,
            'noAbsences' => $studentAbsences->count(),
            'absences' => $studentAbsences,
        ];

        return response()->json($groupedAbsences);
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, $id)
    {
        $request->validate([
            'type' => [
                'required',
                Rule::in(['absence', 'delay']),
            ],
            'is_justified' => 'required|boolean',
            'from' => 'required|date_format:H:i:s',
            'to' => 'required|date_format:H:i:s',
            'subject_id' => 'required|exists:subjects,id',
        ]);
        
        $absence = Absence::find($id);

        if (!$absence) {
            return response()->json(['message' => 'Absence not found'], 404);
        }

        $absence->type = $request->input('type');
        $absence->is_justified = $request->input('is_justified');
        $absence->from = $request->input('from');
        $absence->to = $request->input('to');
        $absence->subject_id = $request->input('subject_id');


        $absence->save();

        return response()->json($absence);
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy($id)
    {
        $absence = Absence::find($id);

        if (!$absence) {
            return response()->json(['message' => 'Absence not found'], 404);
        }

        $absence->delete();

        return response()->json(['message' => 'Absence deleted successfully']);
    }
}
