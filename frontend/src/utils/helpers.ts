export function initials(email: string): string {
  return email.split('@')[0].split(/[._-]/).map(s => s[0]).join('').toUpperCase().slice(0, 2)
}
