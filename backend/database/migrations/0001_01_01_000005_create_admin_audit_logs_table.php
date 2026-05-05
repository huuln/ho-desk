<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('admin_audit_logs', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->nullable()->constrained()->onDelete('set null');
            $table->string('action', 50)->index(); // create, update, delete, check_in, check_out, cancel, etc.
            $table->string('entity', 50)->index(); // hotels, bookings, customers, rooms, etc.
            $table->unsignedBigInteger('entity_id')->nullable()->index();
            $table->jsonb('before_json')->nullable();
            $table->jsonb('after_json')->nullable();
            $table->jsonb('meta_json')->nullable(); // request_id, ebot_path, status_code, hotel_context
            $table->string('ip', 45)->nullable();
            $table->text('user_agent')->nullable();
            $table->timestamp('created_at')->useCurrent();

            $table->index(['entity', 'entity_id']);
            $table->index(['user_id', 'created_at']);
            $table->index('created_at');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('admin_audit_logs');
    }
};
