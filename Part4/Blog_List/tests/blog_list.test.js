const assert = require('node:assert/strict')
const { test, beforeEach, after } = require('node:test')
const mongoose = require('mongoose')
const supertest = require('supertest')
const app = require('../app')
const Blog = require('../models/blog')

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

beforeEach(async () => {
  await Blog.deleteMany({})

  for (const blog of initialBlogs) {
    const blogObject = new Blog(blog)
    await blogObject.save()
  }
})

after(async () => {
  await mongoose.connection.close()
})

test('blogs are returned as json', async () => {
  const response = await api.get('/api/blogs')

  console.log(response.body)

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
    .send(newBlog)
    .expect(201)
    .expect('Content-Type', /application\/json/)

  console.log(response.body)

  assert.equal(response.body.title, newBlog.title)
  assert.equal(response.body.author, newBlog.author)
  assert.equal(response.body.likes, newBlog.likes)

  const blogsInDb = await Blog.find({})
  assert.equal(blogsInDb.length, initialBlogs.length + 1)
  assert.equal(blogsInDb[blogsInDb.length - 1].title, newBlog.title)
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
    .send(invalidBlog)
    .expect(400)

  assert.equal(response.body.error, 'title or url missing')

  const blogsInDb = await Blog.find({})
  assert.equal(blogsInDb.length, initialBlogs.length)
})

test('a blog can be deleted', async () => {
  const blogToDelete = initialBlogs[0]
  const blogInDb = await Blog.findOne({ title: blogToDelete.title })

  const response = await api
    .delete(`/api/blogs/${blogInDb.id}`)
    .expect(204)

  assert.equal(response.text, '')

  const blogsInDb = await Blog.find({})
  assert.equal(blogsInDb.length, initialBlogs.length - 1)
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
    .send(updatedData)
    .expect(200)
    .expect('Content-Type', /application\/json/)

  assert.equal(response.body.likes, updatedData.likes)

  const updatedBlogInDb = await Blog.findById(blogInDb.id)
  assert.equal(updatedBlogInDb.likes, updatedData.likes)
})


