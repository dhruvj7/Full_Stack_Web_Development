import { Link } from 'react-router-dom'
import styled from 'styled-components'

const BlogCard = styled.div`
  padding: 0.75rem 1rem;
  border: 1px solid #cbd5e1;
  border-radius: 6px;
  margin-bottom: 0.5rem;
  background-color: #ffffff;

  &:hover {
    background-color: #f8fafc;
  }
`

const BlogLink = styled(Link)`
  color: #0f172a;
  text-decoration: none;
  font-weight: 500;

  &:hover {
    color: #2563eb;
    text-decoration: underline;
  }
`

const Blog = ({ blog }) => (
  <BlogCard className="blog">
    <BlogLink to={`/blogs/${blog.id}`}>
      {blog.title} {blog.author}
    </BlogLink>
  </BlogCard>
)

export default Blog
