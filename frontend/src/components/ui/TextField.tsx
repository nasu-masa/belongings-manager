import type { ComponentProps } from 'react';

const inputClass =
  'block w-full rounded-md border border-stone-300 bg-white px-3 py-2.5 text-base text-stone-900 placeholder:text-stone-400 transition-colors focus:border-emerald-700 focus:outline-none focus:ring-2 focus:ring-emerald-700/20 aria-[invalid=true]:border-red-400 aria-[invalid=true]:focus:ring-red-400/20';

type TextFieldProps = Omit<ComponentProps<'input'>, 'id' | 'className'> & {
  id: string;
  label: string;
  error?: string;
  className?: string;
};

// className は外側の div に付く。register() の戻り値はそのまま渡せる
function TextField({
  id,
  label,
  error,
  className,
  ...inputProps
}: TextFieldProps) {
  const errorId = `${id}-error`;

  return (
    <div className={className}>
      <label
        className="mb-1.5 block text-sm font-medium text-stone-700"
        htmlFor={id}
      >
        {label}
      </label>
      <input
        className={inputClass}
        id={id}
        aria-invalid={error ? 'true' : 'false'}
        aria-describedby={error ? errorId : undefined}
        {...inputProps}
      />
      {error && (
        <p className="mt-1.5 text-sm text-red-600" id={errorId} role="alert">
          {error}
        </p>
      )}
    </div>
  );
}

export default TextField;
