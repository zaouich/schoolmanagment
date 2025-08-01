<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Student extends Model
{
    use HasFactory;
    protected $fillable = ['classe_id', "user_id", "year_id"];
    public function classe()
    {
        return $this->belongsTo(Classe::class);
    }
    public function user()
    {
        return $this->belongsTo(User::class);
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
