import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import LoginPage from './LoginPage'
import { loginWithGoogle } from '../api/auth'

jest.mock('../api/auth', () => ({
  loginWithGoogle: jest.fn(),
}))

test('renders Google login button with accessible label and type="button"', async () => {
  const user = userEvent.setup()
  render(<LoginPage />)

  const button = screen.getByRole('button', { name: 'Log in with Google' })
  expect(button).toBeInTheDocument()
  expect(button).toHaveAttribute('type', 'button')

  await user.click(button)
  expect(loginWithGoogle).toHaveBeenCalledTimes(1)
  expect(loginWithGoogle).toHaveBeenCalledWith()
})
