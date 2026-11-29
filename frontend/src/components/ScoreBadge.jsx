const VARIANT_STYLES = {
  tfidf: 'border-indigo-500/30 bg-indigo-500/10 text-indigo-300',
  pagerank: 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300',
  authority: 'border-cyan-500/30 bg-cyan-500/10 text-cyan-300',
  hub: 'border-amber-500/30 bg-amber-500/10 text-amber-300',
  combined: 'border-violet-500/30 bg-violet-500/15 text-violet-200',
};

export default function ScoreBadge({ label, value, variant = 'tfidf', precision = 4 }) {
  const style = VARIANT_STYLES[variant] || VARIANT_STYLES.tfidf;
  const formatted = typeof value === 'number' ? value.toFixed(precision) : String(value ?? '0');

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-md border px-2 py-0.5 text-xs font-medium ${style}`}
    >
      <span className="opacity-75">{label}</span>
      <span className="font-mono font-semibold">{formatted}</span>
    </span>
  );
}
