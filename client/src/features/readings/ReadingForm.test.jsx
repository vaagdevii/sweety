import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { ReadingForm } from './ReadingForm'
import { ApiError } from '../../api/client'
import { todayIso } from '../../lib/dates'

function setup(props = {}) {
  const onSubmit = vi.fn().mockResolvedValue(undefined)
  const user = userEvent.setup()
  render(<ReadingForm onSubmit={onSubmit} {...props} />)
  const value = screen.getByLabelText('Glucose value')
  const save = screen.getByRole('button', { name: 'Save reading' })
  const slot = (name) => screen.getByRole('radio', { name: new RegExp(name, 'i') })
  return { user, onSubmit, value, save, slot }
}

describe('ReadingForm validation', () => {
  test('asks for a value when it is empty', async () => {
    const { user, onSubmit, save, slot } = setup()
    await user.click(slot('After lunch'))
    await user.click(save)
    expect(await screen.findByText('Please enter a glucose value.')).toBeInTheDocument()
    expect(onSubmit).not.toHaveBeenCalled()
  })

  test.each(['700', '39', '12.5', 'abc'])('rejects %s with the range message', async (input) => {
    const { user, onSubmit, value, save, slot } = setup()
    await user.click(slot('After lunch'))
    await user.type(value, input)
    await user.click(save)
    expect(await screen.findByText('Value must be between 40 and 600 mg/dl.')).toBeInTheDocument()
    expect(onSubmit).not.toHaveBeenCalled()
  })

  test('rejects a future date', async () => {
    const { user, value, save, slot } = setup()
    await user.click(slot('After lunch'))
    await user.type(value, '120')
    fireEvent.change(screen.getByLabelText('Date'), { target: { value: '2999-01-01' } })
    await user.click(save)
    expect(await screen.findByText('Date cannot be in the future.')).toBeInTheDocument()
  })

  test('requires a time slot', async () => {
    const { user, value, save } = setup()
    await user.type(value, '120')
    await user.click(save)
    expect(await screen.findByText('Please choose a time slot.')).toBeInTheDocument()
  })
})

describe('ReadingForm behaviour', () => {
  test('disables slots already logged for the date', () => {
    const { slot } = setup({ takenSlots: ['morning_fasting'] })
    expect(slot('Morning')).toBeDisabled()
    expect(slot('Morning')).toHaveTextContent('Already logged')
    expect(slot('After dinner')).toBeEnabled()
  })

  test('submits a valid reading with a numeric value', async () => {
    const { user, onSubmit, value, save, slot } = setup()
    await user.click(slot('After lunch'))
    await user.type(value, '142')
    expect(screen.getByText('In range')).toBeInTheDocument() // live band preview
    await user.click(save)
    await waitFor(() => expect(onSubmit).toHaveBeenCalledWith({ date: todayIso(), slot: 'after_lunch', value: 142 }))
  })

  test('shows server errors on the matching field', async () => {
    const message = 'You already have an After lunch reading for this date.'
    const onSubmit = vi.fn().mockRejectedValue(new ApiError(message, { status: 400, fields: { slot: message } }))
    const user = userEvent.setup()
    render(<ReadingForm onSubmit={onSubmit} initial={{ slot: 'after_lunch' }} />)
    await user.type(screen.getByLabelText('Glucose value'), '150')
    await user.click(screen.getByRole('button', { name: 'Save reading' }))
    expect(await screen.findByText(message)).toBeInTheDocument()
  })
})
