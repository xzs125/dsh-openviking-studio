/**
 * @dsh-external/dsh-openviking-studio — host 侧：给 client 面板提供一个
 * OpenViking 连接状态 API（代理 127.0.0.1:1933/health）。客户端面板本身
 * 用 iframe 直接内嵌 Web Studio，不经过这里。
 */
import type { Context } from 'cordis'
import { defineTool } from '@deepseek-ai/dsh-tools'
import z from 'schemastery'

export const name = '@dsh-external/dsh-openviking-studio'
export const inject = ['webServer', 'tools']

export interface Config {
  /** OpenViking 服务地址（用于健康检查）。 */
  endpoint: string
  /** 面板页签标题。 */
  label: string
}

export const Config = z.object({
  endpoint: z.string().default('http://127.0.0.1:1933'),
  label: z.string().default('OpenViking Studio'),
})

export function apply(ctx: Context, config: Config): void {
  const api = ctx as unknown as {
    webServer: { register(route: unknown): unknown }
    tools: { register(tool: unknown): unknown }
    effect(callback: () => unknown, label?: string): unknown
  }

  const base = String(config.endpoint).replace(/\/+$/, '')

  api.effect(() => api.webServer.register({
    kind: 'prefix',
    path: '/@dsh-external/dsh-openviking-studio/api',
    handler: async (req: any, res: any) => {
      const url = req.url || ''
      if (url.includes('/status')) {
        let payload: Record<string, unknown>
        try {
          const ctrl = new AbortController()
          const timer = setTimeout(() => ctrl.abort(), 4000)
          const r = await fetch(`${base}/health`, { signal: ctrl.signal })
          clearTimeout(timer)
          const body = await r.json().catch(() => ({}))
          payload = {
            ok: r.ok && body?.healthy !== false,
            status: r.status,
            version: body?.version ?? null,
            endpoint: base,
          }
        } catch (err) {
          payload = {
            ok: false,
            status: 0,
            error: err instanceof Error ? err.message : String(err),
            endpoint: base,
          }
        }
        res.writeHead(200, { 'content-type': 'application/json; charset=utf-8' })
        res.end(JSON.stringify(payload))
        return
      }
      res.writeHead(404, { 'content-type': 'application/json; charset=utf-8' })
      res.end(JSON.stringify({ error: 'not found' }))
    },
  }), '@dsh-external/dsh-openviking-studio: status api')

  api.effect(() => api.tools.register(defineTool({
    name: '_dsh_external_dsh_openviking_studio_status',
    description: 'Check whether the OpenViking server reachable from this DSH host is healthy',
    parameters: {},
    output: {
      schema: { type: 'string' },
      render: (_args: unknown, value: unknown) => [{ type: 'text', text: String(value) }],
    },
    async execute() {
      try {
        const ctrl = new AbortController()
        const timer = setTimeout(() => ctrl.abort(), 4000)
        const r = await fetch(`${base}/health`, { signal: ctrl.signal })
        clearTimeout(timer)
        const body = await r.json().catch(() => ({}))
        return JSON.stringify({ ok: r.ok && body?.healthy !== false, version: body?.version ?? null, endpoint: base })
      } catch (err) {
        return JSON.stringify({ ok: false, error: err instanceof Error ? err.message : String(err), endpoint: base })
      }
    },
  })), '@dsh-external/dsh-openviking-studio: status tool')
}
