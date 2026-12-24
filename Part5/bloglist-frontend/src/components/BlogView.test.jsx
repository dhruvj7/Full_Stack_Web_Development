import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import BlogView from './BlogView'

const blog = {
  id: '123',
  title: 'Testing routed single blog view',
  author: 'Jane Doe',
  url: 'https://example.com/routed-blog',
  likes: 7,
  user: {
    id: 'u1',
    username: 'creator',
    name: 'Creator User',
  },
}

describe('<BlogView />', () => {
  test('unauthenticated user sees blog info and likes, but no action buttons', () => {
    render(
      <BlogView
        blog={blog}
        user={null}
        handleLike={vi.fn()}
        handleDelete={vi.fn()}
      />
    )

    expect(screen.getByText('Testing routed single blog view Jane Doe')).toBeDefined()
    expect(screen.getByText('https://example.com/routed-blog')).toBeDefined()
    expect(screen.getByText('7 likes')).toBeDefined()
    expect(screen.queryByRole('button', { name: 'like' })).toBeNull()
    expect(screen.queryByRole('button', { name: 'remove' })).toBeNull()
  })

  test('authenticated non-creator sees like button but not remove button', () => {
    const otherUser = { username: 'other', name: 'Other User' }

    render(
      <BlogView
        blog={blog}
        user={otherUser}
        handleLike={vi.fn()}
        handleDelete={vi.fn()}
      />
    )

    expect(screen.getByRole('button', { name: 'like' })).toBeDefined()
    expect(screen.queryByRole('button', { name: 'remove' })).toBeNull()
  })

  test('creator sees both like and remove buttons', () => {
    const creatorUser = { username: 'creator', name: 'Creator User' }

    render(
      <BlogView
        blog={blog}
        user={creatorUser}
        handleLike={vi.fn()}
        handleDelete={vi.fn()}
      />
    )

    expect(screen.getByRole('button', { name: 'like' })).toBeDefined()
    expect(screen.getByRole('button', { name: 'remove' })).toBeDefined()
  })

  test('clicking the like button twice calls the event handler twice', async () => {
    const mockHandler = vi.fn()
    const creatorUser = { username: 'creator', name: 'Creator User' }

    render(
      <BlogView
        blog={blog}
        user={creatorUser}
        handleLike={mockHandler}
        handleDelete={vi.fn()}
      />
    )

    const user = userEvent.setup()
    const button = screen.getByRole('button', { name: 'like' })
    await user.click(button)
    await user.click(button)

    expect(mockHandler.mock.calls).toHaveLength(2)
  })
})
