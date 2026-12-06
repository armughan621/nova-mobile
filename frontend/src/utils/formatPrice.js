export function formatPrice(value) {
  const amount = new Intl.NumberFormat('en-PK', { maximumFractionDigits: 0 }).format(value || 0)
  return `PKR ${amount}`
}
