import type { Meta, StoryFn } from '@storybook/react-vite'
import { action } from 'storybook/actions'
import Button from './Button'
import '../../tailwind.css'

export default {
  title: 'Inputs/Button',
  components: Button,
} as Meta<typeof Button>

export const Basic: StoryFn<typeof Button> = (args) => (
  <div className="m-4">
    <Button {...args} />
  </div>
)

Basic.args = {
  children: 'Click me',
  disabled: false,
  onClick: action('click'),
  outline: false,
}

Basic.argTypes = {
  size: {
    options: [undefined, 'small', 'large'],
    control: { type: 'radio' },
  },
}
