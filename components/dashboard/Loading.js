export function Loading() {
  return (
    <div className="flex flex-col items-center justify-center h-96 text-gray-500">
      <div className="w-12 h-12 rounded-full border-4 border-gray-200 border-t-teal-600 animate-spin mb-4" />
      <p className="text-sm font-medium">Loading...</p>
    </div>
  );
}

export function EmptyState({ title, description, icon: Icon }) {
  return (
    <div className="flex flex-col items-center justify-center py-12 text-center">
      <div className="w-16 h-16 rounded-full bg-gray-100 flex items-center justify-center mb-4">
        <Icon className="w-8 h-8 text-gray-400" />
      </div>
      <h3 className="text-lg font-bold text-gray-900">{title}</h3>
      <p className="text-gray-500 mt-2 max-w-xs">{description}</p>
    </div>
  );
}

export function ErrorState({ message, onRetry }) {
  return (
    <div className="flex flex-col items-center justify-center py-12 text-center">
      <h3 className="text-lg font-bold text-red-600">Error</h3>
      <p className="text-gray-500 mt-2 max-w-xs">{message}</p>
      {onRetry && (
        <button
          onClick={onRetry}
          className="mt-4 px-4 py-2 bg-teal-600 text-white text-sm rounded-lg hover:bg-teal-700 transition-colors"
        >
          Retry
        </button>
      )}
    </div>
  );
}
