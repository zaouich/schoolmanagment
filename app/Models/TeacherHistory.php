<?php

namespace App\Models;

use App\Models\Teacher;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Factories\HasFactory;

class TeacherHistory extends Model
{
    use HasFactory;
    protected $fillable = ['teacher_id', 'subjects_id', 'classes_id', 'year_id'];
    protected $casts = [
        'subjects_id' => 'array',
        'classes_id' => 'array',
    ];
    protected $attributes = [
        'subjects_id' => '[]',
        'classes_id' => '[]',
    ];
    public function teacher()
    {
        return $this->belongsTo(Teacher::class);
    }
}
