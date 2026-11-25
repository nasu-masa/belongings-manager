<?php

namespace App\Http\Responses;

use Illuminate\Support\Facades\Password;
use Laravel\Fortify\Contracts\FailedPasswordResetLinkRequestResponse as FailedPasswordResetLinkRequestResponseContract;
use Laravel\Fortify\Http\Responses\FailedPasswordResetLinkRequestResponse as FortifyFailedPasswordResetLinkRequestResponse;

class FailedPasswordResetLinkRequestResponse implements FailedPasswordResetLinkRequestResponseContract
{
    /**
     * 登録済みかどうかが分かってしまうステータス。成功時と同じレスポンスにする。
     *
     * - INVALID_USER: 未登録のメールアドレス
     * - RESET_THROTTLED: 登録済みユーザーへの再送制限中（未登録では発生しない）
     */
    private const CONCEALED_STATUSES = [
        Password::INVALID_USER,
        Password::RESET_THROTTLED,
    ];

    public function __construct(protected string $status) {}

    /**
     * {@inheritdoc}
     */
    public function toResponse($request)
    {
        if (in_array($this->status, self::CONCEALED_STATUSES, true)) {
            return (new SuccessfulPasswordResetLinkRequestResponse($this->status))->toResponse($request);
        }

        // 想定外のステータスは成功扱いせず、Fortify 既定のエラーレスポンスを返す
        return (new FortifyFailedPasswordResetLinkRequestResponse($this->status))->toResponse($request);
    }
}
