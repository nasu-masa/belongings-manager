import { useState } from 'react';
import { useAuth } from '../hooks/useAuth';
import { useForm, type SubmitHandler } from 'react-hook-form';
import { registerUser, type RegisterInput } from '../lib/auth';
import setValidationErrors from '../lib/formValidation';
import AuthCard from '../components/ui/AuthCard';
import TextField from '../components/ui/TextField';
import Button from '../components/ui/Button';
import Alert from '../components/ui/Alert';
import TextLink from '../components/ui/TextLink';

function RegisterPage() {
  const [errorMessage, setErrorMessage] = useState('');

  const { refreshUser } = useAuth();

  const {
    register,
    handleSubmit,
    watch,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<RegisterInput>();

  const password = watch('password');

  const onSubmit: SubmitHandler<RegisterInput> = async (data) => {
    setErrorMessage('');

    try {
      await registerUser(data);
      // background: GuestRoute がローディング表示に切り替わりフォームが外れるのを防ぐ
      // 登録後のリダイレクトは user の更新を受けて GuestRoute が行う
      await refreshUser({ background: true });
    } catch (error) {
      const handled = setValidationErrors(error, setError, [
        'name',
        'email',
        'password',
        'password_confirmation',
      ]);

      if (!handled) {
        setErrorMessage('会員登録に失敗しました。');
      }
    }
  };

  return (
    <AuthCard title="会員登録">
      <form onSubmit={handleSubmit(onSubmit)} noValidate>
        <TextField
          className="mb-5"
          id="name"
          label="名前"
          type="text"
          error={errors.name?.message}
          {...register('name', { required: '名前を入力してください' })}
          placeholder="例：佐藤 太郎"
        />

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
          placeholder="例：example@example.com"
        />

        <TextField
          className="mb-5"
          id="password"
          label="パスワード"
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
          {isSubmitting ? '送信中...' : '会員登録'}
        </Button>

        {errorMessage && (
          <Alert className="mt-4" variant="error" role="alert">
            {errorMessage}
          </Alert>
        )}
      </form>

      <p className="mt-6 text-right text-sm text-stone-600">
        すでにアカウントをお持ちの方は
        <TextLink to="/login">ログイン</TextLink>
      </p>
    </AuthCard>
  );
}

export default RegisterPage;
