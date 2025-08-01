<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Year extends Model
{
    use HasFactory;
    protected $fillable = [
        'name',
        'is_current',
    ];
    public function students()
    {
        return $this->hasMany(Student::class);
    }
    public function teachers()
    {
        return $this->hasMany(Teacher::class);
    }
    public function absences()
    {
        return $this->hasMany(Absence::class);
    }
    public function marks()
    {
        return $this->hasMany(Mark::class);
    }
}
