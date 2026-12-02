<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('tickets', function (Blueprint $table) {
            $table->timestamp('bot_confirm_requested_at')->nullable();
            $table->timestamp('whatsapp_confirmed_at')->nullable();
            $table->timestamp('admin_approved_at')->nullable();
        });
    }

    public function down(): void
    {
        Schema::table('tickets', function (Blueprint $table) {
            $table->dropColumn([
                'bot_confirm_requested_at',
                'whatsapp_confirmed_at',
                'admin_approved_at',
            ]);
        });
    }
};
