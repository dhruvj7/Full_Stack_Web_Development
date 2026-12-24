import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import Blog from './Blog'

test('renders title and author, but does not render URL or likes by default', () => {
  const blog = {
    id: '123',
    title: 'Component testing is done with react-testing-library',
    author: 'Test Author',
    url: 'https://example.com/testing',
    likes: 42,
    user: {
      username: 'root',
      name: 'Root User',
    },
  }

  render(
    <MemoryRouter>
      <Blog blog={blog} />
    </MemoryRouter>
  )

  expect(
    screen.getByText('Component testing is done with react-testing-library Test Author')
  ).toBeDefined()
  expect(screen.queryByText('https://example.com/testing')).toBeNull()
  expect(screen.queryByText('42 likes')).toBeNull()
})
