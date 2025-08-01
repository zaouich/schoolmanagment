<?php

namespace App\Http\Middleware;

use App\Models\UserDepartment;
use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class DepartmentAuthorization
{
    /**
     * Handle an incoming request.
     *
     * @param  \Closure(\Illuminate\Http\Request): (\Symfony\Component\HttpFoundation\Response)  $next
     */
    public function handle(Request $request, Closure $next, $actionNumber): Response
    {
        // check if the user is admin 
        $authorized = false;
        // check if the user is student 

        if ($request->user()->role == "admin") {
            $authorized = true;
        } else if ($request->user()->role == "department") {
            // get the department of the user 
            $department = UserDepartment::where('user_id', $request->user()->id)->first();
            if ($department->permissions[$actionNumber]) {
                $authorized = true;
            }
            // the student can see his own marks 
        } else if (
            $request->user()->role == "student" &&
            $actionNumber == 20
        ) {
            $authorized = true;
        }


        if (!$authorized) {
            return response()->json(['message' => 'You are not authorized to create a new year.'], 400);
        }
        return $next($request);
    }
}
