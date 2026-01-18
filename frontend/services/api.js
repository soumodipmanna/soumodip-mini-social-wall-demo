const API_BASE = "http://localhost:4000";
let authHeader = null;

async function request(path, options = {}) {
  const headers = { ...(options.headers || {}) };
  if (authHeader) {
    headers.Authorization = authHeader;
  }
  if (Object.keys(headers).length > 0) {
    options.headers = headers;
  }
  const response = await fetch(`${API_BASE}${path}`, options);
  if (!response.ok) {
    const payload = await response.json().catch(() => ({}));
    const error = payload.error || "Request failed";
    throw new Error(error);
  }
  return response.json();
}

export function setAuth({ username, password }) {
  if (username && password) {
    authHeader = `Basic ${btoa(`${username}:${password}`)}`;
  } else {
    authHeader = null;
  }
}

export async function fetchPosts(query = "") {
  const q = query ? `?q=${encodeURIComponent(query)}` : "";
  return request(`/posts${q}`);
}

export async function checkAuth() {
  return request("/auth/check");
}

export async function createPost(formData) {
  return request("/posts", {
    method: "POST",
    body: formData
  });
}

export async function likePost(postId) {
  return request(`/posts/${postId}/like`, { method: "POST" });
}

export async function fetchComments(postId) {
  return request(`/posts/${postId}/comments`);
}

export async function addComment(postId, payload) {
  return request(`/posts/${postId}/comment`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload)
  });
}

export async function updatePost(postId, payload) {
  return request(`/posts/${postId}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload)
  });
}

export async function deletePost(postId) {
  return request(`/posts/${postId}`, { method: "DELETE" });
}
