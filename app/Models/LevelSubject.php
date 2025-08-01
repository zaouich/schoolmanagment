<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class LevelSubject extends Model
{
    use HasFactory;
    protected $fillable = [
        'level_id',
        'subject_id',
        "number_of_hours",
        "coefficient",
        "number_of_hours",
        "number_exams_in_first_semester",
        "number_exams_in_second_semester",
    ];
    public function level()
    {
        return $this->belongsTo(Level::class);
    }

    public function subject()
    {
        return $this->belongsTo(Subject::class);
    }
    public function marks()
    {
        return $this->hasMany(Mark::class);
    }
}
