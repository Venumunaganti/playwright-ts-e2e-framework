import { test, expect } from '@playwright/test';
import { ApiClient, Post } from '../../src/api/ApiClient';

/**
 * API tests against JSONPlaceholder (a public fake REST API).
 * They use Playwright's built-in request client, so no browser is opened.
 */
test.describe('Posts API', () => {
  test('GET /posts returns 200 and a list of 100 posts', async ({ request }) => {
    const api = new ApiClient(request);
    const response = await api.get('/posts');

    expect(response.status()).toBe(200);
    const posts: Post[] = await response.json();
    expect(posts).toHaveLength(100);
  });

  test('GET /posts/1 returns a post with the expected fields', async ({ request }) => {
    const api = new ApiClient(request);
    const response = await api.get('/posts/1');

    expect(response.status()).toBe(200);
    const post: Post = await response.json();
    expect(post.id).toBe(1);
    expect(typeof post.userId).toBe('number');
    expect(post.title.length).toBeGreaterThan(0);
  });

  test('POST /posts creates a post and echoes the data back', async ({ request }) => {
    const api = new ApiClient(request);
    const newPost = { title: 'Playwright API test', body: 'created by an automated test', userId: 7 };
    const response = await api.post('/posts', newPost);

    expect(response.status()).toBe(201);
    const created = await response.json();
    expect(created).toMatchObject(newPost);
    expect(created.id).toBeDefined();
  });

  test('GET /posts/9999 returns 404 for a missing post', async ({ request }) => {
    const api = new ApiClient(request);
    const response = await api.get('/posts/9999');

    expect(response.status()).toBe(404);
  });

  test('PUT /posts/1 replaces the post', async ({ request }) => {
    const api = new ApiClient(request);
    const updated = { id: 1, title: 'updated title', body: 'updated body', userId: 1 };
    const response = await api.put('/posts/1', updated);

    expect(response.status()).toBe(200);
    expect(await response.json()).toMatchObject({ title: 'updated title' });
  });
});
