export default function PostCard({ post, onLike, onOpen, onEdit, onDelete }) {
  const apiBase = process.env.NEXT_PUBLIC_API_BASE || "http://localhost:4000";
  const initial = (post.username || "?").charAt(0).toUpperCase();
  return (
    <article className="post-card threads">
      <div className="avatar">{initial}</div>
      <div className="post-header">
        <div className="post-userline">
          <span className="post-user">@{post.username}</span>
          <span className="post-date">
            • {new Date(post.created_at).toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" })}
          </span>
        </div>
      </div>
      <p className="post-text">{post.text}</p>
      {post.image_url ? (
        <img
          className="post-image"
          src={`${apiBase}${post.image_url}`}
          alt="Post image"
        />
      ) : null}
      <div className="post-actions">
        <button type="button" className="action like" onClick={() => onLike(post)}>
          <span className="icon icon-like" aria-hidden="true"></span>
          <span className="label">Like</span>
          <span className="count">{post.likes}</span>
        </button>
        <button type="button" className="action comment" onClick={() => onOpen(post)}>
          <span className="icon icon-comment" aria-hidden="true"></span>
          <span className="label">Comment</span>
          <span className="count">{post.comments_count}</span>
        </button>
        <button type="button" className="action edit" onClick={() => onEdit(post)}>
          <span className="icon icon-edit" aria-hidden="true"></span>
          <span className="label">Edit</span>
        </button>
        <button type="button" className="action delete" onClick={() => onDelete(post)}>
          <span className="icon icon-delete" aria-hidden="true"></span>
          <span className="label">Delete</span>
        </button>
        <span className="tag">View details</span>
      </div>
    </article>
  );
}
