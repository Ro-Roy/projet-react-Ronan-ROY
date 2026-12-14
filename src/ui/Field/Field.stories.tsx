import type { Meta, StoryObj } from '@storybook/react-vite'
import { Field, FormGrid, SeatsInput } from './Field'

const meta = { component: Field, args: { label: 'E-mail', children: <input type="email" placeholder="nom@exemple.fr" /> } } satisfies Meta<typeof Field>
export default meta
type Story = StoryObj<typeof meta>

export const Input: Story = {}
export const Invalid: Story = { args: { error: 'Saisissez une adresse e-mail valide.' } }
export const Inline: Story = { args: { label: 'Compte actif', inline: true, children: <input type="checkbox" defaultChecked /> } }
export const Grid: Story = {
  render: () => <FormGrid>
    <Field label="Formateur"><select><option>Camille</option><option>Jordan</option></select></Field>
    <Field label="Places"><SeatsInput defaultValue={8} /></Field>
    <Field label="Description" full><textarea defaultValue="Objectifs de la formation" /></Field>
  </FormGrid>,
}
