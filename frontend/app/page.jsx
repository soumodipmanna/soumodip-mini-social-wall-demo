"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import CommentModal from "../components/CommentModal";
import EditPostModal from "../components/EditPostModal";
import PostCard from "../components/PostCard";
import {
  addComment,
  buildAuthHeader,
  createPost,
  deletePost,
  fetchComments,
  fetchPosts,
  likePost,
  updatePost
} from "../lib/api";

const STORAGE_USERS = "msw_users";
const STORAGE_CURRENT = "msw_current_user";

export default function HomePage() {
  const [authUser, setAuthUser] = useState("");
  const [authPass, setAuthPass] = useState("");
  const [loginUser, setLoginUser] = useState("");
  const [loginPass, setLoginPass] = useState("");
  const [signupUser, setSignupUser] = useState("");
  const [signupPass, setSignupPass] = useState("");
  const [loginError, setLoginError] = useState("");
  const [signupError, setSignupError] = useState("");
  const [signupSuccess, setSignupSuccess] = useState("");
  const [authMode, setAuthMode] = useState("login");
  const [isAuthed, setIsAuthed] = useState(false);
  const [posts, setPosts] = useState([]);
  const [loadingFeed, setLoadingFeed] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [openPost, setOpenPost] = useState(null);
  const [comments, setComments] = useState([]);
  const [loadingComments, setLoadingComments] = useState(false);
  const [posting, setPosting] = useState(false);
  const [editingPost, setEditingPost] = useState(null);
  const [imagePreview, setImagePreview] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [sortOrder, setSortOrder] = useState("recent");
  const feedRef = useRef(null);

  const authHeader = useMemo(
    () => buildAuthHeader({ username: authUser, password: authPass }),
    [authUser, authPass]
  );

  const displayPosts = useMemo(() => {
    const sorted = [...posts];
    if (sortOrder === "liked") {
      sorted.sort((a, b) => b.likes - a.likes);
    } else {
      sorted.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
    }
    return sorted;
  }, [posts, sortOrder]);

  useEffect(() => {
    const legacyUser = localStorage.getItem("msw_auth_user");
    const legacyPass = localStorage.getItem("msw_auth_pass");
    const storedUsers = readUsers();
    if (legacyUser && legacyPass && storedUsers.length === 0) {
      writeUsers([{ username: legacyUser, password: legacyPass }]);
    }

    const savedCurrent = readCurrentUser();
    if (!savedCurrent) {
      return;
    }
    setAuthUser(savedCurrent.username);
    setAuthPass(savedCurrent.password);
    setIsAuthed(true);
  }, []);

  useEffect(() => {
    if (!isAuthed) {
      return;
    }
    const timer = setTimeout(() => {
      loadFeed(searchTerm);
    }, 250);
    return () => clearTimeout(timer);
  }, [searchTerm, isAuthed]);

  useEffect(() => {
    return () => {
      if (imagePreview) {
        URL.revokeObjectURL(imagePreview);
      }
    };
  }, [imagePreview]);

  async function loadFeed(query = "") {
    setLoadingFeed(true);
    try {
      const data = await fetchPosts(query, authHeader);
      setPosts(data);
    } catch (err) {
      if (err.status === 401 || err.status === 403) {
        handleLogout();
        setLoginError("Please sign in to continue.");
        return;
      }
    } finally {
      setLoadingFeed(false);
    }
  }

  function handleSignup(event) {
    event.preventDefault();
    setSignupError("");
    setSignupSuccess("");
    const username = signupUser.trim();
    const password = signupPass;
    if (!username || !password) {
      setSignupError("Username and password are required.");
      return;
    }
    const users = readUsers();
    const exists = users.some((user) => user.username === username);
    if (exists) {
      setSignupError("Username already exists.");
      return;
    }
    writeUsers([...users, { username, password }]);
    setSignupSuccess("Account created. Please sign in.");
    setSignupUser("");
    setSignupPass("");
    setAuthMode("login");
  }

  function handleLogin(event) {
    event.preventDefault();
    setLoginError("");
    const username = loginUser.trim();
    const password = loginPass;
    const users = readUsers();
    const match = users.find(
      (user) => user.username === username && user.password === password
    );
    if (!match) {
      setLoginError("Invalid username or password.");
      return;
    }
    writeCurrentUser(match);
    setAuthUser(match.username);
    setAuthPass(match.password);
    setIsAuthed(true);
    loadFeed(searchTerm);
  }

  function handleLogout() {
    localStorage.removeItem(STORAGE_CURRENT);
    setAuthUser("");
    setAuthPass("");
    setLoginUser("");
    setLoginPass("");
    setIsAuthed(false);
    setPosts([]);
  }

  async function handleCreatePost(event) {
    event.preventDefault();
    const form = event.currentTarget;
    setPosting(true);
    const formData = new FormData(form);
    formData.set("username", authUser || "admin");
    try {
      await createPost(formData, authHeader);
      form.reset();
      setImagePreview("");
      setSuccessMessage("Posted! Your update is live.");
      setTimeout(() => setSuccessMessage(""), 2000);
      await loadFeed(searchTerm);
      if (feedRef.current) {
        feedRef.current.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    } catch (err) {
      alert(err.message);
    } finally {
      setPosting(false);
    }
  }

  async function handleLike(post) {
    try {
      const updated = await likePost(post.id, authHeader);
      setPosts((prev) =>
        prev.map((item) => (item.id === post.id ? { ...item, likes: updated.likes } : item))
      );
    } catch (err) {
      alert(err.message);
    }
  }

  async function handleOpen(post) {
    setOpenPost(post);
    setLoadingComments(true);
    try {
      const data = await fetchComments(post.id, authHeader);
      setComments(data);
    } catch (err) {
      alert(err.message);
    } finally {
      setLoadingComments(false);
    }
  }

  async function handleAddComment(payload) {
    if (!openPost) {
      return;
    }
    try {
      await addComment(openPost.id, payload, authHeader);
      await handleOpen(openPost);
      await loadFeed(searchTerm);
    } catch (err) {
      alert(err.message);
    }
  }

  async function handleEdit(post) {
    setEditingPost(post);
  }

  async function handleDelete(post) {
    const confirmed = window.confirm("Delete this post?");
    if (!confirmed) {
      return;
    }
    try {
      await deletePost(post.id, authHeader);
      await loadFeed(searchTerm);
    } catch (err) {
      alert(err.message);
    }
  }

  if (!isAuthed) {
    return (
      <section className="login-screen">
        <div className="login-card">
          <p className="eyebrow">Mini Social Wall</p>
          <h1>{authMode === "signup" ? "Create account" : "Welcome back"}</h1>
          <p className="tag">
            {authMode === "signup"
              ? "Sign up with a new username and password."
              : "Sign in to continue."}
          </p>
          {authMode === "signup" ? (
            <form onSubmit={handleSignup}>
              <label>
                <span>Username</span>
                <input
                  type="text"
                  placeholder="soumo"
                  value={signupUser}
                  onChange={(event) => setSignupUser(event.target.value)}
                  required
                />
              </label>
              <label>
                <span>Password</span>
                <input
                  type="password"
                  placeholder="Create a password"
                  value={signupPass}
                  onChange={(event) => setSignupPass(event.target.value)}
                  required
                />
              </label>
              <p>
                <button type="submit">Create account</button>
              </p>
              {signupError ? <p className="tag">{signupError}</p> : null}
              {signupSuccess ? <p className="success">{signupSuccess}</p> : null}
            </form>
          ) : (
            <form onSubmit={handleLogin}>
              <label>
                <span>Username</span>
                <input
                  type="text"
                  placeholder="soumo"
                  value={loginUser}
                  onChange={(event) => setLoginUser(event.target.value)}
                  required
                />
              </label>
              <label>
                <span>Password</span>
                <input
                  type="password"
                  placeholder="Your password"
                  value={loginPass}
                  onChange={(event) => setLoginPass(event.target.value)}
                  required
                />
              </label>
              <p>
              <button type="submit">Sign in</button>
              </p>
              {loginError ? <p className="tag">{loginError}</p> : null}
            </form>
          )}
          <button
            type="button"
            className="ghost"
            onClick={() => {
              setAuthMode(authMode === "signup" ? "login" : "signup");
              setLoginError("");
              setSignupError("");
              setSignupSuccess("");
            }}
          >
            {authMode === "signup"
              ? "Already have an account? Sign in"
              : "New here? Create an account"}
          </button>
        </div>
      </section>
    );
  }

  const totalLikes = posts.reduce((sum, post) => sum + post.likes, 0);

  return (
    <div className="wall-screen">
      <header className="app-header">
        <div>
          <p className="eyebrow">Mini Social Wall</p>
          <h1>Share the spark. Watch it spread.</h1>
        </div>
        <div className="stats">
          <span className="signed-in">Signed in as {authUser || "admin"}</span>
          <span>{posts.length} posts</span>
          <span>{totalLikes} likes</span>
          <button className="ghost" type="button" onClick={handleLogout}>
            Logout
          </button>
        </div>
      </header>

      <main className="layout">
        <section className="composer">
          <h2>Create a post</h2>
          <div className="auth-banner">Signed in as {authUser || "admin"}</div>
          <form onSubmit={handleCreatePost}>
            <label>
              <span>Update</span>
              <textarea name="text" rows="3" placeholder="What are you working on?" required></textarea>
            </label>
            <label className="file-input">
              <span>Image (optional)</span>
              <input
                type="file"
                name="image"
                accept="image/*"
                onChange={(event) => {
                  const file = event.target.files?.[0];
                  if (!file) {
                    setImagePreview("");
                    return;
                  }
                  const url = URL.createObjectURL(file);
                  setImagePreview(url);
                }}
              />
            </label>
            {imagePreview ? (
              <div className="image-preview">
                <img src={imagePreview} alt="Selected preview" />
              </div>
            ) : null}
            <button type="submit" disabled={posting}>
              {posting ? "Posting..." : "Post update"}
            </button>
            {successMessage ? <p className="success">{successMessage}</p> : null}
          </form>
        </section>

        <section className="feed">
          <div className="feed-header">
            <h2>Live feed</h2>
            <div className="feed-controls">
              <div className="search-field">
                <input
                  className="search-input"
                  type="search"
                  placeholder="Search posts by keyword or user"
                  value={searchTerm}
                  onChange={(event) => setSearchTerm(event.target.value)}
                />
              </div>
              <select
                className="sort-select"
                value={sortOrder}
                onChange={(event) => setSortOrder(event.target.value)}
              >
                <option value="recent">Recent</option>
                <option value="liked">Most Liked</option>
              </select>
            </div>
          </div>
          <div className="feed-list" ref={feedRef}>
            {loadingFeed
              ? Array.from({ length: 3 }).map((_, index) => (
                  <div className="post-card skeleton" key={`skeleton-${index}`} />
                ))
              : displayPosts.map((post) => (
                  <PostCard
                    key={post.id}
                    post={post}
                    onLike={handleLike}
                    onOpen={handleOpen}
                    onEdit={handleEdit}
                    onDelete={handleDelete}
                  />
                ))}
          </div>
        </section>
      </main>

      <CommentModal
        post={openPost}
        comments={comments}
        loading={loadingComments}
        onClose={() => setOpenPost(null)}
        onSubmit={handleAddComment}
      />
      <EditPostModal
        post={editingPost}
        onClose={() => setEditingPost(null)}
        onSave={async (text) => {
          if (!editingPost) {
            return;
          }
          try {
            await updatePost(editingPost.id, { text }, authHeader);
            setEditingPost(null);
            await loadFeed(searchTerm);
          } catch (err) {
            alert(err.message);
          }
        }}
      />
    </div>
  );
}

function readUsers() {
  try {
    const raw = localStorage.getItem(STORAGE_USERS);
    return raw ? JSON.parse(raw) : [];
  } catch (err) {
    return [];
  }
}

function writeUsers(users) {
  localStorage.setItem(STORAGE_USERS, JSON.stringify(users));
}

function readCurrentUser() {
  try {
    const raw = localStorage.getItem(STORAGE_CURRENT);
    return raw ? JSON.parse(raw) : null;
  } catch (err) {
    return null;
  }
}

function writeCurrentUser(user) {
  localStorage.setItem(STORAGE_CURRENT, JSON.stringify(user));
}
