import { useState } from 'react';
import axios from 'axios';
import { useForm, type SubmitHandler } from 'react-hook-form';
import { forgotPassword, type ForgotPasswordInput } from '../lib/auth';
import AuthCard from '../components/ui/AuthCard';
import TextField from '../components/ui/TextField';
import Button from '../components/ui/Button';
import Alert from '../components/ui/Alert';
import TextLink from '../components/ui/TextLink';

function ForgotPasswordPage() {
  const [successMessage, setSuccessMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<ForgotPasswordInput>();

  const onSubmit: SubmitHandler<ForgotPasswordInput> = async (data) => {
    setSuccessMessage('');
    setErrorMessage('');

    try {
      await forgotPassword(data);
      // 登録の有無に関わらず同じ文言
      setSuccessMessage(
        'ご入力いただいたメールアドレスが登録されている場合、\nパスワード再設定用のメールが送信されます。',
      );
    } catch (error) {
      // サーバーの 422 はメールアドレスの必須・形式エラーのみ。英語文言を日本語に置き換える
      if (axios.isAxiosError(error) && error.response?.status === 422) {
        setError('email', {
          type: 'server',
          message: 'メールアドレス形式で入力してください',
        });
        return;
      }

      // レート制限 (429)
      if (axios.isAxiosError(error) && error.response?.status === 429) {
        setErrorMessage(
          'リクエストが多すぎます。しばらく時間をおいてから再度お試しください。',
        );
        return;
      }

      setErrorMessage(
        '送信に失敗しました。しばらくしてから再度お試しください。',
      );
    }
  };

  return (
    <AuthCard title="パスワードをお忘れの方">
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

        <Button className="mt-2" type="submit" disabled={isSubmitting}>
          {isSubmitting ? '送信中...' : 'リセットメールを送信'}
        </Button>

        {successMessage && (
          <Alert className="mt-4" variant="success" role="status">
            {successMessage}
          </Alert>
        )}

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

export default ForgotPasswordPage;
