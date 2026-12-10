let token = "";

export function setAdminCsrf(value: string): void {
  token = value || "";
}

export function adminCsrf(): string {
  return token;
}
