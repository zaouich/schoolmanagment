<?php

namespace App\Http\Controllers;

use App\Models\Category;
use Illuminate\Http\Request;

class CategoryController extends Controller
{
    public function index()
    {
        $categories = Category::all()->pluck('name');
        return response()->json($categories);
    }
    public function store()
    {
        $data = request()->validate([
            "name" => "required|min:3|max:40|unique:categories,name",
        ]);
        $category = Category::create($data);
        return response()->json([
            'message' => 'Category created successfully',
            'category' => $category,
        ], 201);
    }
}
