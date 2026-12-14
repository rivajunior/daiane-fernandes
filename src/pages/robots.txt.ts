import type { APIRoute } from 'astro'

import { buildRobots } from '../lib/seo.ts'

export const GET: APIRoute = () =>
  new Response(buildRobots(), { headers: { 'content-type': 'text/plain; charset=utf-8' } })
