import { createRef } from 'react'
import { act, fireEvent, render, screen } from '@testing-library/react'
import EnhancedMatchForm from './EnhancedMatchForm'
import type { MatchFormValues } from '../../model'

function setup() {
  const updateMatchInput = vi.fn()
  const config = {
    groups: [{ id: 1, name: 'Demo' }],
    fields: [
      {
        id: 1,
        groupId: 1,
        name: 'demo',
        label: 'Demo',
        type: 'text' as const,
        relevant: true,
      },
    ],
  }
  const props = {
    config,
    isFilterActive: false,
    updateMatchInput,
    setIsUpdating: vi.fn(),
    importantQuestionsConfig: { groups: [] },
    onActiveCategoryChange: vi.fn(),
    openCategoryId: 1,
    onOpenCategoryChange: vi.fn(),
    scrollRootRef: createRef<HTMLDivElement>(),
    registerScrollTarget: () => () => undefined,
    highlightedFieldId: null,
  }
  const view = (values: MatchFormValues, selection = 1, saveError = false) => (
    <EnhancedMatchForm
      {...props}
      matchInput={values}
      inputSelectionVersion={selection}
      hasInputSaveError={saveError}
    />
  )
  const { rerender } = render(view({ 1: 'Initial' }))
  return {
    updateMatchInput,
    refresh(values: MatchFormValues, selection = 1, saveError = false) {
      rerender(view(values, selection, saveError))
    },
    input: screen.getByRole('textbox', { name: 'Demo' }),
  }
}

test('retains a newer debounced draft when a previous save completes', () => {
  vi.useFakeTimers()
  try {
    const { input, updateMatchInput, refresh } = setup()
    fireEvent.change(input, { target: { value: 'First edit' } })
    act(() => vi.advanceTimersByTime(1000))
    expect(updateMatchInput).toHaveBeenCalledWith({ 1: 'First edit' })

    fireEvent.change(input, { target: { value: 'Second edit' } })
    refresh({ 1: 'First edit' })
    expect(input).toHaveValue('Second edit')
    act(() => vi.advanceTimersByTime(1000))
    expect(updateMatchInput).toHaveBeenLastCalledWith({ 1: 'Second edit' })
  } finally {
    vi.useRealTimers()
  }
})

test('keeps failed edits visible until the user selects another input', () => {
  vi.useFakeTimers()
  try {
    const { input, refresh } = setup()
    fireEvent.change(input, { target: { value: 'Failed edit' } })
    act(() => vi.advanceTimersByTime(1000))

    refresh({ 1: 'Previously saved' }, 1, true)
    expect(input).toHaveValue('Failed edit')
    refresh({ 1: 'Other profile' }, 2, false)
    expect(input).toHaveValue('Other profile')
  } finally {
    vi.useRealTimers()
  }
})
