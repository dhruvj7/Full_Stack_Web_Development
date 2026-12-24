import { useState } from 'react'
import styled from 'styled-components'

const FormCard = styled.form`
  max-width: 460px;
  padding: 1.5rem;
  border: 1px solid #cbd5e1;
  border-radius: 8px;
  background-color: #f8fafc;
  display: flex;
  flex-direction: column;
  gap: 0.85rem;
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
  background-color: #0f766e;
  color: #ffffff;
  border: none;
  border-radius: 4px;
  padding: 0.6rem 1rem;
  font-size: 0.95rem;
  font-weight: 500;
  cursor: pointer;

  &:hover {
    background-color: #0d9488;
  }
`

const BlogForm = ({ createBlog }) => {
  const [title, setTitle] = useState('')
  const [author, setAuthor] = useState('')
  const [url, setUrl] = useState('')

  const addBlog = (event) => {
    event.preventDefault()
    createBlog({ title, author, url })
    setTitle('')
    setAuthor('')
    setUrl('')
  }

  return (
    <FormCard onSubmit={addBlog}>
      <Heading>create new</Heading>
      <Field>
        title
        <Input
          type="text"
          value={title}
          name="Title"
          placeholder="write title here"
          onChange={({ target }) => setTitle(target.value)}
        />
      </Field>
      <Field>
        author
        <Input
          type="text"
          value={author}
          name="Author"
          placeholder="write author here"
          onChange={({ target }) => setAuthor(target.value)}
        />
      </Field>
      <Field>
        url
        <Input
          type="text"
          value={url}
          name="Url"
          placeholder="write url here"
          onChange={({ target }) => setUrl(target.value)}
        />
      </Field>
      <SubmitButton type="submit">create</SubmitButton>
    </FormCard>
  )
}

export default BlogForm
