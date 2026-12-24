import { useState } from 'react'
import styled from 'styled-components'

const FormCard = styled.form`
  max-width: 380px;
  padding: 1.5rem;
  border: 1px solid #cbd5e1;
  border-radius: 8px;
  background-color: #f8fafc;
  display: flex;
  flex-direction: column;
  gap: 0.9rem;
`

const Heading = styled.h2`
  margin: 0 0 0.25rem;
  color: #0f172a;
`

const Field = styled.label`
  display: flex;
  flex-direction: column;
  gap: 0.3rem;
  font-size: 0.9rem;
  font-weight: 500;
  color: #334155;
`

const Input = styled.input`
  padding: 0.5rem 0.65rem;
  border: 1px solid #94a3b8;
  border-radius: 4px;
  font-size: 0.95rem;

  &:focus {
    outline: none;
    border-color: #3b82f6;
  }
`

const SubmitButton = styled.button`
  background-color: #1e293b;
  color: #ffffff;
  border: none;
  border-radius: 4px;
  padding: 0.6rem 1rem;
  font-size: 0.95rem;
  font-weight: 500;
  cursor: pointer;

  &:hover {
    background-color: #334155;
  }
`

const LoginForm = ({ handleLogin }) => {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')

  const onSubmit = async (event) => {
    event.preventDefault()
    const success = await handleLogin({ username, password })
    if (success) {
      setUsername('')
      setPassword('')
    }
  }

  return (
    <FormCard onSubmit={onSubmit}>
      <Heading>log in to application</Heading>
      <Field>
        username
        <Input
          type="text"
          value={username}
          name="Username"
          onChange={({ target }) => setUsername(target.value)}
        />
      </Field>
      <Field>
        password
        <Input
          type="password"
          value={password}
          name="Password"
          onChange={({ target }) => setPassword(target.value)}
        />
      </Field>
      <SubmitButton type="submit">login</SubmitButton>
    </FormCard>
  )
}

export default LoginForm
