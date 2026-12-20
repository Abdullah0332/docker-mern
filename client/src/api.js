const POSTS_URL = "/api/posts";

async function parse(response) {
  const body = await response.json().catch(() => null);
  if (!response.ok) {
    throw new Error(body?.message || `Request failed with status ${response.status}`);
  }
  return body;
}

export async function fetchPosts() {
  return parse(await fetch(POSTS_URL));
}

export async function createPost(content) {
  return parse(
    await fetch(POSTS_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ content }),
    })
  );
}
