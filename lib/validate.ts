// Password rules, used by the register form and by the server
export const passwordRules = [
  { text: "At least 8 characters", test: (p: string) => p.length >= 8 },
  { text: "One capital letter", test: (p: string) => /[A-Z]/.test(p) },
  { text: "One number", test: (p: string) => /[0-9]/.test(p) },
  { text: "One special character", test: (p: string) => /[^A-Za-z0-9]/.test(p) },
];

export function validPassword(password = "") {
  return passwordRules.every((rule) => rule.test(password));
}

export function validLocation(lat: any, lng: any) {
  if (!lat || !lng) return false;
  return Math.abs(Number(lat)) <= 90 && Math.abs(Number(lng)) <= 180;
}
