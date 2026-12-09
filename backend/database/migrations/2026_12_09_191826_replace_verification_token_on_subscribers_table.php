<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('subscribers', function (Blueprint $table): void {
            $table->dropUnique(['verification_token']);
            $table->dropColumn('verification_token');
        });

        Schema::table('subscribers', function (Blueprint $table): void {
            $table->string('confirmation_token_hash', 64)->nullable()->unique()->after('email_verified_at');
            $table->timestamp('confirmation_sent_at')->nullable()->after('confirmation_token_hash');
        });
    }

    public function down(): void
    {
        Schema::table('subscribers', function (Blueprint $table): void {
            $table->dropUnique(['confirmation_token_hash']);
            $table->dropColumn(['confirmation_token_hash', 'confirmation_sent_at']);
        });

        Schema::table('subscribers', function (Blueprint $table): void {
            $table->string('verification_token', 64)->nullable()->unique()->after('email_verified_at');
        });
    }
};
