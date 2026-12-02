const WELCOME_KEY = "bbf_welcome_seen";
const SAVE_EMAIL_KEY = "bbf_saved_email";

export function hasSeenWelcome(): boolean {
  if (typeof window === "undefined") return false;
  return localStorage.getItem(WELCOME_KEY) === "1";
}

export function markWelcomeSeen(): void {
  localStorage.setItem(WELCOME_KEY, "1");
}

export function getSavedEmail(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem(SAVE_EMAIL_KEY);
}

export function setSavedEmail(email: string | null): void {
  if (typeof window === "undefined") return;
  if (email) localStorage.setItem(SAVE_EMAIL_KEY, email);
  else localStorage.removeItem(SAVE_EMAIL_KEY);
}
