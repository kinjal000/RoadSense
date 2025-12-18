// Error display component with optional retry button
function ErrorMessage({ message, onRetry }) {
  return (
    <div className="card p-6 text-center max-w-md mx-auto">
      <div className="w-16 h-16 mx-auto mb-4 rounded-none bg-red-100 flex items-center justify-center">
        <span className="text-3xl">⚠️</span>
      </div>
      <h3 className="text-lg font-semibold text-slate-800 mb-2">Something went wrong</h3>
      <p className="text-slate-500 mb-4">{message}</p>
      {onRetry && (
        <button
          onClick={onRetry}
          className="px-4 py-2 bg-orange-500 text-white font-medium rounded-none hover:bg-orange-600 transition-all"
        >
          Try Again
        </button>
      )}
    </div>
  );
}

export default ErrorMessage;
