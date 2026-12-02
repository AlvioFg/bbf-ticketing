<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('events', function (Blueprint $table) {
            $table->id();
            $table->string('slug')->unique();
            $table->string('name');
            $table->string('tagline')->nullable();
            $table->date('event_date');
            $table->string('venue')->nullable();
            $table->timestamps();
        });

        Schema::create('program_sessions', function (Blueprint $table) {
            $table->id();
            $table->foreignId('event_id')->constrained()->cascadeOnDelete();
            $table->string('title');
            $table->string('speaker_name');
            $table->text('speaker_bio')->nullable();
            $table->string('poster_url')->nullable();
            $table->unsignedTinyInteger('session_number');
            $table->time('starts_at');
            $table->time('ends_at')->nullable();
            $table->unsignedSmallInteger('capacity');
            $table->timestamps();
        });

        Schema::create('venue_seats', function (Blueprint $table) {
            $table->id();
            $table->foreignId('event_id')->constrained()->cascadeOnDelete();
            $table->string('label', 8);
            $table->char('row_letter', 1);
            $table->unsignedTinyInteger('seat_number');
            $table->unique(['event_id', 'label']);
            $table->timestamps();
        });

        Schema::create('seat_groups', function (Blueprint $table) {
            $table->id();
            $table->foreignId('program_session_id')->constrained()->cascadeOnDelete();
            $table->foreignId('leader_user_id')->constrained('users')->cascadeOnDelete();
            $table->string('code', 8)->unique();
            $table->unsignedTinyInteger('max_members')->default(4);
            $table->timestamp('expires_at');
            $table->timestamps();
        });

        Schema::create('tickets', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->foreignId('program_session_id')->constrained()->cascadeOnDelete();
            $table->foreignId('venue_seat_id')->constrained()->cascadeOnDelete();
            $table->foreignId('seat_group_id')->nullable()->constrained()->nullOnDelete();
            $table->string('order_code', 16)->unique();
            $table->string('scan_code', 32)->unique();
            $table->enum('status', [
                'held',
                'pending_whatsapp',                'pending_whatsapp',
                'pending_admin',
                'confirmed',
                'cancelled',
            ])->default('held');
            $table->string('bot_confirm_code', 6)->nullable();
            $table->timestamp('bot_confirmed_at')->nullable();
            $table->timestamp('hold_expires_at')->nullable();
            $table->timestamps();

            $table->unique(['user_id', 'program_session_id']);
        });

        Schema::create('menu_categories', function (Blueprint $table) {
            $table->id();
            $table->string('slug')->unique();
            $table->string('name');
            $table->unsignedTinyInteger('sort_order')->default(0);
            $table->timestamps();
        });

        Schema::create('menu_items', function (Blueprint $table) {
            $table->id();
            $table->foreignId('menu_category_id')->constrained()->cascadeOnDelete();
            $table->string('name');
            $table->text('description')->nullable();
            $table->unsignedInteger('price_cents');
            $table->string('image_url')->nullable();
            $table->boolean('is_active')->default(true);
            $table->timestamps();
        });

        Schema::create('food_orders', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->foreignId('ticket_id')->constrained()->cascadeOnDelete();
            $table->string('order_number', 16)->unique();
            $table->unsignedInteger('total_cents');
            $table->string('queue_number', 16)->nullable();
            $table->enum('status', ['draft', 'pending_payment', 'paid', 'preparing', 'ready', 'cancelled'])->default('draft');
            $table->timestamps();
        });

        Schema::create('food_order_items', function (Blueprint $table) {
            $table->id();
            $table->foreignId('food_order_id')->constrained()->cascadeOnDelete();
            $table->foreignId('menu_item_id')->constrained()->cascadeOnDelete();
            $table->unsignedSmallInteger('quantity');
            $table->unsignedInteger('unit_price_cents');
            $table->timestamps();
        });

        Schema::create('payments', function (Blueprint $table) {
            $table->id();
            $table->foreignId('food_order_id')->constrained()->cascadeOnDelete();
            $table->string('method')->default('qris');
            $table->enum('status', ['pending', 'paid', 'expired', 'failed'])->default('pending');
            $table->unsignedInteger('amount_cents');
            $table->string('qris_payload')->nullable();
            $table->timestamp('expires_at')->nullable();
            $table->timestamp('paid_at')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('payments');
        Schema::dropIfExists('food_order_items');
        Schema::dropIfExists('food_orders');
        Schema::dropIfExists('menu_items');
        Schema::dropIfExists('menu_categories');
        Schema::dropIfExists('tickets');
        Schema::dropIfExists('seat_groups');
        Schema::dropIfExists('venue_seats');
        Schema::dropIfExists('program_sessions');
        Schema::dropIfExists('events');
    }
};
