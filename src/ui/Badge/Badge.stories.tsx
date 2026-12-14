import type { Meta, StoryObj } from '@storybook/react-vite'
import { Badge } from './Badge'

const meta = { component: Badge, args: { children: 'Confirmée' } } satisfies Meta<typeof Badge>
export default meta
type Story = StoryObj<typeof meta>

export const Neutral: Story = {}
export const Variants: Story = {
  render: () => <>
    <Badge tone="accent">Admin</Badge>
    <Badge tone="success">Confirmée</Badge>
    <Badge tone="info">En attente</Badge>
    <Badge tone="warning">À valider</Badge>
    <Badge tone="danger">Refusée</Badge>
  </>,
}
