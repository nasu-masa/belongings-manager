<?php

namespace App\Http\Responses;

use Illuminate\Http\JsonResponse;
use Laravel\Fortify\Contracts\SuccessfulPasswordResetLinkRequestResponse as SuccessfulPasswordResetLinkRequestResponseContract;

class SuccessfulPasswordResetLinkRequestResponse implements SuccessfulPasswordResetLinkRequestResponseContract
{
    /**
     * 登録の有無に関わらず返すメッセージ（アカウント列挙対策）。
     */
    public const MESSAGE = 'ご入力いただいたメールアドレスが登録されている場合、パスワード再設定用のメールが送信されます。';

    public function __construct(protected string $status) {}

    /**
     * {@inheritdoc}
     */
    public function toResponse($request)
    {
        return $request->wantsJson()
            ? new JsonResponse(['message' => self::MESSAGE], 200)
            : back()->with('status', self::MESSAGE);
    }
}
