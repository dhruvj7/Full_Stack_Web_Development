const { test, expect, beforeEach, describe } = require('@playwright/test')
const { loginWith, createBlog } = require('./helper')

describe('Blog app', () => {
  beforeEach(async ({ page, request }) => {
    await request.post('http://localhost:3001/api/testing/reset')
    await request.post('http://localhost:3001/api/users', {
      data: {
        name: 'Test User',
        username: 'testuser',
        password: 'password123',
      },
    })

    await page.goto('/')
  })

  test('Login form is shown on /login', async ({ page }) => {
    await page.getByRole('link', { name: 'login' }).click()
    await expect(page.getByRole('heading', { name: 'log in to application' })).toBeVisible()
    await expect(page.getByLabel('username')).toBeVisible()
    await expect(page.getByLabel('password')).toBeVisible()
    await expect(page.getByRole('button', { name: 'login' })).toBeVisible()
  })

  describe('Login', () => {
    test('succeeds with correct credentials', async ({ page }) => {
      await loginWith(page, 'testuser', 'password123')
      await expect(page.getByText('Test User logged in')).toBeVisible()
    })

    test('fails with wrong credentials', async ({ page }) => {
      await loginWith(page, 'testuser', 'wrong')
      const errorDiv = page.locator('.error')
      await expect(errorDiv).toContainText('wrong username or password')
      await expect(page.getByText('Test User logged in')).not.toBeVisible()
    })
  })

  describe('When logged in', () => {
    beforeEach(async ({ page }) => {
      await loginWith(page, 'testuser', 'password123')
      await expect(page.getByText('Test User logged in')).toBeVisible()
    })

    test('a new blog can be created', async ({ page }) => {
      await createBlog(page, 'Playwright E2E Blog', 'E2E Author', 'https://example.com/e2e')
      await expect(page.getByRole('link', { name: 'Playwright E2E Blog E2E Author' })).toBeVisible()
    })

    describe('and a blog exists', () => {
      beforeEach(async ({ page }) => {
        await createBlog(page, 'Playwright E2E Blog', 'E2E Author', 'https://example.com/e2e')
      })

      test('a blog can be liked', async ({ page }) => {
        await page.getByRole('link', { name: 'Playwright E2E Blog E2E Author' }).click()
        await expect(page.getByText('0 likes')).toBeVisible()
        await page.getByRole('button', { name: 'like' }).click()
        await expect(page.getByText('1 likes')).toBeVisible()
      })

      test('the user who added the blog can delete it', async ({ page }) => {
        await page.getByRole('link', { name: 'Playwright E2E Blog E2E Author' }).click()
        page.on('dialog', dialog => dialog.accept())
        await page.getByRole('button', { name: 'remove' }).click()
        await expect(page.getByRole('link', { name: 'Playwright E2E Blog E2E Author' })).not.toBeVisible()
      })

      test('only the creator sees the delete button', async ({ page, request }) => {
        await request.post('http://localhost:3001/api/users', {
          data: {
            name: 'Other User',
            username: 'otheruser',
            password: 'otherpassword',
          },
        })

        await page.getByRole('button', { name: 'logout' }).click()
        await loginWith(page, 'otheruser', 'otherpassword')
        await expect(page.getByText('Other User logged in')).toBeVisible()

        await page.getByRole('link', { name: 'Playwright E2E Blog E2E Author' }).click()
        await expect(page.getByRole('button', { name: 'like' })).toBeVisible()
        await expect(page.getByRole('button', { name: 'remove' })).not.toBeVisible()
      })
    })

    test('blogs are arranged in descending order by likes', async ({ page }) => {
      await createBlog(page, 'First Blog', 'Author A', 'https://example.com/a')
      await createBlog(page, 'Second Blog', 'Author B', 'https://example.com/b')
      await createBlog(page, 'Third Blog', 'Author C', 'https://example.com/c')

      // Like Third Blog twice
      await page.getByRole('link', { name: 'Third Blog Author C' }).click()
      await page.getByRole('button', { name: 'like' }).click()
      await expect(page.getByText('1 likes')).toBeVisible()
      await page.getByRole('button', { name: 'like' }).click()
      await expect(page.getByText('2 likes')).toBeVisible()

      // Go back and like Second Blog once
      await page.getByRole('link', { name: 'blogs' }).click()
      await page.getByRole('link', { name: 'Second Blog Author B' }).click()
      await page.getByRole('button', { name: 'like' }).click()
      await expect(page.getByText('1 likes')).toBeVisible()

      await page.getByRole('link', { name: 'blogs' }).click()
      const blogLinks = page.locator('.blog a')
      await expect(blogLinks.nth(0)).toHaveText('Third Blog Author C')
      await expect(blogLinks.nth(1)).toHaveText('Second Blog Author B')
      await expect(blogLinks.nth(2)).toHaveText('First Blog Author A')
    })
  })
})
