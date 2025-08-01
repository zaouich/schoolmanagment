<?php

namespace App\Models;

use App\Models\Classe;
use App\Models\Teacher;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Factories\HasFactory;

class Absence extends Model
{
    use HasFactory;
    protected $fillable = [
        'classe_id',
        'student_id',
        'subject_id',
        'year_id',
        'teacher_id',
        'created_by',
        'date',
        'from',
        'to',
        'semester',
        'type',
        'is_justified',
        'comment'
    ];
    public function classe()
    {
        return $this->belongsTo(Classe::class);
    }
    public function student()
    {
        return $this->belongsTo(Student::class);
    }
    public function teacher()
    {
        return $this->belongsTo(Teacher::class);
    }
    public function user()
    {
        return $this->belongsTo(
            User::class,
            'created_by'
        );
    }
    public function subject()
    {
        return $this->belongsTo(Subject::class);
    }
    public function year()
    {
        return $this->belongsTo(Year::class);
    }
}
