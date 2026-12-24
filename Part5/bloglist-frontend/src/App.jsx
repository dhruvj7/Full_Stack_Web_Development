import { useState, useEffect, useRef } from 'react'
import { Routes, Route, useMatch, useNavigate, Navigate } from 'react-router-dom'
import styled from 'styled-components'
import Blog from './components/Blog'
import BlogView from './components/BlogView'
import BlogForm from './components/BlogForm'
import LoginForm from './components/LoginForm'
import Navigation from './components/Navigation'
import Notification from './components/Notification'
import blogService from './services/blogs'
import loginService from './services/login'

const PageContainer = styled.div`
  max-width: 800px;
  margin: 0 auto;
  padding: 1.5rem 1rem;
  font-family: system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
  color: #0f172a;
`

const PageTitle = styled.h2`
  margin-top: 0;
`

const App = () => {
  const [blogs, setBlogs] = useState([])
  const [user, setUser] = useState(null)
  const [notification, setNotification] = useState({ message: null, type: null })
  const notificationTimerRef = useRef(null)
  const navigate = useNavigate()

  useEffect(() => {
    blogService.getAll().then(initialBlogs => setBlogs(initialBlogs))
  }, [])

  useEffect(() => {
    const loggedUserJSON = window.localStorage.getItem('loggedBlogappUser')
    if (loggedUserJSON) {
      const parsedUser = JSON.parse(loggedUserJSON)
      setUser(parsedUser)
      blogService.setToken(parsedUser.token)
    }
  }, [])

  const showNotification = (message, type = 'success') => {
    if (notificationTimerRef.current) {
      clearTimeout(notificationTimerRef.current)
    }
    setNotification({ message, type })
    notificationTimerRef.current = setTimeout(() => {
      setNotification({ message: null, type: null })
    }, 5000)
  }

  const handleLogin = async (credentials) => {
    try {
      const loggedInUser = await loginService.login(credentials)
      window.localStorage.setItem('loggedBlogappUser', JSON.stringify(loggedInUser))
      blogService.setToken(loggedInUser.token)
      setUser(loggedInUser)
      navigate('/')
      return true
    } catch {
      showNotification('wrong username or password', 'error')
      return false
    }
  }

  const handleLogout = () => {
    window.localStorage.removeItem('loggedBlogappUser')
    blogService.setToken(null)
    setUser(null)
    navigate('/')
  }

  const createBlog = async (blogObject) => {
    try {
      const createdBlog = await blogService.create(blogObject)
      setBlogs(prevBlogs => prevBlogs.concat(createdBlog))
      showNotification(`a new blog ${createdBlog.title} by ${createdBlog.author} added`, 'success')
      navigate('/')
    } catch (error) {
      const message = error.response?.data?.error || 'failed to create blog'
      showNotification(message, 'error')
    }
  }

  const handleLike = async (blog) => {
    try {
      const updatedObject = {
        user: blog.user ? blog.user.id : null,
        likes: blog.likes + 1,
        author: blog.author,
        title: blog.title,
        url: blog.url,
      }
      const returnedBlog = await blogService.update(blog.id, updatedObject)
      const updatedBlog = {
        ...returnedBlog,
        user: returnedBlog.user && typeof returnedBlog.user === 'object'
          ? returnedBlog.user
          : blog.user,
      }
      setBlogs(prevBlogs =>
        prevBlogs.map(item => (item.id === blog.id ? updatedBlog : item))
      )
    } catch (error) {
      const message = error.response?.data?.error || 'failed to like blog'
      showNotification(message, 'error')
    }
  }

  const handleDelete = async (blog) => {
    const confirmed = window.confirm(`Remove blog ${blog.title} by ${blog.author}?`)
    if (!confirmed) {
      return
    }

    try {
      await blogService.remove(blog.id)
      setBlogs(prevBlogs => prevBlogs.filter(item => item.id !== blog.id))
      showNotification(`removed ${blog.title} by ${blog.author}`, 'success')
      navigate('/')
    } catch (error) {
      const message = error.response?.data?.error || 'failed to delete blog'
      showNotification(message, 'error')
    }
  }

  const sortedBlogs = [...blogs].sort((a, b) => b.likes - a.likes)
  const blogMatch = useMatch('/blogs/:id')
  const matchedBlog = blogMatch
    ? blogs.find(b => b.id === blogMatch.params.id)
    : null

  return (
    <PageContainer>
      <Navigation user={user} handleLogout={handleLogout} />
      <Notification message={notification.message} type={notification.type} />

      <Routes>
        <Route
          path="/"
          element={(
            <div>
              <PageTitle>blogs</PageTitle>
              {sortedBlogs.map(blog => (
                <Blog key={blog.id} blog={blog} />
              ))}
            </div>
          )}
        />
        <Route
          path="/login"
          element={user ? <Navigate replace to="/" /> : <LoginForm handleLogin={handleLogin} />}
        />
        <Route
          path="/create"
          element={user ? <BlogForm createBlog={createBlog} /> : <Navigate replace to="/login" />}
        />
        <Route
          path="/blogs/:id"
          element={(
            <BlogView
              blog={matchedBlog}
              user={user}
              handleLike={handleLike}
              handleDelete={handleDelete}
            />
          )}
        />
      </Routes>
    </PageContainer>
  )
}

export default App
