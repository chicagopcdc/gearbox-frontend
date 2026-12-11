import type { MockedFunction } from 'vitest'
import type { RegisterDocument } from '../model'
import { updateDocsReviewStatus } from './auth'
import { fetchGearbox } from './utils'

vi.mock('./utils', () => ({
  fetchGearbox: vi.fn(),
}))

const mockedFetchGearbox = fetchGearbox as MockedFunction<typeof fetchGearbox>

const doc: RegisterDocument = {
  formatted: '',
  id: 1,
  name: 'Foo',
  required: true,
}

function respondWith(body: unknown, ok = true) {
  mockedFetchGearbox.mockResolvedValue({
    ok,
    json: () => Promise.resolve(body),
  } as Response)
}

beforeEach(() => mockedFetchGearbox.mockReset())

test('returns the documents still missing from the fence response', async () => {
  respondWith({ reviewed: [{ ...doc, id: 2 }], missing: [doc] })
  await expect(updateDocsReviewStatus({ 2: true })).resolves.toEqual([doc])
})

test('returns an empty list when nothing is missing', async () => {
  respondWith({ reviewed: [doc], missing: [] })
  await expect(updateDocsReviewStatus({ 1: true })).resolves.toEqual([])
})

test('accepts a plain list of remaining documents', async () => {
  respondWith([doc])
  await expect(updateDocsReviewStatus({ 2: true })).resolves.toEqual([doc])
})

test('throws when the request fails', async () => {
  respondWith({}, false)
  await expect(updateDocsReviewStatus({ 1: true })).rejects.toThrow(
    'Failed to update document review status.'
  )
})
