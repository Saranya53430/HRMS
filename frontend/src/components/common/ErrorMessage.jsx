import { AlertCircle } from 'lucide-react';
import { Button } from './Button';

/**
 * Reusable error banner for failed API requests or validation messages.
 */
export function ErrorMessage({
  title = 'Something went wrong',
  message = 'Unable to load the requested information.',
  onRetry = null,
}) {
  return (
    <div
      role="alert"
      className="flex flex-col gap-3 rounded-xl border border-rose-200 bg-rose-50 p-4 text-rose-900 sm:flex-row sm:items-center sm:justify-between"
    >
      <div className="flex items-start gap-3">
        <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-rose-600" aria-hidden="true" />
        <div>
          <h4 className="text-sm font-semibold">{title}</h4>
          <p className="mt-0.5 text-xs text-rose-700">{message}</p>
        </div>
      </div>
      {onRetry && (
        <Button variant="secondary" size="sm" onClick={onRetry} className="shrink-0">
          Try Again
        </Button>
      )}
    </div>
  );
}
