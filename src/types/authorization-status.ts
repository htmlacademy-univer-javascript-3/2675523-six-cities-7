export const AuthorizationStatus = {
  Unknown: 'UNKNOWN',
  Unauthenticated: 'UNAUTHENTICATED',
  Authenticated: 'AUTHENTICATED',
} as const;

export type AuthorizationStatus = typeof AuthorizationStatus[keyof typeof AuthorizationStatus];
