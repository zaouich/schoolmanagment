<?php

namespace App\Models;

use App\Models\User;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Factories\HasFactory;

class UserPost extends Model
{
    use HasFactory;

    protected $table = 'user_postes';

    protected $fillable = [
        'title',
        'content',
        'attached_file',
        'user_id',
        'type',
        'category',
        'permission',
        'year_id'
    ];

    public function user()
    {
        return $this->belongsTo(User::class, 'user_id');
    }

    public function year()
    {
        return $this->belongsTo(Year::class, 'year_id');
    }

}
