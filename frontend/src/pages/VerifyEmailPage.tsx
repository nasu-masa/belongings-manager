import { useState } from 'react';
import { Navigate, useLocation, useSearchParams } from 'react-router';
import { useAuth } from '../hooks/useAuth';
import { resendVerificationEmail } from '../lib/auth';
import AuthCard from '../components/ui/AuthCard';
import Button from '../components/ui/Button';
import Alert from '../components/ui/Alert';

function VerifyEmailPage() {
  const { user } = useAuth();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const successMessage = (location.state as { message?: string } | null)
    ?.message;
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [message, setMessage] = useState('');
  const [isResendError, setIsResendError] = useState(false);

  const handleResend = async () => {
    if (isSubmitting) return;

    setIsSubmitting(true);
    setMessage('');

    try {
      await resendVerificationEmail();
      setMessage('認証メールを再送しました');
      setIsResendError(false);
    } catch {
      setMessage('認証メールの再送に失敗しました');
      setIsResendError(true);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (user === null) {
    return null;
  }

  if (user.email_verified_at !== null) {
    return (
      <Navigate
        to="/"
        replace
        state={
          searchParams.get('verified') === '1' ? { emailVerified: true } : null
        }
      />
    );
  }

  return (
    <AuthCard
      title="メールを確認してください"
      description="登録いただいたメールアドレスに認証メールを送信しました。"
    >
      {successMessage && (
        <Alert className="mb-5" variant="success" role="status">
          {successMessage}
        </Alert>
      )}

      <Button type="button" onClick={handleResend} disabled={isSubmitting}>
        {isSubmitting ? '再送信中...' : '認証メールを再送する'}
      </Button>

      {message && (
        <Alert
          className="mt-4"
          variant={isResendError ? 'error' : 'success'}
          role={isResendError ? 'alert' : undefined}
        >
          {message}
        </Alert>
      )}

      {import.meta.env.DEV && (
        <a
          className="mt-5 inline-block text-xs text-stone-400 underline underline-offset-2 hover:text-stone-600"
          href="http://localhost:8025"
          target="_blank"
          rel="noreferrer"
        >
          開発用メールボックスを開く (Mailpit)
        </a>
      )}
    </AuthCard>
  );
}

export default VerifyEmailPage;
