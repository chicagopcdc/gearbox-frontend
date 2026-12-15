import type { MockedFunction } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import Header from './Header'
import useScreenSize from '../hooks/useScreenSize'
import { getVersion } from '../api/middleware'

vi.mock('../hooks/useScreenSize')
vi.mock('../api/middleware')

const mockUseScreenSize = useScreenSize as MockedFunction<typeof useScreenSize>
const mockGetVersion = getVersion as MockedFunction<typeof getVersion>

function renderHeader(
  props: Partial<React.ComponentProps<typeof Header>> = {}
) {
  return render(
    <MemoryRouter>
      <div>
        <Header
          isAuthenticated={true}
          isAdmin={false}
          username="testuser"
          onLogout={vi.fn()}
          {...props}
        />
        <div data-testid="outside">Outside content</div>
      </div>
    </MemoryRouter>
  )
}

beforeEach(() => {
  mockGetVersion.mockResolvedValue('1.0.0')
  mockUseScreenSize.mockReturnValue({
    current: 'sm',
    xsAndDown: false,
    xsAndUp: true,
    smAndDown: true,
    smAndUp: true,
    mdAndDown: true,
    mdAndUp: false,
    lgAndDown: true,
    lgAndUp: false,
    xlAndDown: true,
    xlAndUp: false,
  })
})

describe('Header menus', () => {
  test('mobile Menu button has type="button" and tracks aria-expanded', async () => {
    const user = userEvent.setup()
    renderHeader()

    const menuButton = screen.getByRole('button', { name: /menu/i })
    expect(menuButton).toHaveAttribute('type', 'button')
    expect(menuButton).toHaveAttribute('aria-expanded', 'false')

    await user.click(menuButton)
    expect(menuButton).toHaveAttribute('aria-expanded', 'true')
    expect(screen.getByText('ABOUT GEARBOx')).toBeInTheDocument()

    await user.click(menuButton)
    expect(menuButton).toHaveAttribute('aria-expanded', 'false')
    expect(screen.queryByText('ABOUT GEARBOx')).not.toBeInTheDocument()
  })

  test('UserActionButton has type="button" and tracks aria-expanded', async () => {
    const user = userEvent.setup()
    renderHeader()

    const userButton = screen.getByRole('button', { name: 'User action' })
    expect(userButton).toHaveAttribute('type', 'button')
    expect(userButton).toHaveAttribute('aria-expanded', 'false')

    await user.click(userButton)
    expect(userButton).toHaveAttribute('aria-expanded', 'true')
    await waitFor(() => {
      expect(screen.getByText('testuser')).toBeInTheDocument()
    })

    await user.click(userButton)
    expect(userButton).toHaveAttribute('aria-expanded', 'false')
    expect(screen.queryByText('testuser')).not.toBeInTheDocument()
  })

  test('closes mobile menu on Escape key and outside click', async () => {
    const user = userEvent.setup()
    renderHeader()

    const menuButton = screen.getByRole('button', { name: /menu/i })
    await user.click(menuButton)
    expect(menuButton).toHaveAttribute('aria-expanded', 'true')

    await user.keyboard('{Escape}')
    expect(menuButton).toHaveAttribute('aria-expanded', 'false')
    expect(screen.queryByText('ABOUT GEARBOx')).not.toBeInTheDocument()

    await user.click(menuButton)
    expect(menuButton).toHaveAttribute('aria-expanded', 'true')

    await user.click(screen.getByTestId('outside'))
    expect(menuButton).toHaveAttribute('aria-expanded', 'false')
    expect(screen.queryByText('ABOUT GEARBOx')).not.toBeInTheDocument()
  })

  test('closes UserActionCard on Escape key and outside click, but stays open on inside click', async () => {
    const user = userEvent.setup()
    renderHeader()

    const userButton = screen.getByRole('button', { name: 'User action' })
    await user.click(userButton)
    await waitFor(() => {
      expect(screen.getByText('testuser')).toBeInTheDocument()
    })

    await user.click(screen.getByText('testuser'))
    expect(userButton).toHaveAttribute('aria-expanded', 'true')
    expect(screen.getByText('testuser')).toBeInTheDocument()

    await user.keyboard('{Escape}')
    expect(userButton).toHaveAttribute('aria-expanded', 'false')
    expect(screen.queryByText('testuser')).not.toBeInTheDocument()

    await user.click(userButton)
    await waitFor(() => {
      expect(screen.getByText('testuser')).toBeInTheDocument()
    })

    await user.click(screen.getByTestId('outside'))
    expect(userButton).toHaveAttribute('aria-expanded', 'false')
    expect(screen.queryByText('testuser')).not.toBeInTheDocument()
  })
})
