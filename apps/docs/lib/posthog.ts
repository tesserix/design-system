'use client'

import posthog, { type CaptureResult } from 'posthog-js'

// Campaign attribution is the only query data worth keeping. Any other
// parameter (tokens, session ids, emails in links) is dropped before sending.
const KEEP_PARAMS = new Set([
  'utm_source',
  'utm_medium',
  'utm_campaign',
  'utm_term',
  'utm_content',
  'gclid',
  'fbclid',
  'ref',
])

const URL_KEY = /url|pathname|referrer/i

function scrubUrl(value: string, origin: string): string {
  if (value.startsWith('/')) {
    return scrubUrl(new URL(value, origin).toString(), origin).slice(origin.length)
  }
  let url: URL
  try {
    url = new URL(value)
  } catch {
    return value
  }
  if (url.origin !== origin) return value
  for (const key of [...url.searchParams.keys()]) {
    if (!KEEP_PARAMS.has(key)) url.searchParams.delete(key)
  }
  url.hash = ''
  return url.toString()
}

function scrubProps(props: Record<string, unknown> | undefined, origin: string): void {
  if (!props) return
  for (const [key, value] of Object.entries(props)) {
    if (typeof value === 'string' && URL_KEY.test(key)) props[key] = scrubUrl(value, origin)
  }
}

function scrubEvent(event: CaptureResult | null): CaptureResult | null {
  if (!event) return event
  const origin = window.location.origin
  scrubProps(event.properties, origin)
  scrubProps(event.$set, origin)
  scrubProps(event.$set_once, origin)
  return event
}

/**
 * Starts PostHog once, cookieless, tagged site=docs so it can share the
 * tesserix PostHog project with the company site and blog. Same setup as
 * tesserix-home and mark8ly, whose test suites cover the scrubbing rules.
 */
export function initPostHog(key: string, host: string): void {
  if (posthog.__loaded) return
  posthog.init(key, {
    api_host: host,
    person_profiles: 'identified_only',
    capture_pageview: 'history_change',
    capture_pageleave: true,
    autocapture: false,
    disable_session_recording: true,
    disable_surveys: true,
    disable_external_dependency_loading: true,
    // No cookies or browser storage; "Enable cookieless tracking" is on in
    // the tesserix PostHog project.
    cookieless_mode: 'always',
    before_send: scrubEvent,
  })
  posthog.register({ site: 'docs' })
}
