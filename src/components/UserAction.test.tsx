import type { Mock } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import { getVersion } from '../api/middleware'
import { UserActionCard } from './UserAction'

vi.mock('../api/middleware', () => ({
  getVersion: vi.fn(),
}))

const getVersionMock = getVersion as Mock

beforeEach(() => {
  getVersionMock.mockReset()
})

afterEach(() => {
  vi.restoreAllMocks()
})

test('renders middleware version when getVersion resolves', async () => {
  getVersionMock.mockResolvedValue('1.2.3')

  render(<UserActionCard username="testuser" onLogout={vi.fn()} />)

  expect(
    await screen.findByText('Gearbox Middleware version: 1.2.3')
  ).toBeInTheDocument()
})

test('renders Unavailable when getVersion rejects', async () => {
  getVersionMock.mockRejectedValue(new Error('Network error'))

  render(<UserActionCard username="testuser" onLogout={vi.fn()} />)

  expect(
    await screen.findByText('Gearbox Middleware version: Unavailable')
  ).toBeInTheDocument()
})

test('does not update state when unmounted before getVersion resolves', async () => {
  let resolveVersion!: (value: string) => void
  getVersionMock.mockReturnValue(
    new Promise<string>((resolve) => {
      resolveVersion = resolve
    })
  )
  const consoleErrorSpy = vi
    .spyOn(console, 'error')
    .mockImplementation(() => {})

  const { unmount } = render(
    <UserActionCard username="testuser" onLogout={vi.fn()} />
  )
  unmount()

  resolveVersion('1.2.3')
  await waitFor(() => expect(getVersionMock).toHaveBeenCalledTimes(1))
  expect(consoleErrorSpy).not.toHaveBeenCalled()
})

test('does not cause unhandled rejection when unmounted before getVersion rejects', async () => {
  let rejectVersion!: (reason?: unknown) => void
  getVersionMock.mockReturnValue(
    new Promise<string>((_, reject) => {
      rejectVersion = reject
    })
  )
  const consoleErrorSpy = vi
    .spyOn(console, 'error')
    .mockImplementation(() => {})

  const { unmount } = render(
    <UserActionCard username="testuser" onLogout={vi.fn()} />
  )
  unmount()

  rejectVersion(new Error('Network error'))
  await waitFor(() => expect(getVersionMock).toHaveBeenCalledTimes(1))
  expect(consoleErrorSpy).not.toHaveBeenCalled()
})
