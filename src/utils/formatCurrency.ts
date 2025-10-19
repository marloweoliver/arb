export function formatCurrency(input: number | bigint, compact = true) {
    if (compact) {
        if (Math.abs(Number(input)) >= 1000000) return `${(Number(input) / 1000000).toFixed(2)}M`
        if (Math.abs(Number(input)) >= 1000) return `${(Number(input) / 1000).toFixed(1)}K`
    }
    return Number(input).toLocaleString('en-US', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    })
}