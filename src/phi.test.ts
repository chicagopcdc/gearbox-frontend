import { isPhiEnabled } from './phi'

describe('isPhiEnabled', () => {
  afterEach(() => {
    window.RUNTIME_CONFIG = {}
    vi.unstubAllEnvs()
  })

  it.each([
    ['false', false],
    ['False', false],
    ['', false],
    ['true', true],
    ['True', true],
  ])('runtime value %j -> %s', (value, expected) => {
    window.RUNTIME_CONFIG = { ENABLE_PHI: value }
    vi.stubEnv('ENABLE_PHI', '')
    expect(isPhiEnabled()).toBe(expected)
  })

  it('falls back to the build-time value when runtime is unset', () => {
    window.RUNTIME_CONFIG = {}
    vi.stubEnv('ENABLE_PHI', 'false')
    expect(isPhiEnabled()).toBe(false)
    vi.stubEnv('ENABLE_PHI', 'true')
    expect(isPhiEnabled()).toBe(true)
  })
})
