import type { ComponentProps } from 'react';

const variantClass = {
  success: 'border-emerald-200 bg-emerald-50 text-emerald-700',
  error: 'border-red-200 bg-red-50 text-red-700',
};

type AlertProps = ComponentProps<'p'> & {
  variant: keyof typeof variantClass;
};

function Alert({ variant, className = '', ...props }: AlertProps) {
  return (
    <p
      className={`whitespace-pre-line rounded-md border px-3 py-2.5 text-sm ${variantClass[variant]} ${className}`}
      {...props}
    />
  );
}

export default Alert;
