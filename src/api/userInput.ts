import type { MatchFormValues, UserInputApi, UserInputUi } from '../model'
import { fetchGearbox } from './utils'

type AllUserInputsBody = UserInputApi[] | { detail: string }

export async function getLatestUserInput(): Promise<UserInputUi> {
  const res = await fetchGearbox('/gearbox-middleware/user-input/latest')
  const data = await res.json()

  if (
    res.status === 404 &&
    typeof data?.detail === 'string' &&
    /^Saved input not found for user '.+'$/.test(data.detail)
  ) {
    return { values: {} }
  }
  const results: unknown = data?.results
  if (
    !res.ok ||
    !Array.isArray(results) ||
    results.some((result) => {
      const id = result?.id
      const numericId = typeof id === 'string' ? Number(id) : id
      return (
        !Number.isSafeInteger(numericId) ||
        (typeof id === 'string' && String(numericId) !== id) ||
        !('value' in result)
      )
    })
  ) {
    throw new Error('Failed to load the latest saved answers.')
  }
  return userInputApiToUi(data)
}

export function postUserInput(
  values: MatchFormValues,
  id?: number,
  name?: string
): Promise<UserInputUi> {
  const data = Object.keys(values).reduce((acc, id) => {
    const value = values[Number(id)]
    return value === undefined || (Array.isArray(value) && value.length === 0)
      ? acc
      : [...acc, { id: Number(id), value }]
  }, [] as { id: number; value: any }[])

  return fetchGearbox('/gearbox-middleware/user-input', {
    method: 'POST',
    body: JSON.stringify({ data, id, name }),
  }).then(async (res) => {
    const body = await res.json().catch(() => null)
    if (!res.ok) {
      const msg =
        (body && (body.detail || body.message)) ||
        'Failed to save your answers.'
      throw new Error(msg)
    }
    return userInputApiToUi(body as UserInputApi)
  })
}

export function getAllUserInput(): Promise<UserInputUi[]> {
  return fetchGearbox('/gearbox-middleware/user-input/all')
    .then((res) => res.json())
    .then((data: AllUserInputsBody) => {
      if (Array.isArray(data)) {
        return data.map(userInputApiToUi)
      } else if (data.detail.includes('this endpoint is not active')) {
        throw new Error(`Failed to fetch all user inputs: ${data.detail}`)
      } else if (data.detail.includes('Saved input not found for user')) {
        return []
      }
      throw new Error('Failed to fetch all user inputs')
    })
}

function userInputApiToUi(userInputApi: UserInputApi): UserInputUi {
  return {
    values: userInputApi.results.reduce(
      (acc, { id, value }) => ({ ...acc, [id]: value }),
      {} as MatchFormValues
    ),
    id: userInputApi.id as number,
    name: userInputApi.name || '',
  }
}
