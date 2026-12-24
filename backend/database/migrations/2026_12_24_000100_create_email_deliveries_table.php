<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('emails', function (Blueprint $table): void {
            $table->unsignedInteger('revision')->default(1);
            $table->timestamp('delivery_finished_at')->nullable();
        });

        Schema::create('email_deliveries', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('email_id')->constrained()->cascadeOnDelete();
            $table->foreignId('subscriber_id')->nullable()->constrained()->nullOnDelete();
            $table->string('status')->default('pending');
            $table->timestamp('attempted_at')->nullable();
            $table->string('error', 500)->nullable();
            $table->timestamps();

            $table->unique(['email_id', 'subscriber_id']);
            $table->index(['email_id', 'status']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('email_deliveries');

        Schema::table('emails', function (Blueprint $table): void {
            $table->dropColumn(['revision', 'delivery_finished_at']);
        });
    }
};
