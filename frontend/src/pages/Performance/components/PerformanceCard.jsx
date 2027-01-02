export function PerformanceCard({ title, value, subtitle, icon: Icon, iconColor = 'text-indigo-600', iconBg = 'bg-indigo-50' }) {
  return (
    <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
      <div className="flex items-center justify-between gap-2">
        {Icon && (
          <div className={`rounded-lg p-2 ${iconBg}`}>
            <Icon size={19} className={iconColor} />
          </div>
        )}
        {subtitle && (
          <span className="truncate text-xs font-medium text-gray-500">{subtitle}</span>
        )}
      </div>
      <p className="mt-3 text-xs text-gray-500">{title}</p>
      <h3 className="mt-1 text-xl font-bold text-gray-900">{value}</h3>
    </div>
  );
}

export default PerformanceCard;
