// Runs the existing API (frontend/api/[...path].js, written for Vercel) on Netlify.
// It turns Netlify's Request into the req/res shape that handler expects.
import handler from '../../api/[...path].js'

export default async function api(request) {
  const { pathname } = new URL(request.url)
  const path = pathname.replace(/^\/api\/?/, '').replace(/\/+$/, '')

  let body = {}
  if (request.method !== 'GET' && request.method !== 'HEAD') {
    try {
      body = await request.json()
    } catch {
      body = {}
    }
  }

  const req = {
    method: request.method,
    headers: Object.fromEntries(request.headers),
    query: { path: path ? path.split('/') : [] },
    body
  }

  return new Promise((resolve) => {
    let statusCode = 200
    const headers = {}
    const res = {
      setHeader(name, value) {
        headers[name] = value
        return res
      },
      status(code) {
        statusCode = code
        return res
      },
      json(payload) {
        headers['Content-Type'] = 'application/json'
        resolve(new Response(JSON.stringify(payload), { status: statusCode, headers }))
        return res
      }
    }
    handler(req, res)
  })
}

export const config = { path: '/api/*' }
