import type { Meta, StoryObj } from '@storybook/react-vite'
import { MemoryRouter } from 'react-router'
import { Certificate, EnrollmentBadge, SessionChip } from './TrainingDisplay'

const meta = {
  component: SessionChip,
  decorators: [(Story) => <MemoryRouter><Story /></MemoryRouter>],
  args: { session: {
    id: 'session', courseId: 'course', start: '2027-01-15T08:00:00Z', end: '2027-01-15T16:00:00Z',
    location: 'Salle Lovelace', seats: 10, confirmed: 8, waitlisted: 0, remaining: 2,
    myStatus: null, myWaitlistPosition: null, myEnrollmentId: null, past: false,
  } },
} satisfies Meta<typeof SessionChip>
export default meta
type Story = StoryObj<typeof meta>

export const Available: Story = {}
export const Full: Story = { args: { session: { ...meta.args.session, confirmed: 10, remaining: 0, waitlisted: 1, myStatus: 'WAITLISTED', myWaitlistPosition: 1 } } }
export const Statuses: Story = { render: () => <>
  <EnrollmentBadge status="REQUESTED" /><EnrollmentBadge status="CONFIRMED" />
  <EnrollmentBadge status="WAITLISTED" position={2} /><EnrollmentBadge status="REJECTED" /><EnrollmentBadge status="CANCELLED" />
</> }
export const Attestation: Story = { render: () => <Certificate
  certificate={{ userName: 'Camille', courseTitle: 'Accessibilité numérique', trainerName: 'Jordan', date: '2027-01-15', hours: 7, reference: 'ATT-EXEMPLE' }}
  onClose={() => {}}
/> }
