'use client'

import { useEffect, useState } from 'react'
import { OpenPanelComponent } from '@openpanel/nextjs'

import { initPostHog } from '../lib/posthog'

interface AnalyticsConfig {
  clientId: string | null
  apiUrl: string | null
  scriptUrl: string | null
  posthogKey: string | null
  posthogHost: string | null
}

// Self-hosted OpenPanel at analytics.tesserix.app, with PostHog Cloud (EU)
// running alongside while it takes over. No client id means no-op,
// so local dev and a first deploy before the project-init job runs stay quiet.
export function Analytics() {
  const [config, setConfig] = useState<AnalyticsConfig | null>(null)

  useEffect(() => {
    let cancelled = false
    fetch('/api/analytics-config')
      .then((response) => (response.ok ? response.json() : null))
      .then((loaded) => {
        if (!cancelled) setConfig(loaded)
      })
      .catch(() => {})
    return () => {
      cancelled = true
    }
  }, [])

  useEffect(() => {
    if (config?.posthogKey && config.posthogHost) {
      initPostHog(config.posthogKey, config.posthogHost)
    }
  }, [config])

  if (!config?.clientId) {
    return null
  }

  return (
    <OpenPanelComponent
      clientId={config.clientId}
      apiUrl={config.apiUrl ?? undefined}
      scriptUrl={config.scriptUrl ?? undefined}
      trackScreenViews
      trackOutgoingLinks
      trackAttributes
    />
  )
}
