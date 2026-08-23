<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Seller;
use Illuminate\Support\Facades\Storage;
use Symfony\Component\HttpFoundation\StreamedResponse;

class SellerMediaController extends Controller
{
    public function show(Seller $seller, string $type): StreamedResponse
    {
        abort_unless(in_array($type, ['avatar', 'banner'], true), 404);

        $path = $type === 'avatar' ? $seller->avatar_path : $seller->banner_image_path;
        abort_unless($path && Storage::disk('public')->exists($path), 404);

        return Storage::disk('public')->response($path, null, [
            'Cache-Control' => 'public, max-age=3600',
        ]);
    }
}
