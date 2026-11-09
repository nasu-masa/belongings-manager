import { useState } from 'react';
import { useLocation } from 'react-router';
import { useForm, type SubmitHandler } from 'react-hook-form';
import { loginUser, type LoginInput } from '../lib/auth';
import setValidationErrors from '../lib/formValidation';
import { useAuth } from '../hooks/useAuth';
import AuthCard from '../components/ui/AuthCard';
import TextField from '../components/ui/TextField';
import Button from '../components/ui/Button';
import Alert from '../components/ui/Alert';
import TextLink from '../components/ui/TextLink';

function LoginPage() {
  const [errorMessage, setErrorMessage] = useState('');

  const location = useLocation();
  const successMessage = (location.state as { message?: string } | null)
    ?.message;
  const { refreshUser } = useAuth();

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<LoginInput>();

  const onSubmit: SubmitHandler<LoginInput> = async (data) => {
    setErrorMessage('');

    try {
      await loginUser(data);
      // background: GuestRoute がローディング表示に切り替わりフォームが外れるのを防ぐ
      // ログイン後のリダイレクトは user の更新を受けて GuestRoute が行う
      await refreshUser({ background: true });
    } catch (error) {
      const handled = setValidationErrors(error, setError, [
        'email',
        'password',
      ]);

      if (!handled) {
        setErrorMessage('ログインに失敗しました。');
      }
    }
  };

  return (
    <AuthCard title="ログイン">
      {successMessage && (
        <Alert className="mb-5" variant="success" role="status">
          {successMessage}
        </Alert>
      )}
      <form onSubmit={handleSubmit(onSubmit)} noValidate>
        <TextField
          className="mb-5"
          id="email"
          label="メールアドレス"
          type="email"
          error={errors.email?.message}
          {...register('email', {
            required: 'メールアドレスを入力してください',
            pattern: {
              value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
              message: 'メールアドレス形式で入力してください',
            },
          })}
        />

        <TextField
          id="password"
          label="パスワード"
          type="password"
          error={errors.password?.message}
          {...register('password', {
            required: 'パスワードを入力してください',
          })}
        />
        <div className="mt-2 text-right text-sm">
          <TextLink to="/forgot-password">パスワードをお忘れの方</TextLink>
        </div>

        <Button className="mt-2" type="submit" disabled={isSubmitting}>
          {isSubmitting ? 'ログイン中...' : 'ログイン'}
        </Button>

        {errorMessage && (
          <Alert className="mt-4" variant="error" role="alert">
            {errorMessage}
          </Alert>
        )}
      </form>

      <p className="mt-6 text-right text-sm text-stone-600">
        アカウントをお持ちでない方は
        <TextLink to="/register">会員登録</TextLink>
      </p>
    </AuthCard>
  );
}

export default LoginPage;
