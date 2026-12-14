import type { Meta, StoryObj } from '@storybook/react-vite'
import { Card, CardHeading } from './Card'
import { Button } from '../Button/Button'
import { Row, Stack, Text } from '../Layout/Layout'

const meta = { component: Card } satisfies Meta<typeof Card>
export default meta
type Story = StoryObj<typeof meta>

export const Simple: Story = { args: { children: <CardHeading title="Accessibilité numérique" /> } }
export const WithAction: Story = {
  args: { children: <Stack compact>
    <Row between><CardHeading title="Accessibilité numérique" meta="Web · 7 h" /><Button size="small">+ Session</Button></Row>
    <Text>Les bases de la navigation au clavier.</Text>
  </Stack> },
}
