import { fireEvent, render, screen } from '@testing-library/react'
import TypeaheadSearch from './TypeaheadSearch'
import type { SearchableField } from './types'

const diagnosis: SearchableField = {
  id: 1,
  name: 'diagnosis',
  label: 'Diagnosis',
  groupId: 1,
  groupName: 'Clinical information',
  isHiddenByShowIf: false,
  isFilled: false,
}

test('finds a question with surrounding whitespace and selects it with Enter', () => {
  const onSelectField = vi.fn()
  render(<TypeaheadSearch fields={[diagnosis]} onSelectField={onSelectField} />)

  const search = screen.getByRole('combobox')
  fireEvent.change(search, { target: { value: ' Diagnosis ' } })
  const option = screen.getByRole('option', { name: /diagnosis/i })
  expect(search).toHaveAttribute('aria-activedescendant', option.id)

  fireEvent.keyDown(search, { key: 'Enter' })
  expect(onSelectField).toHaveBeenCalledWith(diagnosis.id)
  expect(search).not.toHaveAttribute('aria-activedescendant')
})

test('clears the active option reference when suggestions close or have no matches', () => {
  render(<TypeaheadSearch fields={[diagnosis]} onSelectField={vi.fn()} />)

  const search = screen.getByRole('combobox')
  fireEvent.change(search, { target: { value: 'diagnosis' } })
  expect(search).toHaveAttribute(
    'aria-activedescendant',
    screen.getByRole('option').id
  )
  fireEvent.keyDown(search, { key: 'Escape' })
  expect(search).toHaveAttribute('aria-expanded', 'false')
  expect(search).not.toHaveAttribute('aria-activedescendant')

  fireEvent.change(search, { target: { value: 'unmatched' } })
  expect(screen.getByText(/no fields found/i)).toBeVisible()
  expect(search).not.toHaveAttribute('aria-activedescendant')
})
