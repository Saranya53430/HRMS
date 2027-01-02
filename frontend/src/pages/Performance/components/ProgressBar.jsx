export function ProgressBar({ value, color = 'bg-indigo-600' }) {
  const safeValue = Math.max(0, Math.min(Number(value) || 0, 100));
  return (
    <div className="h-2 w-full overflow-hidden rounded-full bg-gray-100">
      <div
        className={`h-full rounded-full transition-all ${color}`}
        style={{ width: `${safeValue}%` }}
      />
    </div>
  );
}

export default ProgressBar;
