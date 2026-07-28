import type { VercelRequest, VercelResponse } from '@vercel/node'
import { parseGenerationOptions } from './_lib/generation.js'
import { isProviderId, routeChat } from './_lib/router.js'
import { voucherError } from './_lib/voucher.js'

export default async function handler(
  req: VercelRequest,
  res: VercelResponse,
) {
  try {
    if (req.method === 'OPTIONS') {
      res.status(204).end()
      return
    }

    if (req.method !== 'POST') {
      res.status(405).json({ error: 'Method not allowed' })
      return
    }

    const body = typeof req.body === 'string' ? JSON.parse(req.body) : req.body
    const provider = body?.provider
    const prompt = typeof body?.prompt === 'string' ? body.prompt.trim() : ''
    const options = parseGenerationOptions(body)
    const voucherIssue = voucherError(body?.voucher)

    if (voucherIssue) {
      res.status(401).json({ error: voucherIssue })
      return
    }

    if (!isProviderId(provider)) {
      res.status(400).json({
        error: 'provider must be one of: gpt, gemini, claude, perplexity',
      })
      return
    }

    if (!prompt) {
      res.status(400).json({ error: 'prompt is required' })
      return
    }

    try {
      const result = await routeChat(provider, prompt, options)
      res.status(200).json(result)
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unknown error'
      res.status(502).json({
        provider,
        model: options.model ?? null,
        error: message,
      })
    }
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error'
    res.status(500).json({ error: message })
  }
}
