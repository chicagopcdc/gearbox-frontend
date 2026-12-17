import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes } from 'react-router-dom'

import { AdminPage } from './AdminPage'

function Broken(): JSX.Element {
  throw new Error('gearbox-matching is down')
}

function renderAdmin(initialPath: string, isAdmin = true) {
  return render(
    <MemoryRouter initialEntries={[initialPath]}>
      <Routes>
        <Route path="/" element={<h1>Home</h1>} />
        <Route path="/admin" element={<AdminPage isAdmin={isAdmin} />}>
          <Route path="input-form-builder" element={<Broken />} />
          <Route
            path="criteria-value-assignment"
            element={<p>Criteria value assignment works</p>}
          />
        </Route>
      </Routes>
    </MemoryRouter>
  )
}

describe('AdminPage', () => {
  beforeEach(() => {
    // React logs the caught render error; keep the test output readable
    vi.spyOn(console, 'error').mockImplementation(() => {})
  })
  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('redirects to the home page when the user cannot use the admin tools', () => {
    renderAdmin('/admin/input-form-builder', false)
    expect(screen.getByRole('heading', { name: 'Home' })).toBeInTheDocument()
  })

  it('shows a message instead of crashing when an admin tool throws', () => {
    renderAdmin('/admin/input-form-builder')
    expect(screen.getByRole('alert')).toHaveTextContent(
      'could not be displayed'
    )
    // the admin navigation is still usable
    expect(
      screen.getByRole('link', { name: 'Criteria Value Assignment' })
    ).toBeInTheDocument()
  })

  it('recovers when navigating to another admin tool', async () => {
    renderAdmin('/admin/input-form-builder')
    expect(screen.getByRole('alert')).toBeInTheDocument()

    await userEvent.click(
      screen.getByRole('link', { name: 'Criteria Value Assignment' })
    )

    expect(
      screen.getByText('Criteria value assignment works')
    ).toBeInTheDocument()
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })
})
