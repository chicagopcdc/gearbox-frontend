import { act, renderHook, waitFor } from '@testing-library/react'
import { useMatchingSession } from './useMatchingSession'
import {
  getAllUserInput,
  getLatestUserInput,
  postUserInput,
} from '../api/userInput'
import { getMatchInfo } from '../api/middleware'
import { isPhiEnabled } from '../phi'
import type { MatchingPageProps } from '../pages/MatchingPage'
import type { UserInputUi } from '../model'

vi.mock('../api/userInput')
vi.mock('../api/middleware')
vi.mock('../phi')

const props: MatchingPageProps = {
  action: { fetchAll: vi.fn() },
  state: {
    config: {
      groups: [{ id: 1, name: 'Demo' }],
      fields: [
        { id: 1, groupId: 1, name: 'demo', label: 'Demo', type: 'text' },
      ],
    },
    conditions: [],
    criteria: [],
    studies: [],
  },
  status: 'success',
  importantQuestionsConfig: { groups: [] },
}

function pendingSave() {
  let resolve!: (value: UserInputUi) => void
  let reject!: (error: Error) => void
  const promise = new Promise<UserInputUi>((done, fail) => {
    resolve = done
    reject = fail
  })
  return { promise, resolve, reject }
}

async function startWithLatestInput(input: UserInputUi) {
  vi.mocked(isPhiEnabled).mockReturnValue(false)
  vi.mocked(getLatestUserInput).mockResolvedValue(input)
  const hook = renderHook(() => useMatchingSession(props))
  await waitFor(() =>
    expect(hook.result.current.currentUserInput).toEqual(input)
  )
  return hook
}

beforeEach(() => {
  vi.resetAllMocks()
  vi.mocked(getMatchInfo).mockResolvedValue({
    groups: { matched: [], unmatched: [], undetermined: [] },
    match_details: {},
    total_counts: { matched: 0, unmatched: 0, undetermined: 0 },
    all_unmatched: [],
  })
})

test('serializes saves and matches only the most recent answers', async () => {
  const first = pendingSave()
  const second = pendingSave()
  vi.mocked(postUserInput)
    .mockReturnValueOnce(first.promise)
    .mockReturnValueOnce(second.promise)

  const { result } = await startWithLatestInput({
    id: 1,
    values: { 1: 'Initial' },
  })
  act(() => result.current.updateMatchInput({ 1: 'Older edit' }))
  act(() => result.current.updateMatchInput({ 1: 'Newer edit' }))

  expect(postUserInput).toHaveBeenCalledTimes(1)
  await act(async () => {
    first.resolve({ id: 1, values: { 1: 'Older edit' } })
  })
  expect(postUserInput).toHaveBeenNthCalledWith(
    2,
    { 1: 'Newer edit' },
    props.state.config.fields,
    1,
    undefined
  )
  expect(result.current.currentUserInput.values).toEqual({ 1: 'Initial' })

  await act(async () => {
    second.resolve({ id: 1, values: { 1: 'Newer edit' } })
  })
  expect(result.current.currentUserInput.values).toEqual({ 1: 'Newer edit' })
  expect(vi.mocked(getMatchInfo).mock.calls.at(-1)?.[0]).toEqual({
    1: 'Newer edit',
  })
  expect(
    vi
      .mocked(getMatchInfo)
      .mock.calls.some(([values]) => values[1] === 'Older edit')
  ).toBe(false)
})

test('keeps the selected profile when a previous profile finishes saving', async () => {
  vi.mocked(isPhiEnabled).mockReturnValue(true)
  const profileA = { id: 1, name: 'Demo A', values: { 1: 'A' } }
  const profileB = { id: 2, name: 'Demo B', values: { 1: 'B' } }
  vi.mocked(getAllUserInput).mockResolvedValue([profileA, profileB])
  const save = pendingSave()
  vi.mocked(postUserInput).mockReturnValueOnce(save.promise)
  const { result } = renderHook(() => useMatchingSession(props))
  await waitFor(() => expect(result.current.allUserInput).toHaveLength(2))

  const select = (id: string) =>
    act(() =>
      result.current.loadUserInput({
        target: { value: id },
      } as React.ChangeEvent<HTMLSelectElement>)
    )
  select('1')
  act(() => result.current.updateMatchInput({ 1: 'Edited A' }))
  select('2')

  const savedA = { id: 1, name: 'Demo A', values: { 1: 'Edited A' } }
  await act(async () => {
    save.resolve(savedA)
  })
  expect(result.current.currentUserInput).toEqual(profileB)
  expect(result.current.allUserInput).toEqual([savedA, profileB])
  expect(vi.mocked(getMatchInfo).mock.calls.at(-1)?.[0]).toEqual(
    profileB.values
  )
})

test('saves a revert even if the previous edit has not finished saving', async () => {
  const first = pendingSave()
  const second = pendingSave()
  vi.mocked(postUserInput)
    .mockReturnValueOnce(first.promise)
    .mockReturnValueOnce(second.promise)
  const original = { id: 1, values: { 1: 'Original' } }
  const { result } = await startWithLatestInput(original)

  act(() => result.current.updateMatchInput({ 1: 'Edit' }))
  act(() => result.current.updateMatchInput(original.values))
  await act(async () => {
    first.resolve({ id: 1, values: { 1: 'Edit' } })
  })

  expect(postUserInput).toHaveBeenNthCalledWith(
    2,
    original.values,
    props.state.config.fields,
    1,
    undefined
  )
  await act(async () => {
    second.resolve(original)
  })
  expect(result.current.currentUserInput).toEqual(original)
})

