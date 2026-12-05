<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('program_sessions', function (Blueprint $table) {
            $table->string('speaker_profession')->nullable();
            $table->string('speaker_achievement')->nullable();
            $table->unsignedTinyInteger('speaker_experience_years')->nullable();
            $table->json('speaker_career')->nullable();
        });
    }

    public function down(): void
    {
        Schema::table('program_sessions', function (Blueprint $table) {
            $table->dropColumn([
                'speaker_profession',
                'speaker_achievement',
                'speaker_experience_years',
                'speaker_career',
            ]);
        });
    }
};
