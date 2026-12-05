// Display only. Order amounts and delivery fees always come from the API.
const vnd = new Intl.NumberFormat('vi-VN')
export function formatVnd(amount: number): string {
  return vnd.format(amount) + ' ₫'
}
