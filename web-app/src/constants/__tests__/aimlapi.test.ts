import { describe, it, expect } from 'vitest'
import { predefinedProviders } from '@/constants/providers'
import { providerModels } from '@/constants/models'
import { resolveProviderCaps } from '@/lib/providerCaps'
import {
  DEFAULT_SEARCH_PROVIDER,
  WEB_SEARCH_PROVIDERS,
  getProviderMeta,
} from '@/hooks/useWebSearchConfig'

const aimlapi = predefinedProviders.find((p) => p.provider === 'aimlapi')

describe('AI/ML API built-in provider', () => {
  it('is listed with the OpenAI-compatible endpoint on api.aimlapi.com', () => {
    expect(aimlapi).toBeDefined()
    const url = new URL(aimlapi!.base_url)
    expect(url.protocol).toBe('https:')
    expect(url.host).toBe('api.aimlapi.com')
    expect(url.pathname).toBe('/v1')
  })

  it('ships without a key and asks the user for one', () => {
    expect(aimlapi!.api_key).toBe('')
    const keySetting = aimlapi!.settings.find((s) => s.key === 'api-key')
    expect(keySetting?.controller_props.type).toBe('password')
    expect(keySetting?.description).toContain('https://aimlapi.com/app/keys')
  })

  it('seeds chat models that support tools', () => {
    expect(aimlapi!.models.length).toBeGreaterThan(0)
    for (const model of aimlapi!.models) {
      expect(model.id).toMatch(/^[a-z0-9-]+\/[a-z0-9.-]+$/)
      expect(model.capabilities).toEqual(
        expect.arrayContaining(['completion', 'tools'])
      )
    }
  })

  it('keeps OpenAI first, so the default provider order is unchanged', () => {
    expect(predefinedProviders[0].provider).toBe('openai')
    expect(predefinedProviders.at(-1)?.provider).toBe('aimlapi')
  })

  it('has model metadata and its own sampler capabilities', () => {
    expect(providerModels.aimlapi?.supportsToolCalls).toBe(true)
    expect(providerModels.aimlapi?.supportsStreaming).toBe(true)
    const caps = resolveProviderCaps('aimlapi')
    // Not the permissive fallback used for unknown custom providers.
    expect(caps).not.toBe(resolveProviderCaps('some-custom-provider'))
    expect(caps.supported.has('penalties')).toBe(true)
  })
})

describe('AI/ML API web search backend', () => {
  it('is selectable next to the default, needs a key, and uses the shared secret id', () => {
    const meta = WEB_SEARCH_PROVIDERS.find((p) => p.id === 'aimlapi')
    expect(meta).toMatchObject({
      label: 'AI/ML API',
      keyless: false,
      secretKey: 'aimlapi-api-key',
    })
    expect(getProviderMeta('aimlapi').id).toBe('aimlapi')
    // Listed after the default, which stays Exa.
    expect(DEFAULT_SEARCH_PROVIDER).toBe('exa')
    expect(WEB_SEARCH_PROVIDERS[0].id).toBe('exa')
  })
})
