import { renderHook } from '@testing-library/react'

const mockInitialize = vi.fn()
const mockSet = vi.fn()
vi.mock('react-ga4', () => ({
  default: { initialize: mockInitialize, set: mockSet, event: vi.fn() },
}))

async function loadHook(trackingId: string) {
  vi.resetModules()
  vi.stubEnv('REACT_APP_GA_TRACKING_ID', trackingId)
  return (await import('./useGoogleAnalytics')).useGoogleAnalytics
}

beforeEach(() => {
  mockInitialize.mockClear()
  mockSet.mockClear()
})
afterEach(() => vi.unstubAllEnvs())

test('initializes once and sets the user id only when it changes', async () => {
  const useGoogleAnalytics = await loadHook('G-TEST')
  const { rerender } = renderHook(({ id }) => useGoogleAnalytics(id), {
    initialProps: { id: 'user-1' },
  })
  rerender({ id: 'user-1' })
  rerender({ id: 'user-1' })

  expect(mockInitialize).toHaveBeenCalledTimes(1)
  expect(mockInitialize).toHaveBeenCalledWith('G-TEST')
  expect(mockSet).toHaveBeenCalledTimes(1)

  rerender({ id: 'user-2' })
  expect(mockInitialize).toHaveBeenCalledTimes(1)
  expect(mockSet).toHaveBeenLastCalledWith({ userId: 'user-2' })
})

test('does not initialize again when the hook is used in several components', async () => {
  const useGoogleAnalytics = await loadHook('G-TEST')
  renderHook(() => useGoogleAnalytics('user-1'))
  renderHook(() => useGoogleAnalytics('user-1'))
  expect(mockInitialize).toHaveBeenCalledTimes(1)
})

test('does not set an empty user id', async () => {
  const useGoogleAnalytics = await loadHook('G-TEST')
  renderHook(() => useGoogleAnalytics(''))
  expect(mockSet).not.toHaveBeenCalled()
})

test('does nothing without a valid tracking id', async () => {
  const useGoogleAnalytics = await loadHook('')
  renderHook(() => useGoogleAnalytics('user-1'))
  expect(mockInitialize).not.toHaveBeenCalled()
  expect(mockSet).not.toHaveBeenCalled()
})
