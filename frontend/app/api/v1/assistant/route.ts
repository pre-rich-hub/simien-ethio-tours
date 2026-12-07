// Pass-through for the assistant's event stream.
//
// Every other /api path reaches the backend through the next.config rewrite.
// This one is a route handler because the rewrite proxy cannot add response
// headers, and nginx in front of the Node app buffers the whole stream into one
// late chunk unless the response says X-Accel-Buffering: no.

export const dynamic = 'force-dynamic'

const FORWARD_REQUEST_HEADERS = [
  'content-type',
  'cookie',
  'user-agent',
  'accept',
  'accept-language',
  'origin',
  'referer',
  'x-forwarded-for',
  'x-real-ip',
]

const FORWARD_RESPONSE_HEADERS = ['content-type', 'cache-control', 'vary']

export async function POST(request: Request): Promise<Response> {
  const apiBase = process.env.API_BASE_URL ?? 'http://localhost:5000'

  const headers = new Headers()
  for (const name of FORWARD_REQUEST_HEADERS) {
    const value = request.headers.get(name)
    if (value) headers.set(name, value)
  }

  let upstream: Response
  try {
    upstream = await fetch(`${apiBase}/api/v1/assistant`, {
      method: 'POST',
      headers,
      body: await request.text(),
      signal: request.signal,
      cache: 'no-store',
    })
  } catch (error) {
    console.error('[assistant proxy] upstream request failed', error)
    return Response.json(
      { success: false, message: 'The AI assistant is unreachable right now.', errors: [] },
      { status: 502 },
    )
  }

  const responseHeaders = new Headers()
  for (const name of FORWARD_RESPONSE_HEADERS) {
    const value = upstream.headers.get(name)
    if (value) responseHeaders.set(name, value)
  }
  for (const cookie of upstream.headers.getSetCookie()) {
    responseHeaders.append('set-cookie', cookie)
  }
  for (const name of ['ratelimit-limit', 'ratelimit-remaining', 'ratelimit-reset', 'ratelimit-policy', 'retry-after']) {
    const value = upstream.headers.get(name)
    if (value) responseHeaders.set(name, value)
  }
  responseHeaders.set('X-Accel-Buffering', 'no')

  return new Response(upstream.body, { status: upstream.status, headers: responseHeaders })
}
