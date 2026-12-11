import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import CustomerLogin from './CustomerLogin'

describe('Customer Login Page', () => {
  it('should display the welcome heading', () => {
    render(<CustomerLogin />)

    expect(
      screen.getByRole('heading', { name: /welcome back/i }),
    ).toBeInTheDocument()
  })

  it('should display the email and password fields', () => {
    render(<CustomerLogin />)

    expect(screen.getByLabelText(/email address/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/password/i)).toBeInTheDocument()
  })

  it('should display the sign in button', () => {
    render(<CustomerLogin />)

    expect(
      screen.getByRole('button', { name: /sign in/i }),
    ).toBeInTheDocument()
  })
})