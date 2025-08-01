<?php

namespace App\Models;

use App\Models\User;
use App\Models\Year;
use App\Models\Classe;
use App\Models\Subject;
use App\Models\TeacherHistory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Database\Eloquent\Factories\HasFactory;

class Teacher extends Model
{
    use HasFactory;
    use SoftDeletes;

    protected $fillable = [
        'user_id',
        'year_id',
    ];
    public function user()
    {
        return $this->belongsTo(User::class);
    }
    public function year()
    {
        return $this->belongsTo(Year::class);
    }
    public function teacher_classes()
    {
        return $this->belongsToMany(Classe::class, 'teacher_classes', 'teacher_id', 'classe_id');
    }

    public function teacher_subjects()
    {
        return $this->belongsToMany(Subject::class, 'teacher_subjects', 'teacher_id', 'subject_id');
    }

    public function history()
    {
        return $this->hasMany(TeacherHistory::class, 'teacher_id');
    }
}
