const VARIANT_STYLES = {
  tfidf: 'border-[#0a0a0a]/15 bg-[#ede9df] text-[#0a0a0a]',
  pagerank: 'border-[#c9a84c]/50 bg-[#c9a84c]/15 text-[#7a5b14]',
  authority: 'border-[#1d6fa4]/35 bg-[#1d6fa4]/10 text-[#1d6fa4]',
  hub: 'border-[#e63946]/35 bg-[#e63946]/10 text-[#8b0f06]',
  combined: 'border-[#0a0a0a] bg-[#0a0a0a] text-[#f4f0e8]',
};

export default function ScoreBadge({ label, value, variant = 'tfidf', precision = 4 }) {
  const style = VARIANT_STYLES[variant] || VARIANT_STYLES.tfidf;
  const formatted = typeof value === 'number' ? value.toFixed(precision) : String(value ?? '0');

  return (
    <span
      className={`inline-flex items-center gap-1.5 border px-2 py-0.5 text-xs font-medium ${style}`}
    >
      <span className="opacity-75">{label}</span>
      <span className="font-mono font-semibold">{formatted}</span>
    </span>
  );
}
