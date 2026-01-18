const API_BASE = process.env.NEXT_PUBLIC_API_BASE || "http://localhost:4000";

function buildError(response, payload) {
  const error = new Error(payload?.error || "Request failed");
  error.status = response.status;
  return error;
}

async function request(path, options = {}) {
  const response = await fetch(`${API_BASE}${path}`, options);
  if (!response.ok) {
    const payload = await response.json().catch(() => ({}));
    throw buildError(response, payload);
  }
  return response.json();
}

export function buildAuthHeader({ username, password }) {
  if (!username || !password) {
    return null;
  }
  return `Basic ${btoa(`${username}:${password}`)}`;
}

export function checkAuth(authHeader) {
  return request("/auth/check", {
    headers: { Authorization: authHeader }
  });
}

export function fetchPosts(query, authHeader) {
  const q = query ? `?q=${encodeURIComponent(query)}` : "";
  return request(`/posts${q}`, {
    headers: authHeader ? { Authorization: authHeader } : {}
  });
}

export function createPost(formData, authHeader) {
  return request("/posts", {
    method: "POST",
    headers: { Authorization: authHeader },
    body: formData
  });
}

export function likePost(postId, authHeader) {
  return request(`/posts/${postId}/like`, {
    method: "POST",
    headers: { Authorization: authHeader }
  });
}

export function fetchComments(postId, authHeader) {
  return request(`/posts/${postId}/comments`, {
    headers: authHeader ? { Authorization: authHeader } : {}
  });
}

export function addComment(postId, payload, authHeader) {
  return request(`/posts/${postId}/comment`, {
    method: "POST",
    headers: {
      Authorization: authHeader,
      "Content-Type": "application/json"
    },
    body: JSON.stringify(payload)
  });
}

export function updatePost(postId, payload, authHeader) {
  return request(`/posts/${postId}`, {
    method: "PUT",
    headers: {
      Authorization: authHeader,
      "Content-Type": "application/json"
    },
    body: JSON.stringify(payload)
  });
}

export function deletePost(postId, authHeader) {
  return request(`/posts/${postId}`, {
    method: "DELETE",
    headers: { Authorization: authHeader }
  });
}
