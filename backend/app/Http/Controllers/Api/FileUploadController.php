<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;

class FileUploadController extends Controller
{
    public function uploadFotoAlat(Request $request)
    {
        $request->validate(['foto' => 'required|image|mimes:jpeg,png,jpg|max:2048']);
        if ($request->hasFile('foto')) {
            $path = $request->file('foto')->store('equipments', 'public');
            return response()->json(['status' => 'success', 'path' => $path]);
        }
    }

    public function uploadBerkas(Request $request)
    {
        $request->validate(['berkas' => 'required|file|mimes:jpeg,png,jpg,pdf|max:2048']);
        if ($request->hasFile('berkas')) {
            $path = $request->file('berkas')->store('permits', 'public');
            return response()->json(['status' => 'success', 'path' => $path]);
        }
    }
}