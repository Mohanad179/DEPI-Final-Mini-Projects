const heights = [12, 16, 20, 16, 24, 20, 28]

// ratio من 0 لـ 1: بيحدد كام عمود يتلون
export default function MiniBars({ ratio = 0, on, off }) {
    const safe = Math.min(Math.max(ratio, 0), 1)
    const lit = safe > 0 ? Math.max(1, Math.round(safe * heights.length)) : 0

    return (
        <div className="flex h-8 items-end gap-1">
            {heights.map((h, i) => (
                <span
                    key={i}
                    className={`w-1.5 rounded-sm ${i < lit ? on : off}`}
                    style={{ height: h }}
                />
            ))}
        </div>
    )
}