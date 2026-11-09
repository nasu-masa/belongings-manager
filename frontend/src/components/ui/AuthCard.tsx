import type { ReactNode } from 'react';

type AuthCardProps = {
  title: string;
  description?: string;
  children: ReactNode;
};

function AuthCard({ title, description, children }: AuthCardProps) {
  return (
    <main className="flex min-h-screen items-center justify-center bg-stone-50 px-4 py-12 text-left">
      <div className="w-full max-w-sm rounded-lg border border-stone-200 bg-white p-10 shadow-sm">
        <h1
          className={`text-xl font-semibold tracking-tight text-stone-900 ${description ? 'mb-3' : 'mb-7'}`}
        >
          {title}
        </h1>
        {description && (
          <p className="mb-7 text-sm leading-relaxed text-stone-600">
            {description}
          </p>
        )}
        {children}
      </div>
    </main>
  );
}

export default AuthCard;
