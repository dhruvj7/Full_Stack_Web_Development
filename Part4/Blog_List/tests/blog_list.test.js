const assert = require('node:assert/strict')
const { test, describe, beforeEach, after } = require('node:test')
const bcrypt = require('bcrypt')
const mongoose = require('mongoose')
const supertest = require('supertest')
const app = require('../app')
const Blog = require('../models/blog')
const User = require('../models/user')

const api = supertest(app)

const initialBlogs = [
  {
    title: 'HTML is easy',
    author: 'John Doe',
    url: 'https://example.com/html-is-easy',
    likes: 10,
  },
  {
    title: 'Browser can execute only JavaScript',
    author: 'Jane Smith',
    url: 'https://example.com/browser-javascript',
    likes: 5,
  },
]

let token = null
let testUser = null

beforeEach(async () => {
  await Blog.deleteMany({})
  await User.deleteMany({})

  const passwordHash = await bcrypt.hash('secret', 10)
  testUser = new User({ username: 'root', name: 'Root User', passwordHash })
  await testUser.save()

  const loginResponse = await api
    .post('/api/login')
    .send({ username: 'root', password: 'secret' })

  token = loginResponse.body.token

  for (const blog of initialBlogs) {
    const blogObject = new Blog({ ...blog, user: testUser._id })
    const savedBlog = await blogObject.save()
    testUser.blogs = testUser.blogs.concat(savedBlog._id)
  }
  await testUser.save()
})

after(async () => {
  await mongoose.connection.close()
})

