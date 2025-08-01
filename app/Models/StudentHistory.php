<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class StudentHistory extends Model
{
    use HasFactory;
    protected $fillable = ['classe_id', "student_id", "year_id"];

    public function year()
    {
        return $this->belongsTo(Year::class);
    }

    public function student()
    {
        return $this->belongsTo(Student::class);
    }
    public function classe()
    {
        return $this->belongsTo(Classe::class);
    }
}
