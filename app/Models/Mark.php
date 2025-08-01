<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Mark extends Model
{
    use HasFactory;
    protected $fillable = [
        'student_id',
        'year_id',
        'level_subject_id',
        's1_marks',
        's2_marks',
    ];
    protected $casts = [
        's1_marks' => 'array',
        's2_marks' => 'array',
    ];

    public function student()
    {
        return $this->belongsTo(Student::class);
    }
    public function year()
    {
        return $this->belongsTo(Year::class);
    }
    public function level_subjects()
    {
        return $this->belongsTo(LevelSubject::class);
    }
}
