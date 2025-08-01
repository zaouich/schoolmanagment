<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Subject extends Model
{
    use HasFactory;
    protected $fillable = [
        'name',
    ];
    public function absences()
    {
        return $this->hasMany(Absence::class);
    }
    public function levels()
    {
        return $this->hasManyThrough(
            Level::class,
            LevelSubject::class,
            'subject_id', // Foreign key on LevelSubject table...
            'id', // Foreign key on Level table...
            'id', // Local key on Subject table...
            'level_id' // Local key on LevelSubject table...
        );
    }
    public function levelSubjects()
    {
        return $this->hasMany(LevelSubject::class, 'subject_id');
    }
}
