import type { Mock } from 'vitest'
import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { deployPublishedTrialsToProduction } from '../api/productionDeployment'
import { DeployPublishedTrialsButton } from './DeployPublishedTrialsButton'

vi.mock('../api/productionDeployment', () => ({
  deployPublishedTrialsToProduction: vi.fn(),
}))

const deployMock = deployPublishedTrialsToProduction as Mock

beforeEach(() => {
  deployMock.mockReset()
  vi.spyOn(window, 'confirm').mockReturnValue(true)
})

afterEach(() => {
  vi.restoreAllMocks()
})

test('confirms and deploys staged trials to production', async () => {
  deployMock.mockResolvedValue(undefined)
  render(<DeployPublishedTrialsButton isSuperAdmin />)

  fireEvent.click(
    screen.getByRole('button', {
      name: 'Deploy staged trials to production',
    })
  )

  expect(window.confirm).toHaveBeenCalled()
  await waitFor(() => expect(deployMock).toHaveBeenCalledTimes(1))
  expect(
    await screen.findByText(
      'Staged trials were deployed to production. The production site picks up the changes within a few minutes.'
    )
  ).toBeInTheDocument()
})

test('does not deploy when confirmation is cancelled', () => {
  vi.spyOn(window, 'confirm').mockReturnValue(false)
  render(<DeployPublishedTrialsButton isSuperAdmin />)

  fireEvent.click(
    screen.getByRole('button', {
      name: 'Deploy staged trials to production',
    })
  )

  expect(deployMock).not.toHaveBeenCalled()
})

test('shows an error when deployment fails', async () => {
  deployMock.mockRejectedValue(new Error('Deployment failed.'))
  render(<DeployPublishedTrialsButton isSuperAdmin />)

  fireEvent.click(
    screen.getByRole('button', {
      name: 'Deploy staged trials to production',
    })
  )

  expect(await screen.findByRole('alert')).toHaveTextContent(
    'Deployment failed.'
  )
})

test('disables deployment and explains the restriction for regular admins', () => {
  render(<DeployPublishedTrialsButton isSuperAdmin={false} />)

  expect(
    screen.getByRole('button', {
      name: 'Deploy staged trials to production',
    })
  ).toBeDisabled()
  expect(
    screen.getByText(
      'Only super admins can deploy staged trials to production.'
    )
  ).toBeInTheDocument()
})
