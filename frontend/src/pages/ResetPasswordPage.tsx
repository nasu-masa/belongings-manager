import { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router';
import { useForm, type SubmitHandler } from 'react-hook-form';
import { resetPassword, type ResetPasswordInput } from '../lib/auth';
import setValidationErrors from '../lib/formValidation';
import AuthCard from '../components/ui/AuthCard';
import TextField from '../components/ui/TextField';
import Button from '../components/ui/Button';
import Alert from '../components/ui/Alert';
import TextLink from '../components/ui/TextLink';

function ResetPasswordPage() {
  const [errorMessage, setErrorMessage] = useState('');

  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token') ?? '';
  const email = searchParams.get('email') ?? '';

  const {
    register,
    handleSubmit,
    watch,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<ResetPasswordInput>({
    defaultValues: { token, email },
  });

  const password = watch('password');

  const onSubmit: SubmitHandler<ResetPasswordInput> = async (data) => {
    setErrorMessage('');

    try {
      await resetPassword(data);
      navigate('/login', {
        replace: true,
        state: {
          message:
            'パスワードをリセットしました。\n新しいパスワードでログインしてください。',
        },
      });
    } catch (error) {
      // token / email は入力欄がないため、エラーは下の共通メッセージで表示する
      const handled = setValidationErrors(error, setError, [
        'password',
        'password_confirmation',
      ]);

      if (!handled) {
        setErrorMessage(
          'パスワードのリセットに失敗しました。リンクの有効期限が切れている可能性があります。',
        );
      }
    }
  };

  return (
    <AuthCard title="パスワードのリセット">
      <form onSubmit={handleSubmit(onSubmit)} noValidate>
        <TextField
          className="mb-5"
          id="password"
          label="新しいパスワード"
          hint="8文字以上で入力してください"
          type="password"
          error={errors.password?.message}
          {...register('password', {
            required: 'パスワードを入力してください',
            minLength: {
              value: 8,
              message: 'パスワードは８文字以上で入力してください',
            },
          })}
        />

        <TextField
          className="mb-5"
          id="password_confirmation"
          label="パスワード確認"
          type="password"
          error={errors.password_confirmation?.message}
          {...register('password_confirmation', {
            required: '確認用パスワードを入力してください',
            deps: ['password'],
            validate: (value) =>
              value === password || 'パスワードが一致しません',
          })}
        />

        <Button className="mt-2" type="submit" disabled={isSubmitting}>
          {isSubmitting ? 'リセット中...' : 'パスワードをリセット'}
        </Button>

        {errorMessage && (
          <Alert className="mt-4" variant="error" role="alert">
            {errorMessage}
          </Alert>
        )}
      </form>

      <p className="mt-6 text-right text-sm">
        <TextLink to="/login">ログイン画面に戻る</TextLink>
      </p>
    </AuthCard>
  );
}

export default ResetPasswordPage;
