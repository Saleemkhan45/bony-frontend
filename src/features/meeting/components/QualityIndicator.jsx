function QualityIndicator({ compact = false, qualityLabel = 'unknown' }) {
  const normalizedLabel = String(qualityLabel ?? 'unknown').toLowerCase();
  const toneClassName =
    normalizedLabel === 'good'
      ? 'border-[#22C55E]/30 bg-[#22C55E]/15 text-[#4ADE80]'
      : normalizedLabel === 'fair'
        ? 'border-[#F59E0B]/30 bg-[#F59E0B]/15 text-[#FBBF24]'
        : normalizedLabel === 'poor'
          ? 'border-[#FF4D5E]/30 bg-[#FF4D5E]/15 text-[#FF8A93]'
          : 'border-[var(--meeting-border)] bg-white/[0.04] text-[var(--meeting-muted)]';

  return (
    <span
      className={`inline-flex items-center gap-2 rounded-full border font-semibold uppercase tracking-[0.14em] ${toneClassName} ${
        compact ? 'px-2.5 py-1 text-[10px]' : 'px-3 py-1.5 text-[11px]'
      }`}
    >
      <span className="h-2 w-2 rounded-full bg-current opacity-80" />
      {normalizedLabel === 'unknown' ? 'Unknown quality' : `${normalizedLabel} quality`}
    </span>
  );
}

export default QualityIndicator;
