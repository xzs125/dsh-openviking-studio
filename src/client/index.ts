/**
 * @dsh-external/dsh-openviking-studio — client 面板（conversation.view slot）。
 * 注册一个「OpenViking Studio」React 组件作为会话视图页签，iframe 内嵌
 * 本地 OpenViking Web Studio（http://127.0.0.1:1933/studio/），顶部一条
 * 连接状态（读 host 侧 /api/status）。
 */
import { createElement, useEffect, useState } from 'react'
import type {} from '@deepseek-ai/dsh-client-ui-conversation/client'
import type { SlotsService } from '@deepseek-ai/dsh-client-ui-slots'

type ClientContext = {
  slots: SlotsService
}

export const inject = ['slots']

const STUDIO_URL = 'http://127.0.0.1:1933/studio/'
const STATUS_API = '/@dsh-external/dsh-openviking-studio/api/status'

type Status = { text: string; color: string }

function StudioPanel(_props: unknown): React.ReactNode {
  const [status, setStatus] = useState<Status>({ text: '连接中…', color: '#888' })

  useEffect(() => {
    let alive = true
    fetch(STATUS_API, { headers: { accept: 'application/json' } })
      .then((r) => r.json().catch(() => ({})))
      .then((d: { ok?: boolean; version?: string; error?: string }) => {
        if (!alive) return
        if (d && d.ok) {
          setStatus({ text: `● 已连接${d.version ? ` · v${d.version}` : ''}`, color: '#16a34a' })
        } else {
          setStatus({ text: `○ 未连接${d && d.error ? ` · ${d.error}` : ''}`, color: '#dc2626' })
        }
      })
      .catch(() => {
        if (alive) setStatus({ text: '○ 状态查询失败', color: '#dc2626' })
      })
    return () => { alive = false }
  }, [])

  return createElement(
    'div',
    { style: { width: '100%', height: '100%', display: 'flex', flexDirection: 'column', background: '#fff', color: '#1f2328' } },
    createElement(
      'div',
      { style: { display: 'flex', alignItems: 'center', gap: 10, padding: '8px 14px', borderBottom: '1px solid rgba(128,128,128,0.25)', font: '12px/1.4 system-ui, -apple-system, sans-serif' } },
      createElement('span', { style: { fontWeight: 600 } }, 'OpenViking Studio'),
      createElement('span', { style: { color: status.color } }, status.text),
      createElement('a', { href: STUDIO_URL, target: '_blank', rel: 'noreferrer', style: { marginLeft: 'auto', textDecoration: 'none', color: '#2563eb' } }, '新窗口打开 ↗'),
    ),
    createElement('iframe', {
      src: STUDIO_URL,
      title: 'OpenViking Web Studio',
      style: { flex: 1, width: '100%', border: 'none', background: '#fff' },
    }),
  )
}

export function apply(ctx: ClientContext): void {
  ctx.effect(() =>
    ctx.slots.inject('conversation.view', () =>
      ctx.slots.register({
        name: 'conversation.view',
        id: 'openviking-studio',
        order: 20,
        label: () => 'OpenViking Studio',
        inject: () => ({}),
      }, StudioPanel),
    ),
    '@dsh-external/dsh-openviking-studio: panel',
  )
}