test('uses the ID returned by the first save for queued edits to a new input', async () => {
  const first = pendingSave()
  const second = pendingSave()
  vi.mocked(postUserInput)
    .mockReturnValueOnce(first.promise)
    .mockReturnValueOnce(second.promise)
  const { result } = await startWithLatestInput({ values: {} })

  act(() => result.current.updateMatchInput({ 1: 'Initial edit' }))
  act(() => result.current.updateMatchInput({ 1: 'Latest edit' }))
  await act(async () => {
    first.resolve({ id: 12, values: { 1: 'Initial edit' } })
  })

  expect(postUserInput).toHaveBeenNthCalledWith(
    2,
    { 1: 'Latest edit' },
    props.state.config.fields,
    12,
    undefined
  )
  await act(async () => {
    second.resolve({ id: 12, values: { 1: 'Latest edit' } })
  })
  expect(result.current.currentUserInput).toEqual({
    id: 12,
    values: { 1: 'Latest edit' },
  })
})

test('retains the last successful save and permits retry after the latest save fails', async () => {
  const first = pendingSave()
  const second = pendingSave()
  const retry = pendingSave()
  vi.mocked(postUserInput)
    .mockReturnValueOnce(first.promise)
    .mockReturnValueOnce(second.promise)
    .mockReturnValueOnce(retry.promise)
  const { result } = await startWithLatestInput({
    id: 1,
    values: { 1: 'Initial' },
  })

  act(() => result.current.updateMatchInput({ 1: 'First edit' }))
  act(() => result.current.updateMatchInput({ 1: 'Latest edit' }))
  await act(async () => {
    first.resolve({ id: 1, values: { 1: 'First edit' } })
  })
  await act(async () => {
    second.reject(new Error('Save failed'))
  })

  expect(result.current.currentUserInput.values).toEqual({ 1: 'First edit' })
  expect(result.current.errorDetail).toContain('Save failed')
  act(() => result.current.updateMatchInput({ 1: 'Latest edit' }))
  await act(async () => {
    retry.resolve({ id: 1, values: { 1: 'Latest edit' } })
  })
  expect(result.current.currentUserInput.values).toEqual({ 1: 'Latest edit' })
  expect(result.current.errorDetail).toBeNull()
})

test('keeps a queued edit even when the previous save fails', async () => {
  const first = pendingSave()
  const second = pendingSave()
  vi.mocked(postUserInput)
    .mockReturnValueOnce(first.promise)
    .mockReturnValueOnce(second.promise)
  const { result } = await startWithLatestInput({
    id: 1,
    values: { 1: 'Initial' },
  })

  act(() => result.current.updateMatchInput({ 1: 'First edit' }))
  act(() => result.current.updateMatchInput({ 1: 'Intermediate edit' }))
  act(() => result.current.updateMatchInput({ 1: 'Latest edit' }))
  await act(async () => first.reject(new Error('Temporary failure')))

  expect(postUserInput).toHaveBeenCalledTimes(2)
  expect(postUserInput).toHaveBeenLastCalledWith(
    { 1: 'Latest edit' },
    props.state.config.fields,
    1,
    undefined
  )
  await act(async () => second.resolve({ id: 1, values: { 1: 'Latest edit' } }))
  expect(result.current.currentUserInput.values).toEqual({ 1: 'Latest edit' })
  expect(result.current.errorDetail).toBeNull()
})

test('keeps a newly created profile and other saved edits without changing a later selection', async () => {
  vi.mocked(isPhiEnabled).mockReturnValue(true)
  const profileA = { id: 1, name: 'Demo A', values: { 1: 'A' } }
  const profileB = { id: 2, name: 'Demo B', values: { 1: 'B' } }
  vi.mocked(getAllUserInput).mockResolvedValue([profileA, profileB])
  const save = pendingSave()
  const create = pendingSave()
  vi.mocked(postUserInput)
    .mockReturnValueOnce(save.promise)
    .mockReturnValueOnce(create.promise)
  const { result } = renderHook(() => useMatchingSession(props))
  await waitFor(() => expect(result.current.allUserInput).toHaveLength(2))

  const select = (id: string) =>
    act(() =>
      result.current.loadUserInput({
        target: { value: id },
      } as React.ChangeEvent<HTMLSelectElement>)
    )
  select('1')
  act(() => result.current.updateMatchInput({ 1: 'Edited A' }))
  act(() => result.current.createMatchInput('Demo C'))
  select('2')

  const created = { id: 3, name: 'Demo C', values: {} }
  const savedA = { ...profileA, values: { 1: 'Edited A' } }
  await act(async () => create.resolve(created))
  await act(async () => save.resolve(savedA))
  expect(result.current.currentUserInput).toEqual(profileB)
  expect(result.current.allUserInput).toEqual([savedA, profileB, created])
})

test('clears a failed save error when answers return to the saved values', async () => {
  const original = { id: 1, values: { 1: 'Original' } }
  vi.mocked(postUserInput).mockRejectedValueOnce(new Error('Save failed'))
  const { result } = await startWithLatestInput(original)

  await act(async () => result.current.updateMatchInput({ 1: 'Failed edit' }))
  expect(result.current.errorDetail).toContain('Save failed')
  act(() => result.current.updateMatchInput(original.values))
  expect(result.current.errorDetail).toBeNull()
  expect(postUserInput).toHaveBeenCalledTimes(1)
})
