import { renderHook, waitFor } from '@testing-library/react'
import type { MatchingPageProps } from '../pages/MatchingPage'
import { getMatchGroups, getMatchInfo } from '../api/middleware'
import { useMatchingSession } from './useMatchingSession'

vi.mock('../api/middleware', () => ({
  getMatchGroups: vi.fn(),
  getMatchInfo: vi.fn(),
}))

vi.mock('../api/userInput', () => ({
  getAllUserInput: vi.fn(),
  getLatestUserInput: vi.fn(),
  postUserInput: vi.fn(),
}))

const props = {
  action: { fetchAll: vi.fn() },
  state: {
    conditions: [],
    config: { groups: [], fields: [] },
    criteria: [],
    studies: [],
  },
  status: 'success',
  importantQuestionsConfig: { groups: [] },
} as unknown as MatchingPageProps

test('loads all match groups separately for the map view', async () => {
  const paginatedGroups = { matched: [1], undetermined: [], unmatched: [] }
  const allGroups = { matched: [1, 2, 3, 4, 5], undetermined: [6], unmatched: [] }

  vi.mocked(getMatchInfo).mockResolvedValue({
    groups: paginatedGroups,
    match_details: {},
    total_counts: { matched: 5, undetermined: 1, unmatched: 0 },
    all_unmatched: [],
  })
  vi.mocked(getMatchGroups).mockResolvedValue(allGroups)

  const { result } = renderHook(() => useMatchingSession(props))

  await waitFor(() => {
    expect(result.current.matchGroups).toEqual(paginatedGroups)
    expect(result.current.allMatchGroups).toEqual(allGroups)
  })
  expect(getMatchGroups).toHaveBeenCalledWith({}, undefined)
})
