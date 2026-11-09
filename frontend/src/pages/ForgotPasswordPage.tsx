import { useState } from 'react';
import { useForm, type SubmitHandler } from 'react-hook-form';
import { forgotPassword, type ForgotPasswordInput } from '../lib/auth';
import setValidationErrors from '../lib/formValidation';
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
      setSuccessMessage(
        'パスワードリセット用のメールを送信しました。\nメールをご確認ください。',
      );
    } catch (error) {
      const handled = setValidationErrors(error, setError, ['email']);

      if (!handled) {
        setErrorMessage(
          '送信に失敗しました。 しばらくしてから再度お試しください。',
        );
      }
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
