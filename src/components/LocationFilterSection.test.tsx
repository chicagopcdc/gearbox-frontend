import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { autocompleteAddress } from '../api/addressAutocomplete'
import { LocationFilterSection } from './LocationFilterSection'

jest.mock('../api/addressAutocomplete')

test.each(['Enter', 'Space', 'a pointer click'])(
  'selects an address suggestion with %s',
  async (key) => {
    const user = userEvent.setup()
    const onChange = jest.fn()
    const filter = {
      mode: 'address',
      address: 'Chicago',
      lat: '',
      lon: '',
      distance: '',
      unit: 'km',
    } as const

    jest.mocked(autocompleteAddress).mockResolvedValue([
      {
        id: 'chicago',
        formatted: 'Chicago, IL, USA',
        lat: 41.88,
        lon: -87.63,
      },
    ])

    render(
      <LocationFilterSection
        filter={filter}
        onChange={onChange}
        onApply={jest.fn()}
        onClear={jest.fn()}
        isActive={false}
      />
    )

    const suggestion = await screen.findByRole('button', {
      name: 'Chicago, IL, USA',
    })
    const address = screen.getByRole('textbox', { name: 'Address' })
    if (key === 'a pointer click') {
      await user.click(suggestion)
    } else {
      address.focus()
      await user.tab()
      expect(suggestion).toHaveFocus()
      await user.keyboard(key === 'Enter' ? '{Enter}' : ' ')
    }

    expect(onChange).toHaveBeenCalledWith({
      ...filter,
      address: 'Chicago, IL, USA',
      lat: '41.88',
      lon: '-87.63',
    })
    expect(address).toHaveFocus()
  }
)
