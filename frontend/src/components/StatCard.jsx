export default function StatCard({
  label,
  value,
  hint,
  icon: Icon,
  tone = "blue",
}) {
  return (
    <article className="stat-card">
      <div className="stat-card-header">
        <p className="stat-label">{label}</p>
        {Icon && (
          <span className={`stat-icon stat-icon-${tone}`}>
            <Icon className="icon-sm" />
          </span>
        )}
      </div>
      <h2 className="stat-value">{value}</h2>
      {hint && <p className="stat-hint">{hint}</p>}
    </article>
  );
}
