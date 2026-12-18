import { act, fireEvent, render, screen, waitFor } from '@testing-library/react'
import type { Mock } from 'vitest'
import {
  createStudyAlgorithm,
  updateStudyAlgorithm,
} from '../api/studyAlgorithm'
import { useQueryBuilderState } from '../hooks/useQueryBuilderState'
import { Criterion, MatchFormConfig, StudyVersion } from '../model'
import { initialQueryBuilderConfig, getInitQueryValue } from '../utils'
import { Utils as QbUtils } from '@react-awesome-query-builder/ui'
import { BooleanLogicBuilder } from './BooleanLogicBuilder'
import { CriteriaBuilderModal } from './CriteriaBuilderModal'

vi.mock('../api/studyAlgorithm', () => ({
  createStudyAlgorithm: vi.fn(),
  updateStudyAlgorithm: vi.fn(),
}))

vi.mock('../hooks/useQueryBuilderState', () => ({
  useQueryBuilderState: vi.fn(),
}))

vi.mock('@react-awesome-query-builder/ui', async () => {
  const actual = await vi.importActual<
    typeof import('@react-awesome-query-builder/ui')
  >('@react-awesome-query-builder/ui')
  return {
    ...actual,
    Query: () => <div data-testid="mock-query-builder" />,
  }
})

const createMock = createStudyAlgorithm as Mock
const updateMock = updateStudyAlgorithm as Mock
const useQueryBuilderStateMock = useQueryBuilderState as Mock

const mockStudyVersion: StudyVersion = {
  id: 10,
  study_version_num: 1,
  study: {
    id: 1,
    code: 'ST-01',
    name: 'Sample Study',
    create_date: null,
    active: true,
    description: '',
    links: [],
    sites: [],
    follow_up_info: null,
  },
  study_algorithm_engine_id: 42,
  eligibility_criteria_id: 7,
  status: 'IN_PROCESS',
}

const mockMatchForm: MatchFormConfig = {
  categories: [],
} as unknown as MatchFormConfig

const mockCriteria: Criterion[] = []

function setupQueryBuilderState(
  studyVersion: StudyVersion | null = mockStudyVersion
) {
  const tree = QbUtils.checkTree(
    QbUtils.loadTree(getInitQueryValue()),
    initialQueryBuilderConfig
  )
  useQueryBuilderStateMock.mockReturnValue([
    studyVersion,
    { tree, config: initialQueryBuilderConfig },
    'success',
    vi.fn(),
    vi.fn(),
  ])
}

beforeEach(() => {
  createMock.mockReset()
  updateMock.mockReset()
  useQueryBuilderStateMock.mockReset()
  setupQueryBuilderState()
})

afterEach(() => {
  vi.useRealTimers()
  vi.restoreAllMocks()
})

test('disables Save while request is in flight and prevents duplicate requests', async () => {
  let resolveSave!: (value: unknown) => void
  updateMock.mockReturnValue(
    new Promise((resolve) => {
      resolveSave = resolve
    })
  )
  const closeModal = vi.fn()
  const onSaveSuccess = vi.fn()

  render(
    <CriteriaBuilderModal
      matchForm={mockMatchForm}
      criteriaNotInMatchForm={mockCriteria}
      studyVersionId={10}
      closeModal={closeModal}
      onSaveSuccess={onSaveSuccess}
    />
  )

  const saveButton = screen.getByRole('button', { name: 'Save' })
  fireEvent.click(saveButton)
  fireEvent.click(saveButton)

  expect(updateMock).toHaveBeenCalledTimes(1)
  expect(screen.getByRole('button', { name: 'Saving…' })).toBeDisabled()

  resolveSave({})
  await waitFor(() => expect(closeModal).toHaveBeenCalledTimes(1))
  expect(onSaveSuccess).toHaveBeenCalledTimes(1)
})

test('shows inline error on save failure and keeps modal open', async () => {
  vi.spyOn(console, 'error').mockImplementation(() => {})
  setupQueryBuilderState({
    ...mockStudyVersion,
    study_algorithm_engine_id: 0,
  })
  createMock.mockRejectedValueOnce(new Error('Network error'))
  const closeModal = vi.fn()
  const onSaveSuccess = vi.fn()

  render(
    <CriteriaBuilderModal
      matchForm={mockMatchForm}
      criteriaNotInMatchForm={mockCriteria}
      studyVersionId={10}
      closeModal={closeModal}
      onSaveSuccess={onSaveSuccess}
    />
  )

  fireEvent.click(screen.getByRole('button', { name: 'Save' }))

  expect(await screen.findByRole('alert')).toHaveTextContent(
    'Failed to save eligibility criteria. Please try again.'
  )
  expect(closeModal).not.toHaveBeenCalled()
  expect(onSaveSuccess).not.toHaveBeenCalled()
  expect(screen.getByRole('button', { name: 'Save' })).toBeEnabled()

  createMock.mockResolvedValueOnce({})
  fireEvent.click(screen.getByRole('button', { name: 'Save' }))

  await waitFor(() => expect(closeModal).toHaveBeenCalledTimes(1))
  expect(onSaveSuccess).toHaveBeenCalledTimes(1)
})

test('auto-clears Updated Successfully in BooleanLogicBuilder after modal unmounts', async () => {
  vi.useFakeTimers()
  updateMock.mockResolvedValue({})

  render(
    <BooleanLogicBuilder
      gearboxState={{ config: mockMatchForm } as never}
      studyVersion={mockStudyVersion}
      studyVersions={[mockStudyVersion]}
      setStudyVersions={vi.fn()}
      criteriaNotInMatchForm={mockCriteria}
    />
  )

  fireEvent.click(
    screen.getByRole('button', {
      name: 'Open Edit Eligibility Criteria dialog',
    })
  )
  fireEvent.click(screen.getByRole('button', { name: 'Save' }))

  await act(async () => {
    await Promise.resolve()
  })

  expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  expect(screen.getByText('Updated Successfully')).toBeInTheDocument()

  act(() => {
    vi.advanceTimersByTime(3000)
  })

  expect(screen.queryByText('Updated Successfully')).not.toBeInTheDocument()
})
