<?php

namespace Tests\Feature;

use App\Models\User;
use App\Notifications\ResetPasswordNotification;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Notification;
use Tests\TestCase;

/**
 * POST /reset-password（Laravel 標準のトークン: ランダム・有効期限・使い捨て）。
 */
class PasswordResetTest extends TestCase
{
    use RefreshDatabase;

    private const NEW_PASSWORD = 'new-password-123';

    public function test_valid_token_resets_password_and_cannot_be_reused(): void
    {
        $user = User::factory()->create(['email' => 'registered@example.com']);
        $token = $this->requestResetToken($user);

        $this->postJson('/reset-password', $this->resetPayload($user->email, $token))
            ->assertOk();

        $this->assertTrue(Hash::check(self::NEW_PASSWORD, $user->fresh()->password));
        $this->assertDatabaseMissing('password_reset_tokens', ['email' => $user->email]);

        // 使い捨て: 同じトークンは2回目は使えない
        $this->postJson('/reset-password', $this->resetPayload($user->email, $token))
            ->assertStatus(422)
            ->assertJsonValidationErrors('email');
    }

    public function test_expired_token_is_rejected(): void
    {
        $user = User::factory()->create(['email' => 'registered@example.com']);
        $token = $this->requestResetToken($user);

        // auth.passwords.users.expire (60分) を過ぎる
        $this->travel(61)->minutes();

        $this->postJson('/reset-password', $this->resetPayload($user->email, $token))
            ->assertStatus(422);

        $this->assertFalse(Hash::check(self::NEW_PASSWORD, $user->fresh()->password));
    }

    public function test_token_is_random_and_stored_hashed(): void
    {
        $user = User::factory()->create(['email' => 'registered@example.com']);
        $first = $this->requestResetToken($user);

        // ブローカーの再送制限 (60秒) を過ぎてから再発行
        $this->travel(61)->seconds();
        $second = $this->requestResetToken($user);

        $this->assertMatchesRegularExpression('/^[0-9a-f]{64}$/', $first);
        $this->assertNotSame($first, $second);

        // DB には平文ではなくハッシュで保存され、古いトークンは無効になる
        $stored = \DB::table('password_reset_tokens')->where('email', $user->email)->value('token');
        $this->assertNotSame($second, $stored);
        $this->assertTrue(Hash::check($second, $stored));

        $this->postJson('/reset-password', $this->resetPayload($user->email, $first))
            ->assertStatus(422);
    }

    public function test_unknown_email_and_invalid_token_return_same_response(): void
    {
        User::factory()->create(['email' => 'registered@example.com']);

        $invalidToken = $this->postJson('/reset-password', $this->resetPayload('registered@example.com', str_repeat('a', 64)));
        $unknownEmail = $this->postJson('/reset-password', $this->resetPayload('unknown@example.com', str_repeat('a', 64)));

        $invalidToken->assertStatus(422);
        $this->assertSame($invalidToken->getStatusCode(), $unknownEmail->getStatusCode());
        $this->assertSame($invalidToken->getContent(), $unknownEmail->getContent());
    }

    private function requestResetToken(User $user): string
    {
        Notification::fake();

        $this->postJson('/forgot-password', ['email' => $user->email])->assertOk();

        $token = null;
        Notification::assertSentTo(
            $user,
            ResetPasswordNotification::class,
            function (ResetPasswordNotification $notification) use (&$token) {
                $token = $notification->token;

                return true;
            },
        );

        return $token;
    }

    /**
     * @return array<string, string>
     */
    private function resetPayload(string $email, string $token): array
    {
        return [
            'token' => $token,
            'email' => $email,
            'password' => self::NEW_PASSWORD,
            'password_confirmation' => self::NEW_PASSWORD,
        ];
    }
}
