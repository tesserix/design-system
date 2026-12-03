'use client'

import { useEffect, useState } from 'react'

import { initPostHog } from '../lib/posthog'

interface AnalyticsConfig {
  posthogKey: string | null
  posthogHost: string | null
}

// PostHog Cloud (EU). No key means no-op, so local dev stays quiet.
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

  return null
}
