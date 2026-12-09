import { route } from '../route'

/** The calls of the newsletter a visitor can make. */
export const newsletter = {
  subscribe: route.post<{ email: string }, { message: string }>('/newsletter/subscribe'),
}
