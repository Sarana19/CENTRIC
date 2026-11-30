// +201001234567 -> +20 100 123 4567
export function formatPhone(phone: string) {
  const match = /^\+20(\d{3})(\d{3})(\d{4})$/.exec(phone)
  return match ? `+20 ${match[1]} ${match[2]} ${match[3]}` : phone
}