import type { Mock } from 'vitest'
import { deployPublishedTrialsToProduction } from './productionDeployment'

const deployProductionDataUrl = 'https://dev.example/deploy'

beforeEach(() => {
  globalThis.fetch = vi.fn()
  window.RUNTIME_CONFIG = {
    DEPLOY_PRODUCTION_DATA_URL: deployProductionDataUrl,
  }
  Object.defineProperty(document, 'cookie', {
    configurable: true,
    value: 'csrftoken=test-token',
  })
})

test('deploys staged trials with a single request', async () => {
  const fetchMock = globalThis.fetch as Mock
  fetchMock.mockResolvedValueOnce({ ok: true, status: 200 })

  await deployPublishedTrialsToProduction()

  expect(fetchMock).toHaveBeenCalledTimes(1)
  expect(fetchMock).toHaveBeenCalledWith(
    deployProductionDataUrl,
    expect.objectContaining({ method: 'POST', credentials: 'include' })
  )
})

test('reports when deploying staged trials fails', async () => {
  const fetchMock = globalThis.fetch as Mock
  fetchMock.mockResolvedValueOnce({ ok: false, status: 500 })

  await expect(deployPublishedTrialsToProduction()).rejects.toThrow(
    'Unable to deploy staged trials to production.'
  )
  expect(fetchMock).toHaveBeenCalledTimes(1)
})

test('does not deploy when the runtime endpoint configuration is missing', async () => {
  window.RUNTIME_CONFIG = {}

  await expect(deployPublishedTrialsToProduction()).rejects.toThrow(
    'Production deployment endpoint is not configured.'
  )
  expect(globalThis.fetch).not.toHaveBeenCalled()
})
