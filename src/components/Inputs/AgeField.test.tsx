import { render, screen, within } from '@testing-library/react'
import AgeField from './AgeField'

test('labels and groups both inputs when multiple age fields are rendered', () => {
  render(
    <>
      <AgeField label="Age at diagnosis" name="diagnosisAge" value={27} />
      <AgeField label="Current age" name="currentAge" value={13} />
    </>
  )

  const diagnosis = within(
    screen.getByRole('group', { name: 'Age at diagnosis' })
  )
  const current = within(screen.getByRole('group', { name: 'Current age' }))

  expect(diagnosis.getByRole('spinbutton', { name: 'years' })).toHaveValue(2)
  expect(diagnosis.getByRole('spinbutton', { name: 'months' })).toHaveValue(3)
  expect(current.getByRole('spinbutton', { name: 'year' })).toHaveValue(1)
  expect(current.getByRole('spinbutton', { name: 'month' })).toHaveValue(1)

  const ids = screen
    .getAllByRole('spinbutton')
    .map((input) => input.id)
    .filter(Boolean)
  expect(new Set(ids).size).toBe(ids.length)
})
