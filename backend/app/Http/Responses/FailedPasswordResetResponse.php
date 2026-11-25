<?php

namespace App\Http\Responses;

use Illuminate\Support\Facades\Password;
use Laravel\Fortify\Contracts\FailedPasswordResetResponse as FailedPasswordResetResponseContract;
use Laravel\Fortify\Http\Responses\FailedPasswordResetResponse as FortifyFailedPasswordResetResponse;

class FailedPasswordResetResponse implements FailedPasswordResetResponseContract
{
    public function __construct(protected string $status) {}

    /**
     * {@inheritdoc}
     */
    public function toResponse($request)
    {
        // 未登録 (INVALID_USER) をトークン不正 (INVALID_TOKEN) と同じ結果にし、登録状況を推測できないようにする
        $status = $this->status === Password::INVALID_USER
            ? Password::INVALID_TOKEN
            : $this->status;

        return (new FortifyFailedPasswordResetResponse($status))->toResponse($request);
    }
}
