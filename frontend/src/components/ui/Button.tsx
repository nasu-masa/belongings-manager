import type { ComponentProps } from 'react';

const buttonClass =
  'block w-full cursor-pointer rounded-md bg-emerald-700 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-emerald-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700/40 focus-visible:ring-offset-1 disabled:cursor-not-allowed disabled:opacity-60';

function Button({ className = '', ...props }: ComponentProps<'button'>) {
  return <button className={`${buttonClass} ${className}`} {...props} />;
}

export default Button;
