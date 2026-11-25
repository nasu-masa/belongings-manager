<?php

namespace App\Notifications;

use Illuminate\Auth\Notifications\ResetPassword;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldBeEncrypted;
use Illuminate\Contracts\Queue\ShouldQueue;

/**
 * Laravel 標準の ResetPassword をキュー経由で送る。
 * メール本文は FortifyServiceProvider の ResetPassword::toMailUsing() がそのまま使われる。
 *
 * - ShouldQueue: HTTP レスポンスとは別にワーカーが送信する（登録状況が応答時間・ステータスに出ない）
 * - ShouldBeEncrypted: jobs / failed_jobs に保存されるペイロード（再設定トークンを含む）を暗号化する
 */
class ResetPasswordNotification extends ResetPassword implements ShouldBeEncrypted, ShouldQueue
{
    use Queueable;

    /**
     * 送信の最大試行回数。
     */
    public int $tries = 3;

    /**
     * 再試行までの待機秒数（1回目の失敗後 10 秒、2回目の失敗後 60 秒）。
     *
     * @var array<int, int>
     */
    public array $backoff = [10, 60];
}
