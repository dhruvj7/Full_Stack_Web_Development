import styled from 'styled-components'

const Card = styled.article`
  max-width: 640px;
  padding: 1.5rem;
  border: 1px solid #cbd5e1;
  border-radius: 8px;
  background-color: #ffffff;
  box-shadow: 0 1px 3px rgba(15, 23, 42, 0.08);
`

const Title = styled.h2`
  margin: 0 0 0.75rem;
  color: #0f172a;
`

const ExternalLink = styled.a`
  color: #2563eb;
  text-decoration: none;
  word-break: break-all;

  &:hover {
    text-decoration: underline;
  }
`

const InfoRow = styled.div`
  display: flex;
  align-items: center;
  gap: 0.75rem;
  margin: 0.75rem 0;
  color: #334155;
`

const LikeButton = styled.button`
  background-color: #2563eb;
  color: #ffffff;
  border: none;
  border-radius: 4px;
  padding: 0.3rem 0.75rem;
  font-size: 0.875rem;
  font-weight: 500;
  cursor: pointer;

  &:hover {
    background-color: #1d4ed8;
  }
`

const DeleteButton = styled.button`
  margin-top: 0.75rem;
  background-color: #dc2626;
  color: #ffffff;
  border: none;
  border-radius: 4px;
  padding: 0.35rem 0.85rem;
  font-size: 0.875rem;
  font-weight: 500;
  cursor: pointer;

  &:hover {
    background-color: #b91c1c;
  }
`

const Meta = styled.div`
  font-size: 0.9rem;
  color: #64748b;
`

const BlogView = ({ blog, user, handleLike, handleDelete }) => {
  if (!blog) {
    return null
  }

  const isCreator = Boolean(
    user && blog.user && user.username === blog.user.username
  )

  return (
    <Card className="blog-view">
      <Title>
        {blog.title} {blog.author}
      </Title>
      <div>
        <ExternalLink href={blog.url} target="_blank" rel="noreferrer">
          {blog.url}
        </ExternalLink>
      </div>
      <InfoRow>
        <span>{blog.likes} likes</span>
        {user && (
          <LikeButton type="button" onClick={() => handleLike(blog)}>
            like
          </LikeButton>
        )}
      </InfoRow>
      <Meta>added by {blog.user ? blog.user.name : 'unknown'}</Meta>
      {isCreator && (
        <DeleteButton type="button" onClick={() => handleDelete(blog)}>
          remove
        </DeleteButton>
      )}
    </Card>
  )
}

export default BlogView
