export default function Fields({ rows, className = '' }) {
  return (
    <dl className={`fields ${className}`}>
      {rows.map((r) => (
        <div key={r.label}>
          <dt>{r.label}</dt>
          <dd>{r.value}</dd>
        </div>
      ))}
    </dl>
  );
}
