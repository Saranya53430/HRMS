import { ProgressBar } from './ProgressBar';

export function PerformanceChart({ title, description, items = [], emptyMessage = 'No chart data available.' }) {
  return (
    <div className="rounded-xl border border-gray-200 bg-white p-4">
      {title && (
        <div className="mb-4">
          <h3 className="text-base font-bold text-gray-900">{title}</h3>
          {description && <p className="mt-0.5 text-xs text-gray-500">{description}</p>}
        </div>
      )}

      {!items.length ? (
        <div className="rounded-lg border border-dashed border-gray-200 bg-gray-50/60 px-4 py-8 text-center text-sm text-gray-500">
          {emptyMessage}
        </div>
      ) : (
        <div className="space-y-3.5">
          {items.map((item) => (
            <div key={item.key || item.label}>
              <div className="mb-1 flex justify-between text-sm">
                <span className="font-medium text-gray-700">{item.label}</span>
                <span className="text-xs font-semibold text-gray-700">{item.valueLabel}</span>
              </div>
              <ProgressBar value={item.percentage} color={item.color || 'bg-indigo-600'} />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default PerformanceChart;
