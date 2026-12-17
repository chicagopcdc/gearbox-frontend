import { fireEvent, render } from '@testing-library/react'
import ResultsPanel from './ResultsPanel'

const mockTrialMapModalSpy = vi.fn()

vi.mock('../TrialMapModal', () => ({
  __esModule: true,
  default: (props: unknown) => {
    mockTrialMapModalSpy(props)
    return null
  },
}))

test('passes the full match groups, not the paginated page, to the map modal', () => {
  const paginatedMatchGroups = {
    matched: [1],
    undetermined: [],
    unmatched: [],
  }
  const allMatchGroups = {
    matched: [1, 2, 3, 4, 5],
    undetermined: [6],
    unmatched: [],
  }

  const { getByText } = render(
    <ResultsPanel
      matchDetails={{}}
      matchGroups={paginatedMatchGroups}
      allMatchGroups={allMatchGroups}
      mapErrorDetail={null}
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
    expect.objectContaining({ matchGroups: allMatchGroups })
  )
})

test('shows mapErrorDetail near the Map View button when set', () => {
  const { getByText } = render(
    <ResultsPanel
      matchDetails={{}}
      matchGroups={{ matched: [], undetermined: [], unmatched: [] }}
      allMatchGroups={{ matched: [], undetermined: [], unmatched: [] }}
      mapErrorDetail="Failed to get match groups"
      studies={[]}
      matchCounts={{ matched: 0, undetermined: 0, unmatched: 0 }}
      pageSize={4}
      matchPages={{ matched: 1, undetermined: 1, unmatched: 1 }}
      onChangeMatchPage={vi.fn()}
      onSetMatchPage={vi.fn()}
      isUpdating={false}
    />
  )

  expect(getByText('Failed to get match groups')).toBeInTheDocument()
})
