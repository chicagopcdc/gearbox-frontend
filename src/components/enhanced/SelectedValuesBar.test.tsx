import { createRef } from 'react'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import SelectedValuesBar from './SelectedValuesBar'
import type { MatchFormFieldConfig, MatchFormValues } from '../../model'

const fields: MatchFormFieldConfig[] = [
  { id: 1, groupId: 1, name: 'diagnosis', label: 'Diagnosis', type: 'text' },
  { id: 2, groupId: 1, name: 'stage', label: 'Stage', type: 'text' },
]

function setup(values: MatchFormValues) {
  const user = userEvent.setup()
  const onClearField = vi.fn()
  const focusAfterLastClear = createRef<HTMLInputElement>()
  const view = (nextValues: MatchFormValues) => (
    <>
      <input aria-label="Question search" ref={focusAfterLastClear} />
      <SelectedValuesBar
        fields={fields}
        values={nextValues}
        onClearField={onClearField}
        focusAfterLastClear={focusAfterLastClear}
      />
    </>
  )
  const { rerender } = render(view(values))
  return {
    user,
    onClearField,
    updateValues: (nextValues: MatchFormValues) => rerender(view(nextValues)),
  }
}

test.each(['Diagnosis', 'Stage'])(
  'moves keyboard focus to the remaining clear button after clearing %s',
  async (label) => {
    const { user, onClearField, updateValues } = setup({ 1: 'A', 2: 'B' })
    const removed = label === 'Diagnosis' ? 1 : 2
    const button = screen.getByRole('button', { name: `Clear ${label}` })
    button.focus()
    await user.keyboard('{Enter}')
    expect(onClearField).toHaveBeenCalledWith(removed)
    expect(button).toHaveFocus()

    updateValues(removed === 1 ? { 2: 'B' } : { 1: 'A' })
    expect(button).not.toBeInTheDocument()
    expect(screen.getByRole('button')).toHaveFocus()
  }
)

test('focuses question search after the last value is cleared', async () => {
  const { user, onClearField, updateValues } = setup({ 1: 'A' })
  const search = screen.getByRole('textbox', { name: 'Question search' })
  screen.getByRole('button', { name: 'Clear Diagnosis' }).focus()
  await user.keyboard('{Enter}')
  expect(onClearField).toHaveBeenCalledWith(1)

  updateValues({})
  expect(search).toHaveFocus()
})

test('leaves focus where the user moved it while a clear is pending', async () => {
  const { user, updateValues } = setup({ 1: 'A', 2: 'B' })
  const search = screen.getByRole('textbox', { name: 'Question search' })
  screen.getByRole('button', { name: 'Clear Diagnosis' }).focus()
  await user.keyboard('{Enter}')
  search.focus()

  updateValues({ 2: 'B' })
  expect(search).toHaveFocus()
})