describe('blogs api', () => {
  test('blogs are returned as json', async () => {
    const response = await api.get('/api/blogs')

    assert.equal(response.status, 200)
    assert.match(response.headers['content-type'], /application\/json/)
    assert.equal(response.body.length, initialBlogs.length)
    assert.ok(response.body[0].id)
    assert.equal(response.body[0]._id, undefined)
  })

  test('a new blog can be added', async () => {
    const newBlog = {
      title: 'TypeScript is useful',
      author: 'someone someone',
      url: 'https://example.com/typescript-is-useful',
      likes: 12,
    }

    const response = await api
      .post('/api/blogs')
      .set('Authorization', `Bearer ${token}`)
      .send(newBlog)
      .expect(201)
      .expect('Content-Type', /application\/json/)

    assert.equal(response.body.title, newBlog.title)
    assert.equal(response.body.author, newBlog.author)
    assert.equal(response.body.likes, newBlog.likes)

    const blogsInDb = await Blog.find({})
    assert.equal(blogsInDb.length, initialBlogs.length + 1)
    assert.equal(blogsInDb[blogsInDb.length - 1].title, newBlog.title)
  })

  test('adding a blog fails with status code 401 if a token is not provided', async () => {
    const newBlog = {
      title: 'Unauthorized blog',
      author: 'No Token',
      url: 'https://example.com/unauthorized',
      likes: 1,
    }

    await api
      .post('/api/blogs')
      .send(newBlog)
      .expect(401)

    const blogsInDb = await Blog.find({})
    assert.equal(blogsInDb.length, initialBlogs.length)
  })

  test('unique identifier property of blog posts is named id', async () => {
    const response = await api
      .get('/api/blogs')
      .expect(200)
      .expect('Content-Type', /application\/json/)

    assert.ok(response.body.length > 0)

    for (const blog of response.body) {
      assert.ok(blog.id, 'blog should have an id property')
      assert.equal(typeof blog.id, 'string')
      assert.equal(blog._id, undefined, 'blog should not expose _id')
      assert.equal(blog.__v, undefined, 'blog should not expose __v')
    }
  })

  test('likes default to 0 when not provided', async () => {
    const newBlog = {
      title: 'Default likes test',
      author: 'Test Author',
      url: 'https://example.com/default-likes',
    }

    const response = await api
      .post('/api/blogs')
      .set('Authorization', `Bearer ${token}`)
      .send(newBlog)
      .expect(201)

    assert.equal(response.body.likes, 0)

    const blogsInDb = await Blog.find({})
    assert.equal(blogsInDb.length, initialBlogs.length + 1)
    assert.equal(blogsInDb[blogsInDb.length - 1].likes, 0)
  })

  test('a blog without title or url is not added', async () => {
    const invalidBlog = {
      author: 'Missing required fields',
      likes: 6,
    }

    const response = await api
      .post('/api/blogs')
      .set('Authorization', `Bearer ${token}`)
      .send(invalidBlog)
      .expect(400)

    assert.equal(response.body.error, 'title or url missing')

    const blogsInDb = await Blog.find({})
    assert.equal(blogsInDb.length, initialBlogs.length)
  })

  test('a blog can be deleted by its creator', async () => {
    const blogToDelete = initialBlogs[0]
    const blogInDb = await Blog.findOne({ title: blogToDelete.title })

    const response = await api
      .delete(`/api/blogs/${blogInDb.id}`)
      .set('Authorization', `Bearer ${token}`)
      .expect(204)

    assert.equal(response.text, '')

    const blogsInDb = await Blog.find({})
    assert.equal(blogsInDb.length, initialBlogs.length - 1)
  })

  test('deleting a blog fails with status code 401 if not requested by its creator', async () => {
    const passwordHash = await bcrypt.hash('othersecret', 10)
    const otherUser = new User({ username: 'other', name: 'Other User', passwordHash })
    await otherUser.save()

    const loginResponse = await api
      .post('/api/login')
      .send({ username: 'other', password: 'othersecret' })

    const blogToDelete = await Blog.findOne({ title: initialBlogs[0].title })

    await api
      .delete(`/api/blogs/${blogToDelete.id}`)
      .set('Authorization', `Bearer ${loginResponse.body.token}`)
      .expect(401)

    const blogsInDb = await Blog.find({})
    assert.equal(blogsInDb.length, initialBlogs.length)
  })

  test('a blog likes count can be updated', async () => {
    const blogToUpdate = initialBlogs[0]
    const blogInDb = await Blog.findOne({ title: blogToUpdate.title })

    const updatedData = {
      title: blogInDb.title,
      author: blogInDb.author,
      url: blogInDb.url,
      likes: blogInDb.likes + 1,
    }

    const response = await api
      .put(`/api/blogs/${blogInDb.id}`)
      .set('Authorization', `Bearer ${token}`)
      .send(updatedData)
      .expect(200)
      .expect('Content-Type', /application\/json/)

    assert.equal(response.body.likes, updatedData.likes)

    const updatedBlogInDb = await Blog.findById(blogInDb.id)
    assert.equal(updatedBlogInDb.likes, updatedData.likes)
  })
})

describe('users api validation', () => {
  test('creation fails with 400 if username is shorter than 3 characters', async () => {
    const usersAtStart = await User.find({})

    const result = await api
      .post('/api/users')
      .send({ username: 'ab', name: 'Short Name', password: 'secret' })
      .expect(400)
      .expect('Content-Type', /application\/json/)

    assert.ok(result.body.error)
    const usersAtEnd = await User.find({})
    assert.equal(usersAtEnd.length, usersAtStart.length)
  })

  test('creation fails with 400 if password is shorter than 3 characters', async () => {
    const usersAtStart = await User.find({})

    const result = await api
      .post('/api/users')
      .send({ username: 'validuser', name: 'Valid User', password: 'pw' })
      .expect(400)
      .expect('Content-Type', /application\/json/)

    assert.ok(result.body.error)
    const usersAtEnd = await User.find({})
    assert.equal(usersAtEnd.length, usersAtStart.length)
  })

  test('creation fails with 400 if username is already taken', async () => {
    const usersAtStart = await User.find({})

    const result = await api
      .post('/api/users')
      .send({ username: 'root', name: 'Duplicate', password: 'secret' })
      .expect(400)
      .expect('Content-Type', /application\/json/)

    assert.ok(result.body.error.includes('unique'))
    const usersAtEnd = await User.find({})
    assert.equal(usersAtEnd.length, usersAtStart.length)
  })
})
