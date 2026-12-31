import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import CategorySidebar from './CategorySidebar'

test('shows category completion progress and identifies the next incomplete category', async () => {
  const user = userEvent.setup()
  const onSelectCategory = vi.fn()

  render(
    <CategorySidebar
      categories={[
        {
          id: 1,
          name: 'Demographics',
          visibleCount: 4,
          filledCount: 4,
        },
        {
          id: 2,
          name: 'Disease',
          visibleCount: 8,
          filledCount: 3,
        },
        {
          id: 3,
          name: 'Treatment',
          visibleCount: 0,
          filledCount: 0,
        },
      ]}
      activeCategoryId={1}
      onSelectCategory={onSelectCategory}
    />
  )

  expect(
    screen.getByRole('button', {
      name: 'Demographics, 4 of 4 fields answered',
    })
  ).toHaveAttribute('aria-current', 'page')

  const diseaseButton = screen.getByRole('button', {
    name: 'Disease, 3 of 8 fields answered, next incomplete category',
  })
  expect(diseaseButton).toHaveTextContent('Next')

  expect(
    screen.getByRole('progressbar', { name: 'Disease completion' })
  ).toHaveAttribute('aria-valuenow', '3')

  await user.click(diseaseButton)
  expect(onSelectCategory).toHaveBeenCalledWith(2)
})
