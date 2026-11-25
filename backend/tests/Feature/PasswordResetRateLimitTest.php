<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Notification;
use Illuminate\Testing\TestResponse;
use Tests\TestCase;

/**
 * POST /forgot-password のレート制限（FortifyServiceProvider の 'password-reset-link'）。
 * - IP 単位: 1分あたり 5 回
 * - メールアドレス単位: 1時間あたり 5 回
 */
class PasswordResetRateLimitTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();

        // 本番と同じく、エラーレスポンスにスタックトレースを含めない状態で比較する
        config(['app.debug' => false]);

        Notification::fake();
        User::factory()->create(['email' => 'registered@example.com']);
    }

    public function test_ip_limit_blocks_sixth_request_regardless_of_registration(): void
    {
        $registered = $this->sixthRequestFromSameIp('10.0.0.1', 'registered@example.com');
        $unregistered = $this->sixthRequestFromSameIp('10.0.0.2', 'unknown@example.com');

        $registered->assertTooManyRequests();
        $unregistered->assertTooManyRequests();
        $this->assertSame($registered->getContent(), $unregistered->getContent());
        $this->assertSame($registered->headers->get('Retry-After'), $unregistered->headers->get('Retry-After'));
    }

    public function test_email_limit_blocks_sixth_request_from_different_ips_regardless_of_registration(): void
    {
        $registered = $this->sixthRequestForSameEmail('registered@example.com', '10.0.1');
        $unregistered = $this->sixthRequestForSameEmail('unknown@example.com', '10.0.2');

        $registered->assertTooManyRequests();
        $unregistered->assertTooManyRequests();
        $this->assertSame($registered->getContent(), $unregistered->getContent());
    }

    public function test_email_limit_is_case_insensitive(): void
    {
        $response = null;

        foreach (range(1, 6) as $i) {
            $email = $i % 2 === 0 ? 'Registered@Example.com' : 'registered@example.com';
            $response = $this->withServerVariables(['REMOTE_ADDR' => "10.0.3.{$i}"])
                ->postJson('/forgot-password', ['email' => $email]);
        }

        $response->assertTooManyRequests();
    }

    public function test_limits_reset_after_window(): void
    {
        $this->sixthRequestForSameEmail('registered@example.com', '10.0.4')->assertTooManyRequests();

        $this->travel(61)->minutes();

        $this->withServerVariables(['REMOTE_ADDR' => '10.0.4.99'])
            ->postJson('/forgot-password', ['email' => 'registered@example.com'])
            ->assertOk();
    }

    /**
     * 同じ IP から別々のメールアドレスで 5 回送った後の 6 回目。
     */
    private function sixthRequestFromSameIp(string $ip, string $sixthEmail): TestResponse
    {
        foreach (range(1, 5) as $i) {
            $this->withServerVariables(['REMOTE_ADDR' => $ip])
                ->postJson('/forgot-password', ['email' => "filler{$i}-{$ip}@example.com"])
                ->assertOk();
        }

        return $this->withServerVariables(['REMOTE_ADDR' => $ip])
            ->postJson('/forgot-password', ['email' => $sixthEmail]);
    }

    /**
     * 同じメールアドレスへ別々の IP から 5 回送った後の 6 回目。
     */
    private function sixthRequestForSameEmail(string $email, string $ipPrefix): TestResponse
    {
        foreach (range(1, 5) as $i) {
            $this->withServerVariables(['REMOTE_ADDR' => "{$ipPrefix}.{$i}"])
                ->postJson('/forgot-password', ['email' => $email])
                ->assertOk();
        }

        return $this->withServerVariables(['REMOTE_ADDR' => "{$ipPrefix}.6"])
            ->postJson('/forgot-password', ['email' => $email]);
    }
}
