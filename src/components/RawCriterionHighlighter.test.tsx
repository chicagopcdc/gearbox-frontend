import { render } from '@testing-library/react'
import { RawCriterionHighlighter } from './RawCriterionHighlighter'
import { RawCriterion } from '../model'

const makeCriterion = (
  overrides: Partial<RawCriterion> = {}
): RawCriterion => ({
  id: 1,
  uuid: null,
  nct: null,
  text: '',
  pre_annotated: [],
  entities: [],
  Comments: [],
  relations: [],
  ...overrides,
})

describe('RawCriterionHighlighter', () => {
  test('renders literal <, >, and & characters when there are no highlight spans', () => {
    const rawText = 'Age < 18 years & >= 50% response'
    const { container } = render(
      <RawCriterionHighlighter
        rawCriterion={makeCriterion({ text: rawText })}
      />
    )

    const pre = container.querySelector('pre')
    expect(pre).not.toBeNull()
    expect(pre?.textContent).toBe(rawText)
  })

  test('does not parse HTML tags when spans are empty', () => {
    const rawText = '<img src=x onerror=alert(1)> and <b>bold</b>'
    const { container } = render(
      <RawCriterionHighlighter
        rawCriterion={makeCriterion({
          text: rawText,
          pre_annotated: null,
          entities: null,
        })}
      />
    )

    const pre = container.querySelector('pre')
    expect(pre).not.toBeNull()
    expect(pre?.querySelector('img')).toBeNull()
    expect(pre?.querySelector('b')).toBeNull()
    expect(pre?.textContent).toBe(rawText)
  })

  test('renders highlight marks and escapes surrounding text when spans are present', () => {
    const rawText = 'Age < 18 years'
    const { container } = render(
      <RawCriterionHighlighter
        rawCriterion={makeCriterion({
          text: rawText,
          entities: [
            {
              id: 1,
              label: 'Age',
              start_offset: 0,
              end_offset: 3,
              meta: null,
            },
          ],
        })}
      />
    )

    const pre = container.querySelector('pre')
    const mark = pre?.querySelector('mark')
    expect(mark).not.toBeNull()
    expect(mark?.textContent).toBe('Age')
    expect(pre?.textContent).toBe(rawText)
  })
})
