import { route } from '../route'

/** How a confirmation link turned out. None of them carries anything about the subscriber. */
export type ConfirmationOutcome = 'confirmed' | 'used' | 'expired' | 'unknown'

/** The calls of the newsletter a visitor can make. */
export const newsletter = {
  subscribe: route.post<{ email: string }, { resend_after_minutes: number, message: string }>('/newsletter/subscribe'),
  confirm: (token: string) =>
    route.post<Record<string, never>, { outcome: ConfirmationOutcome, lifetime_days: number, message: string }>(`/newsletter/verify/${encodeURIComponent(token)}`),
  unsubscribe: (subscriber: string, signature: string) =>
    route.post<Record<string, never>, { message: string }>(`/newsletter/unsubscribe/${encodeURIComponent(subscriber)}/${encodeURIComponent(signature)}`),
}
