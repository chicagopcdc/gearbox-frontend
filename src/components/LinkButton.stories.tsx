import type { Meta, StoryFn } from '@storybook/react-vite'
import LinkButton from './LinkButton'
import '../tailwind.css'

export default {
  title: 'LinkButton',
  components: LinkButton,
} as Meta<typeof LinkButton>

export const Basic: StoryFn<typeof LinkButton> = (args) => (
  <div className="m-4">
    <LinkButton {...args} />
  </div>
)

Basic.args = {
  block: false,
  children: 'Click me',
  outline: false,
  size: undefined,
  to: 'https://www.uchicago.edu/',
}

Basic.argTypes = {
  size: {
    options: [undefined, 'small', 'large'],
    control: 'radio',
  },
}
