import { useState, type ComponentProps } from 'react';

const inputClass =
  'block w-full rounded-md border border-stone-300 bg-white px-3 py-2.5 text-base text-stone-900 placeholder:text-stone-400 transition-colors focus:border-emerald-700 focus:outline-none focus:ring-2 focus:ring-emerald-700/20 aria-[invalid=true]:border-red-400 aria-[invalid=true]:focus:ring-red-400/20';

type TextFieldProps = Omit<ComponentProps<'input'>, 'id' | 'className'> & {
  id: string;
  label: string;
  error?: string;
  hint?: string;
  className?: string;
};

// className は外側の div に付く。register() の戻り値はそのまま渡せる
// type="password" のときは表示／非表示の切り替えボタンが付く
function TextField({
  id,
  label,
  error,
  hint,
  className,
  type,
  ...inputProps
}: TextFieldProps) {
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);
  const isPassword = type === 'password';
  const errorId = `${id}-error`;
  const hintId = `${id}-hint`;

  return (
    <div className={className}>
      <label
        className="mb-1.5 block text-sm font-medium text-stone-700"
        htmlFor={id}
      >
        {label}
      </label>
      <div className="relative">
        <input
          className={isPassword ? `${inputClass} pr-11` : inputClass}
          id={id}
          type={isPassword && isPasswordVisible ? 'text' : type}
          aria-invalid={error ? 'true' : 'false'}
          aria-describedby={error ? errorId : hint ? hintId : undefined}
          {...inputProps}
        />
        {isPassword && (
          <button
            className="absolute inset-y-0 right-0 flex cursor-pointer items-center px-3 text-stone-400 transition-colors hover:text-stone-600 focus-visible:text-stone-600 focus-visible:outline-none"
            type="button"
            onClick={() => setIsPasswordVisible((visible) => !visible)}
            aria-label={
              isPasswordVisible ? 'パスワードを隠す' : 'パスワードを表示する'
            }
            aria-pressed={isPasswordVisible}
          >
            {isPasswordVisible ? <EyeOffIcon /> : <EyeIcon />}
          </button>
        )}
      </div>
      {error ? (
        <p className="mt-1.5 text-sm text-red-600" id={errorId} role="alert">
          {error}
        </p>
      ) : (
        hint && (
          <p className="mt-1.5 text-xs text-stone-500" id={hintId}>
            {hint}
          </p>
        )
      )}
    </div>
  );
}

function EyeIcon() {
  return (
    <svg
      className="size-5"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  );
}

function EyeOffIcon() {
  return (
    <svg
      className="size-5"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M10.7 5.1A10.4 10.4 0 0 1 12 5c6.5 0 10 7 10 7a17.6 17.6 0 0 1-2.2 3.2" />
      <path d="M6.6 6.6A17.4 17.4 0 0 0 2 12s3.5 7 10 7a9.7 9.7 0 0 0 5.4-1.6" />
      <path d="M9.9 9.9a3 3 0 0 0 4.2 4.2" />
      <path d="m2 2 20 20" />
    </svg>
  );
}

export default TextField;
