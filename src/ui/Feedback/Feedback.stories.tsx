import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'
import { ActionFeedback, Alert, Empty, RemoteContent } from './Feedback'

const meta = { component: RemoteContent } satisfies Meta<typeof RemoteContent>
export default meta
type Story = StoryObj<typeof meta>

export const Loading: Story = { args: { loading: true, retry: () => {}, children: null } }
export const Failure: Story = {
  args: { loading: false, error: 'Le serveur est inaccessible.', retry: () => {}, children: null },
  render: (args) => <RetryExample {...args} />,
}
export const NoResults: Story = { args: { loading: false, retry: () => {}, children: <Empty>Aucune formation.</Empty> } }
export const Confirmation: Story = {
  args: { loading: false, retry: () => {}, children: <><Alert>En attente du manager</Alert><ActionFeedback success="Demande envoyée." /></> },
}

function RetryExample(props: Story['args']) {
  const [retried, setRetried] = useState(false)
  return <RemoteContent loading={false} error={retried ? undefined : props?.error} retry={() => setRetried(true)}>
    <Alert tone="success">Catalogue chargé.</Alert>
  </RemoteContent>
}
