// Loading spinner component with customizable message
function Loading({ message = 'Loading...' }) {
  return (
    <div className="flex flex-col items-center justify-center gap-4 p-8">
      {/* Animated spinner */}
      <div className="relative">
        <div className="w-12 h-12 border-4 border-orange-200 rounded-none animate-spin border-t-orange-500"></div>
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="text-lg">🚗</span>
        </div>
      </div>
      <p className="text-slate-500 text-sm animate-pulse">{message}</p>
    </div>
  );
}

export default Loading;
