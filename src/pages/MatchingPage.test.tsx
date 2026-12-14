import { fireEvent, render, screen } from '@testing-library/react'
import { getMatchGroups, getMatchInfo } from '../api/middleware'
import { fetchGearbox } from '../api/utils'
import MatchingPage from './MatchingPage'

jest.mock('../api/utils')
jest.mock('../api/middleware')
jest.mock('../components/MatchResult', () => () => null)

const noSavedAnswers = { detail: "Saved input not found for user 'test-user'" }
const latestInputEndpoint = '/gearbox-middleware/user-input/latest'
const emptyGroups = { matched: [], unmatched: [], undetermined: [] }
const savedAnswerField = { name: 'Test answer' }
const fetchSavedAnswers = fetchGearbox as jest.Mock
const fetchMatchGroups = getMatchGroups as jest.Mock
const fetchMatchInfo = getMatchInfo as jest.Mock

beforeEach(() => {
  jest.clearAllMocks()
  fetchMatchGroups.mockResolvedValue(emptyGroups)
  fetchMatchInfo.mockResolvedValue({
    groups: emptyGroups,
    match_details: {},
    total_counts: { matched: 0, unmatched: 0, undetermined: 0 },
    all_unmatched: [],
  })
})

function renderMatchingPage() {
  render(
    <MatchingPage
      action={{ fetchAll: jest.fn() }}
      state={{
        conditions: [
          { studyId: 1, algorithm: { operator: 'AND', criteria: [1] } },
        ],
        config: {
          groups: [{ id: 1, name: 'Questions' }],
          fields: [
            {
              id: 42,
              groupId: 1,
              type: 'text',
              name: 'test-answer',
              label: savedAnswerField.name,
            },
          ],
        },
        criteria: [{ id: 1, fieldId: 42, fieldValue: 'yes', operator: 'eq' }],
        studies: [
          {
            id: 1,
            code: 'TEST',
            name: 'Test study',
            create_date: null,
            active: true,
            description: '',
            links: [],
            sites: [],
            follow_up_info: null,
          },
        ],
      }}
      status="success"
      importantQuestionsConfig={{ groups: [] }}
    />
  )
}

function savedAnswersResponse(status: number, body: unknown) {
  return { ok: status === 200, status, json: async () => body }
}

test.each([
  [
    'service failure',
    savedAnswersResponse(500, { detail: 'Service unavailable' }),
  ],
  [
    'no-profile detail with a server error',
    savedAnswersResponse(500, noSavedAnswers),
  ],
  [
    'unrelated 404',
    savedAnswersResponse(404, { detail: 'Endpoint is not active' }),
  ],
  [
    'misleading 404',
    savedAnswersResponse(404, {
      detail: `Proxy error: ${noSavedAnswers.detail}`,
    }),
  ],
  ['missing results', savedAnswersResponse(200, {})],
  [
    'invalid result row',
    savedAnswersResponse(200, { results: [{ value: 'yes' }] }),
  ],
  ...['', 'abc', '042', 42.5, Number.MAX_SAFE_INTEGER + 1].map(
    (id): [string, ReturnType<typeof savedAnswersResponse>] => [
      `invalid field ID ${JSON.stringify(id)}`,
      savedAnswersResponse(200, { results: [{ id, value: 'yes' }] }),
    ]
  ),
  [
    'invalid JSON',
    { ok: true, status: 200, json: async () => JSON.parse('<html>') },
  ],
  ['network failure', undefined],
])('shows a retryable load error after %s', async (_, response) => {
  if (response) {
    fetchSavedAnswers.mockResolvedValueOnce(response)
  } else {
    fetchSavedAnswers.mockRejectedValueOnce(new TypeError('Failed to fetch'))
  }
  const savedValues = { 0: 'no', 42: 'yes' }
  fetchSavedAnswers.mockResolvedValueOnce(
    savedAnswersResponse(200, {
      id: 1,
      results: [
        { id: 0, value: 'no' },
        { id: '42', value: 'yes' },
      ],
    })
  )
  renderMatchingPage()

  expect(screen.getByRole('status')).toHaveTextContent('Loading')
  expect(screen.queryByRole('textbox', savedAnswerField)).toBeNull()
  expect(fetchMatchInfo).not.toHaveBeenCalled()
  expect(fetchMatchGroups).not.toHaveBeenCalled()
  expect(await screen.findByRole('alert')).toHaveTextContent(
    'Could not load your saved answers.'
  )
  expect(screen.queryByRole('textbox', savedAnswerField)).toBeNull()
  expect(fetchMatchInfo).not.toHaveBeenCalled()
  expect(fetchMatchGroups).not.toHaveBeenCalled()

  fireEvent.click(screen.getByRole('button', { name: 'Try again' }))

  expect(screen.getByRole('status')).toHaveTextContent('Loading')
  expect(await screen.findByRole('textbox', savedAnswerField)).toHaveValue(
    savedValues[42]
  )
  expect(screen.queryByRole('alert')).toBeNull()
  expect(fetchSavedAnswers.mock.calls).toEqual([
    [latestInputEndpoint],
    [latestInputEndpoint],
  ])
  expect(fetchMatchInfo).toHaveBeenCalledTimes(1)
  expect(fetchMatchInfo).toHaveBeenCalledWith(
    savedValues,
    undefined,
    expect.any(Object)
  )
  expect(fetchMatchGroups).toHaveBeenCalledTimes(1)
  expect(fetchMatchGroups).toHaveBeenCalledWith(savedValues, undefined)
})

test('opens a blank form for a confirmed new user', async () => {
  fetchSavedAnswers.mockResolvedValueOnce(
    savedAnswersResponse(404, noSavedAnswers)
  )
  renderMatchingPage()

  expect(await screen.findByRole('textbox', savedAnswerField)).toHaveValue('')
  expect(screen.queryByRole('alert')).toBeNull()
  expect(fetchMatchInfo).toHaveBeenCalledWith({}, undefined, expect.any(Object))
  expect(fetchMatchGroups).toHaveBeenCalledWith({}, undefined)
})
