import { areAdminToolsEnabled } from './adminTools'

describe('areAdminToolsEnabled', () => {
  afterEach(() => {
    window.RUNTIME_CONFIG = {}
  })

  it.each([
    ['false', false],
    ['False', false],
    ['FALSE', false],
    [' false ', false],
    ['true', true],
    ['True', true],
    ['', true],
    ['anything-else', true],
  ])('runtime value %j -> %s', (value, expected) => {
    window.RUNTIME_CONFIG = { ENABLE_ADMIN_TOOLS: value }
    expect(areAdminToolsEnabled()).toBe(expected)
  })

  it('is enabled when the setting is absent (existing deployments)', () => {
    window.RUNTIME_CONFIG = {}
    expect(areAdminToolsEnabled()).toBe(true)
  })

  it('is enabled when runtime config was never loaded', () => {
    // @ts-expect-error simulate a missing runtime-config.js
    window.RUNTIME_CONFIG = undefined
    expect(areAdminToolsEnabled()).toBe(true)
  })
})
