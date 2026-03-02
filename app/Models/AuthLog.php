<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class AuthLog extends Model
{
    protected $fillable = [
        'utilisateur_id',
        'action',
        'status',
        'ip_address',
    ];
}
