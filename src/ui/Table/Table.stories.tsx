import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'
import { NumberCell, Pagination, Table } from './Table'

const meta = { component: Table, args: {
  label: 'Heures suivies', headers: ['Salarié', 'Heures'],
  children: <tr><td>Camille</td><NumberCell>7 h</NumberCell></tr>,
} } satisfies Meta<typeof Table>
export default meta
type Story = StoryObj<typeof meta>

export const Framed: Story = { args: { framed: true } }
export const Compact: Story = { args: { compact: true } }
export const Paginated: Story = { render: (args) => <PageExample {...args} /> }

function PageExample(props: React.ComponentProps<typeof Table>) {
  const [page, setPage] = useState(0)
  return <><Table {...props}><tr><td>{['Camille', 'Jordan', 'Morgan'][page]}</td><NumberCell>{7 + page} h</NumberCell></tr></Table>
    <Pagination page={page} totalPages={3} onPage={setPage} /></>
}
