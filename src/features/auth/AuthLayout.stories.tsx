import type { Meta, StoryObj } from '@storybook/react-vite'
import { MemoryRouter } from 'react-router'
import { AuthLayout, LoginLayout } from './AuthLayout'
import { Button } from '../../ui/Button/Button'
import { Field } from '../../ui/Field/Field'

const meta = {
  component: AuthLayout,
  decorators: [(Story) => <MemoryRouter><Story /></MemoryRouter>],
  args: { user: { id: '1', email: 'camille@example.com', displayName: 'Camille', enabled: true, role: 'USER', createdAt: '', updatedAt: '' }, onLogout: () => {}, children: <h1>Catalogue des formations</h1> },
} satisfies Meta<typeof AuthLayout>
export default meta
type Story = StoryObj<typeof meta>

export const Employee: Story = {}
export const Admin: Story = { args: { user: { ...meta.args.user, role: 'ADMIN' } } }
export const Login: Story = { render: () => <LoginLayout><Field label="Email"><input type="email" /></Field><Button variant="primary">Se connecter</Button></LoginLayout> }
