import { fireEvent, render } from '@testing-library/react'
import ResultsPanel from './enhanced/ResultsPanel'

const mockTrialMapModalSpy = vi.fn()

vi.mock('./TrialMapModal', () => ({
  __esModule: true,
  default: (props: unknown) => {
    mockTrialMapModalSpy(props)
    return null
  },
}))

test('labels undetermined trial results as potential matches', () => {
  const { getByRole, getByText, queryByText } = render(
    <ResultsPanel
      matchDetails={{}}
      matchGroups={{ matched: [], undetermined: [], unmatched: [] }}
      studies={[]}
      matchCounts={{ matched: 0, undetermined: 12, unmatched: 0 }}
      pageSize={10}
      matchPages={{ matched: 1, undetermined: 1, unmatched: 1 }}
      onChangeMatchPage={vi.fn()}
      onSetMatchPage={vi.fn()}
      isUpdating={false}
    />
  )

  expect(
    getByRole('heading', { name: 'Potential Match (12)' })
  ).toBeInTheDocument()
  expect(getByText('Potential Match: 1-10 of 12')).toBeInTheDocument()
  expect(queryByText(/Undetermined/i)).not.toBeInTheDocument()
})

test('passes the current paginated groups to the map modal', () => {
  const paginatedMatchGroups = { matched: [1], undetermined: [], unmatched: [] }

  const { getByText } = render(
    <ResultsPanel
      matchDetails={{}}
      matchGroups={paginatedMatchGroups}
      studies={[]}
      matchCounts={{ matched: 5, undetermined: 1, unmatched: 0 }}
      pageSize={4}
      matchPages={{ matched: 1, undetermined: 1, unmatched: 1 }}
      onChangeMatchPage={vi.fn()}
      onSetMatchPage={vi.fn()}
      isUpdating={false}
    />
  )

  fireEvent.click(getByText('Map View'))

  expect(mockTrialMapModalSpy).toHaveBeenCalledWith(
    expect.objectContaining({ matchGroups: paginatedMatchGroups })
  )
})
