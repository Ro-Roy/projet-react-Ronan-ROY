import type { Meta, StoryObj } from '@storybook/react-vite'
import { Progress } from './Progress'

const meta = { component: Progress, args: { label: 'Remplissage', value: 7, max: 10, children: 'Accessibilité numérique' } } satisfies Meta<typeof Progress>
export default meta
type Story = StoryObj<typeof meta>

export const Partial: Story = {}
export const Empty: Story = { args: { value: 0 } }
export const Full: Story = { args: { value: 10 } }
