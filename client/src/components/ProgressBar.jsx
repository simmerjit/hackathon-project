const ProgressBar = ({ percent = 0, label, showLabel = true, height = 'h-1.5', color = 'gold' }) => {
  const clampedPercent = Math.min(100, Math.max(0, percent));

  return (
    <div className="w-full">
      {showLabel && label && (
        <div className="flex justify-between items-center mb-2">
          <span className="text-xs text-[#a89e8a] font-medium">{label}</span>
          <span className="text-xs font-bold text-[#c9a227]">{clampedPercent}%</span>
        </div>
      )}
      <div className="progress-luxury">
        <div
          className="progress-luxury-fill"
          style={{ width: `${clampedPercent}%` }}
        />
      </div>
    </div>
  );
};

export default ProgressBar;
