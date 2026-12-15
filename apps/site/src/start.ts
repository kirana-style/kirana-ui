/** What every request the Worker answers goes through (TanStack Start reads this file by its name). */
import { createMiddleware, createStart } from "@tanstack/react-start"

import { headersFor } from "@/lib/response-headers"

const headers = createMiddleware().server(async ({ next, request }) => {
  const result = await next()
  for (const [name, value] of Object.entries(headersFor(request.url)))
    result.response.headers.set(name, value)
  return result
})

export const startInstance = createStart(() => ({
  requestMiddleware: [headers],
}))
