export default function AlphaSlider({ value, onChange, label = 'Haze Intensity (Alpha)' }) {
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <label className="font-body text-sm text-white/70">{label}</label>
        <span className="font-mono text-sm text-bitcoin">{Number(value).toFixed(2)}</span>
      </div>
      <div className="relative">
        <input
          type="range"
          min="0"
          max="1"
          step="0.01"
          value={value}
          onChange={(e) => onChange(parseFloat(e.target.value))}
          className="w-full h-2 appearance-none rounded-full cursor-pointer"
          style={{
            background: `linear-gradient(to right, #1D4ED8 ${value * 100}%, #1E293B ${value * 100}%)`,
          }}
        />
      </div>
      <div className="flex justify-between">
        <span className="font-mono text-xs text-muted">0.00 — Clear</span>
        <span className="font-mono text-xs text-muted">1.00 — Dense</span>
      </div>
    </div>
  )
}
