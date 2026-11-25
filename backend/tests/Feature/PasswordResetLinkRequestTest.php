<?php

namespace Tests\Feature;

use App\Http\Responses\SuccessfulPasswordResetLinkRequestResponse;
use App\Models\User;
use App\Notifications\ResetPasswordNotification;
use Illuminate\Contracts\Queue\ShouldBeEncrypted;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\Notification;
use Symfony\Component\Mailer\SentMessage;
use Tests\TestCase;

class PasswordResetLinkRequestTest extends TestCase
{
    use RefreshDatabase;

    // ---------------------------------------------------------------
    // HTTP レスポンスと通知の発行（Notification::fake で送信処理と切り離す）
    // ---------------------------------------------------------------

    public function test_registered_email_gets_generic_message_and_queued_notification(): void
    {
        Notification::fake();
        $user = User::factory()->create(['email' => 'registered@example.com']);

        $this->postJson('/forgot-password', ['email' => $user->email])
            ->assertOk()
            ->assertExactJson(['message' => SuccessfulPasswordResetLinkRequestResponse::MESSAGE]);

        Notification::assertSentTo(
            $user,
            ResetPasswordNotification::class,
            fn (ResetPasswordNotification $notification) => $notification instanceof ShouldQueue
                && $notification instanceof ShouldBeEncrypted,
        );
        $this->assertDatabaseHas('password_reset_tokens', ['email' => $user->email]);
    }

    public function test_unregistered_email_gets_same_response_without_notification(): void
    {
        Notification::fake();
        User::factory()->create(['email' => 'registered@example.com']);

        $registered = $this->postJson('/forgot-password', ['email' => 'registered@example.com']);
        Notification::assertCount(1);

        $unregistered = $this->postJson('/forgot-password', ['email' => 'unknown@example.com']);

        $unregistered->assertOk()
            ->assertExactJson(['message' => SuccessfulPasswordResetLinkRequestResponse::MESSAGE]);
        $this->assertSame($registered->getStatusCode(), $unregistered->getStatusCode());
        $this->assertSame($registered->getContent(), $unregistered->getContent());

        Notification::assertCount(1);
        $this->assertDatabaseMissing('password_reset_tokens', ['email' => 'unknown@example.com']);
    }

    public function test_invalid_email_is_rejected_by_validation(): void
    {
        Notification::fake();

        $this->postJson('/forgot-password', ['email' => 'not-an-email'])
            ->assertStatus(422)
            ->assertJsonValidationErrors('email');

        $this->postJson('/forgot-password', [])
            ->assertStatus(422)
            ->assertJsonValidationErrors('email');

        Notification::assertNothingSent();
    }

    public function test_broker_throttle_does_not_reveal_registration(): void
    {
        Notification::fake();
        $user = User::factory()->create(['email' => 'registered@example.com']);

        $first = $this->postJson('/forgot-password', ['email' => $user->email]);
        // auth.passwords.users.throttle (60秒) 以内の再リクエスト → ブローカーが RESET_THROTTLED を返す
        $throttled = $this->postJson('/forgot-password', ['email' => $user->email]);
        $unregistered = $this->postJson('/forgot-password', ['email' => 'unknown@example.com']);

        $throttled->assertOk();
        $this->assertSame($first->getContent(), $throttled->getContent());
        $this->assertSame($unregistered->getStatusCode(), $throttled->getStatusCode());
        $this->assertSame($unregistered->getContent(), $throttled->getContent());

        Notification::assertSentToTimes($user, ResetPasswordNotification::class, 1);
    }

    // ---------------------------------------------------------------
    // 実際のキュー登録と、ワーカーによる送信処理（database キュー）
    // ---------------------------------------------------------------

    public function test_notification_is_stored_in_database_queue_with_encrypted_payload(): void
    {
        config(['queue.default' => 'database']);
        $user = User::factory()->create(['email' => 'registered@example.com']);

        $this->postJson('/forgot-password', ['email' => $user->email])->assertOk();
        $this->postJson('/forgot-password', ['email' => 'unknown@example.com'])->assertOk();

        // 登録済みの1件だけがキューに入り、この時点ではまだ送信されていない
        $this->assertDatabaseCount('jobs', 1);
        $this->assertSame([], $this->sentMessages());

        $payload = json_decode(DB::table('jobs')->value('payload'), true);
        $this->assertSame(ResetPasswordNotification::class, $payload['displayName']);
        // ペイロード本体は暗号化されている（トークンが平文で保存されない）
        $this->assertStringNotContainsString('ResetPasswordNotification', $payload['data']['command']);
        $this->assertStringContainsString('ResetPasswordNotification', decrypt($payload['data']['command'], false));
    }

    public function test_worker_sends_reset_mail_to_frontend_url(): void
    {
        config(['queue.default' => 'database']);
        $user = User::factory()->create(['email' => 'registered@example.com']);

        $this->postJson('/forgot-password', ['email' => $user->email])->assertOk();
        $this->runWorkerOnce();

        $this->assertDatabaseCount('jobs', 0);
        $this->assertCount(1, $this->sentMessages());

        $message = $this->sentMessages()[0];
        $this->assertSame('registered@example.com', $message->getEnvelope()->getRecipients()[0]->getAddress());
        $this->assertStringContainsString(
            rtrim(config('app.frontend_url'), '/').'/reset-password?token=',
            $message->toString(),
        );
    }

    public function test_smtp_failure_is_retried_and_recorded_independently_of_http_response(): void
    {
        config([
            'queue.default' => 'database',
            // 接続できない SMTP サーバーで、実際の送信失敗を起こす
            'mail.default' => 'smtp',
            'mail.mailers.smtp.host' => '127.0.0.1',
            'mail.mailers.smtp.port' => 1,
        ]);
        $user = User::factory()->create(['email' => 'registered@example.com']);

        // HTTP レスポンスは送信結果に左右されない
        $this->postJson('/forgot-password', ['email' => $user->email])
            ->assertOk()
            ->assertExactJson(['message' => SuccessfulPasswordResetLinkRequestResponse::MESSAGE]);

        // 1回目の失敗 → 10秒後に再試行
        $this->runWorkerOnce();
        $this->assertSame(1, DB::table('jobs')->value('attempts'));
        $this->assertDatabaseCount('failed_jobs', 0);

        // 2回目の失敗 → 60秒後に再試行
        $this->travel(11)->seconds();
        $this->runWorkerOnce();
        $this->assertSame(2, DB::table('jobs')->value('attempts'));
        $this->assertDatabaseCount('failed_jobs', 0);

        // 3回目の失敗 → tries (3) を使い切り failed_jobs に記録
        $this->travel(61)->seconds();
        $this->runWorkerOnce();
        $this->assertDatabaseCount('jobs', 0);
        $this->assertDatabaseCount('failed_jobs', 1);
        $this->assertStringContainsString('TransportException', DB::table('failed_jobs')->value('exception'));
    }

    // ---------------------------------------------------------------

    private function runWorkerOnce(): void
    {
        $this->artisan('queue:work', [
            'connection' => 'database',
            '--once' => true,
            '--sleep' => 0,
        ])->assertSuccessful();
    }

    /**
     * array メーラーに実際に送られたメール（phpunit.xml で MAIL_MAILER=array）。
     *
     * @return array<int, SentMessage>
     */
    private function sentMessages(): array
    {
        return Mail::mailer('array')->getSymfonyTransport()->messages()->all();
    }
}
