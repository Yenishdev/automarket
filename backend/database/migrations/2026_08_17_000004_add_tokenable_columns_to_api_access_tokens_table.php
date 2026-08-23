<?php

use App\Models\Seller;
use App\Models\User;
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('api_access_tokens', function (Blueprint $table): void {
            $table->nullableMorphs('tokenable');
        });

        $userRoles = DB::table('users')->pluck('role', 'id');

        DB::table('api_access_tokens')
            ->orderBy('id')
            ->chunkById(100, function ($tokens) use ($userRoles): void {
                foreach ($tokens as $token) {
                    $role = $userRoles[$token->user_id] ?? null;

                    if ($role === 'seller') {
                        DB::table('api_access_tokens')
                            ->where('id', $token->id)
                            ->update([
                                'tokenable_type' => Seller::class,
                                'tokenable_id' => $token->user_id,
                            ]);

                        continue;
                    }

                    DB::table('api_access_tokens')
                        ->where('id', $token->id)
                        ->update([
                            'tokenable_type' => User::class,
                            'tokenable_id' => $token->user_id,
                        ]);
                }
            });
    }

    public function down(): void
    {
        Schema::table('api_access_tokens', function (Blueprint $table): void {
            $table->dropMorphs('tokenable');
        });
    }
};
