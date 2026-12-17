import { render, screen } from '@testing-library/react'

import App from './App'

// An authenticated, registered data manager (i.e. allowed to use the admin tools)
vi.mock('./hooks/useAuth', () => ({
  default: () => ({
    isAuthenticated: true,
    isRegistered: true,
    hasDocsToBeReviewed: false,
    loadingStatus: 'success',
    user: {
      sub: 1,
      username: 'manager@example.org',
      authz: {
        '/portal': [{ method: 'access', service: 'portal' }],
        '/services/gearbox/data-manager': [
          { method: 'access', service: 'gearbox' },
        ],
      },
      docs_to_be_reviewed: [],
    },
    register: vi.fn(),
    reviewDocuments: vi.fn(),
    signout: vi.fn(),
    fetchAuth: vi.fn(),
  }),
}))
vi.mock('./hooks/useGearboxData', () => ({
  default: () => ({ state: { status: 'loading' } }),
}))
// Keep the admin tools themselves (and their API calls) out of this test
vi.mock('./pages/AdminPage', () => ({
  AdminPage: ({ isAdmin }: { isAdmin: boolean }) => (
    <p>{isAdmin ? 'admin tools shown' : 'admin tools blocked'}</p>
  ),
}))

describe('App admin tools setting', () => {
  beforeEach(() => {
    window.history.pushState({}, '', '/about')
  })
  afterEach(() => {
    window.RUNTIME_CONFIG = {}
  })

  it('shows the Admin menu entry by default', () => {
    window.RUNTIME_CONFIG = {}
    render(<App />)
    expect(screen.getAllByText('Admin').length).toBeGreaterThan(0)
  })

  it('hides the Admin menu entry when ENABLE_ADMIN_TOOLS=false', () => {
    window.RUNTIME_CONFIG = { ENABLE_ADMIN_TOOLS: 'false' }
    render(<App />)
    expect(screen.queryByText('Admin')).not.toBeInTheDocument()
  })

  it('passes isAdmin=false to the admin routes when ENABLE_ADMIN_TOOLS=false', () => {
    window.RUNTIME_CONFIG = { ENABLE_ADMIN_TOOLS: 'false' }
    window.history.pushState({}, '', '/admin')
    render(<App />)
    expect(screen.getByText('admin tools blocked')).toBeInTheDocument()
  })

  it('passes isAdmin=true to the admin routes by default', () => {
    window.RUNTIME_CONFIG = {}
    window.history.pushState({}, '', '/admin')
    render(<App />)
    expect(screen.getByText('admin tools shown')).toBeInTheDocument()
  })
})
