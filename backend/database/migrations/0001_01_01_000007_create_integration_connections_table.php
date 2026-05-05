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
        Schema::create('integration_connections', function (Blueprint $table) {
            $table->id();
            $table->string('name');
            $table->string('type', 50)->index(); // ebot, pms, ota, webhook
            $table->string('base_url')->nullable();
            $table->text('credentials_json')->nullable(); // encrypted
            $table->string('status', 20)->default('active')->index(); // active, inactive, error
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('integration_connections');
    }
};
