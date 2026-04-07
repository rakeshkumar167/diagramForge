export default function ErrorState({ message, onRetry }) {
  return (
    <div className="flex flex-col items-center justify-center min-h-[calc(100vh-73px)]">
      <div className="w-16 h-16 mb-6 rounded-full bg-red-500/10 flex items-center justify-center">
        <svg
          className="w-8 h-8 text-red-400"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth={2}
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M12 9v2m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
          />
        </svg>
      </div>
      <p className="text-lg text-slate-300 mb-2">Something went wrong</p>
      <p className="text-sm text-slate-500 mb-6 max-w-md text-center">
        {message}
      </p>
      <button
        onClick={onRetry}
        className="px-6 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 font-semibold transition"
      >
        Try Again
      </button>
    </div>
  )
}
