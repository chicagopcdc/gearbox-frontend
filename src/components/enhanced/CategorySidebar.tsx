import type { CategorySummary } from './types'

type CategorySidebarProps = {
  categories: CategorySummary[]
  activeCategoryId: number | null
  onSelectCategory: (id: number) => void
}

function CategorySidebar({
  categories,
  activeCategoryId,
  onSelectCategory,
}: CategorySidebarProps) {
  const nextIncompleteCategory = categories.find(
    (category) =>
      category.visibleCount > 0 && category.filledCount < category.visibleCount
  )

  return (
    <nav>
      <div className="text-xs uppercase tracking-wider text-gray-500 px-4 py-3 font-medium">
        Categories
      </div>
      <ul>
        {categories.map((category) => {
          const isActive = category.id === activeCategoryId
          const isNextIncomplete = nextIncompleteCategory?.id === category.id
          const percentage =
            category.visibleCount === 0
              ? 0
              : Math.round((category.filledCount / category.visibleCount) * 100)

          return (
            <li key={category.id}>
              <button
                type="button"
                onClick={() => onSelectCategory(category.id)}
                aria-current={isActive ? 'page' : undefined}
                aria-label={`${category.name}, ${category.filledCount} of ${
                  category.visibleCount
                } fields answered${
                  isNextIncomplete ? ', next incomplete category' : ''
                }`}
                className={`w-full text-left px-4 py-3 text-sm ${
                  isActive
                    ? 'border-l-4 border-primary bg-red-100 text-primary font-medium'
                    : 'border-l-4 border-transparent hover:bg-gray-100'
                }`}
              >
                <span className="flex items-center justify-between gap-2">
                  <span>{category.name}</span>
                  <span className="flex items-center gap-1.5">
                    <span className="text-xs text-gray-500">
                      {category.filledCount}/{category.visibleCount}
                    </span>
                    {isNextIncomplete && (
                      <span className="rounded bg-primary px-1.5 py-0.5 text-xs font-medium text-white">
                        Next
                      </span>
                    )}
                  </span>
                </span>

                {category.visibleCount > 0 && (
                  <div
                    role="progressbar"
                    aria-label={`${category.name} completion`}
                    aria-valuemin={0}
                    aria-valuemax={category.visibleCount}
                    aria-valuenow={category.filledCount}
                    aria-valuetext={`${category.filledCount} of ${category.visibleCount} fields answered`}
                    className="mt-2 h-1.5 overflow-hidden rounded bg-gray-200"
                  >
                    <div
                      className="h-full rounded bg-primary transition-[width]"
                      style={{ width: `${percentage}%` }}
                    />
                  </div>
                )}
              </button>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}

export default CategorySidebar
