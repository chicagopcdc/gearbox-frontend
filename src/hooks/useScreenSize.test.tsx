import { act, render, screen } from '@testing-library/react'
import useScreenSize from './useScreenSize'

function setOuterWidth(width: number) {
  Object.defineProperty(window, 'outerWidth', {
    configurable: true,
    writable: true,
    value: width,
  })
}

function TestComponent({ count }: { count?: number }) {
  const screenSize = useScreenSize()
  return (
    <div>
      <span data-testid="current">{screenSize.current}</span>
      <span data-testid="count">{count ?? 0}</span>
    </div>
  )
}

describe('useScreenSize', () => {
  const originalOuterWidth = window.outerWidth

  afterEach(() => {
    setOuterWidth(originalOuterWidth)
    jest.restoreAllMocks()
  })

  test('registers resize listener once on mount and removes it on unmount', () => {
    setOuterWidth(1280)
    const addSpy = jest.spyOn(window, 'addEventListener')
    const removeSpy = jest.spyOn(window, 'removeEventListener')

    const { rerender, unmount } = render(<TestComponent count={1} />)

    const resizeAddCalls = () =>
      addSpy.mock.calls.filter(([event]) => event === 'resize')
    const resizeRemoveCalls = () =>
      removeSpy.mock.calls.filter(([event]) => event === 'resize')

    expect(resizeAddCalls()).toHaveLength(1)
    expect(resizeRemoveCalls()).toHaveLength(0)

    rerender(<TestComponent count={2} />)
    rerender(<TestComponent count={3} />)

    expect(resizeAddCalls()).toHaveLength(1)
    expect(resizeRemoveCalls()).toHaveLength(0)

    unmount()
    expect(resizeRemoveCalls()).toHaveLength(1)
    expect(resizeRemoveCalls()[0][1]).toBe(resizeAddCalls()[0][1])
  })

  test('updates across multiple resizes without stale closure', () => {
    setOuterWidth(1280)
    render(<TestComponent />)
    expect(screen.getByTestId('current')).toHaveTextContent('xl')

    act(() => {
      setOuterWidth(500)
      window.dispatchEvent(new Event('resize'))
    })
    expect(screen.getByTestId('current')).toHaveTextContent('xs')

    act(() => {
      setOuterWidth(800)
      window.dispatchEvent(new Event('resize'))
    })
    expect(screen.getByTestId('current')).toHaveTextContent('md')

    // Resizing back to initial breakpoint should still update (no stale closure)
    act(() => {
      setOuterWidth(1300)
      window.dispatchEvent(new Event('resize'))
    })
    expect(screen.getByTestId('current')).toHaveTextContent('xl')
  })
})
