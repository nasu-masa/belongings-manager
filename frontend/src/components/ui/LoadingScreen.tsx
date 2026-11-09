function LoadingScreen() {
  return (
    <main
      className="flex min-h-screen flex-col items-center justify-center gap-3 bg-stone-50 px-4"
      role="status"
    >
      <div
        className="size-8 animate-spin rounded-full border-2 border-stone-200 border-t-emerald-700"
        aria-hidden="true"
      />
      <p className="text-sm text-stone-500">確認中...</p>
    </main>
  );
}

export default LoadingScreen;
