import type { Meta, StoryObj } from '@storybook/react-vite'
import { MemoryRouter } from 'react-router'
import { Button } from '../Button/Button'
import { Field } from '../Field/Field'
import { Columns, DetailLayout, PageHeader, Row, Section, Stack, Text, Toolbar } from './Layout'

const meta = { component: PageHeader, args: { title: 'Catalogue des formations' } } satisfies Meta<typeof PageHeader>
export default meta
type Story = StoryObj<typeof meta>

export const Heading: Story = {}
export const WithActions: Story = { args: { description: 'Sessions à venir', actions: <Button variant="primary">Créer</Button> } }
export const Composition: Story = {
  render: (args) => <MemoryRouter><DetailLayout backTo="/" backLabel="← Catalogue">
    <PageHeader {...args} />
    <Toolbar><Field label="Recherche"><input type="search" /></Field></Toolbar>
    <Section><Columns><Stack compact><Text>Accessibilité</Text><Text small>7 heures</Text></Stack>
      <Row between><Text>Sessions à venir</Text><Button>Ouvrir</Button></Row>
    </Columns></Section>
  </DetailLayout></MemoryRouter>,
}
