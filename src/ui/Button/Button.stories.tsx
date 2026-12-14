import type { Meta, StoryObj } from '@storybook/react-vite'
import { Button } from './Button'

const meta = { component: Button, args: { children: 'Enregistrer' } } satisfies Meta<typeof Button>
export default meta
type Story = StoryObj<typeof meta>

export const Standard: Story = {}
export const Primary: Story = { args: { variant: 'primary' } }
export const Danger: Story = { args: { variant: 'danger', children: 'Supprimer' } }
export const Ghost: Story = { args: { variant: 'ghost', size: 'small', children: 'Fermer' } }
export const Disabled: Story = { args: { variant: 'primary', disabled: true } }
