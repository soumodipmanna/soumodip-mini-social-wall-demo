import { useEffect, useRef } from "react";

export default function CommentModal({ post, comments, onClose, onSubmit, loading }) {
  const dialogRef = useRef(null);

  useEffect(() => {
    if (!dialogRef.current) {
      return;
    }
    if (post) {
      dialogRef.current.showModal();
    } else {
      dialogRef.current.close();
    }
  }, [post]);

  if (!post) {
    return <dialog className="modal" ref={dialogRef} />;
  }

  return (
    <dialog
      className="modal"
      ref={dialogRef}
      onClick={(event) => {
        if (event.target === dialogRef.current) {
          onClose();
        }
      }}
    >
      <div className="modal-card">
        <button className="modal-close" onClick={onClose} aria-label="Close">
          ×
        </button>
        <div className="post-header">
          <span className="post-user">{post.username}</span>
          <span className="post-date">{new Date(post.created_at).toLocaleString()}</span>
        </div>
        <p className="post-text">{post.text}</p>
        <div className="comment-list">
          {loading ? (
            <p className="tag">Loading comments...</p>
          ) : comments.length === 0 ? (
            <p className="tag">No comments yet. Be the first.</p>
          ) : (
            comments.map((comment) => (
              <div className="comment" key={comment.id}>
                <strong>{comment.username}</strong>
                <p>{comment.comment}</p>
                <span>{new Date(comment.created_at).toLocaleString()}</span>
              </div>
            ))
          )}
        </div>
        <form
          onSubmit={(event) => {
            event.preventDefault();
            const data = new FormData(event.currentTarget);
            onSubmit({
              username: data.get("username"),
              comment: data.get("comment")
            });
            event.currentTarget.reset();
          }}
        >
          <label>
            <span>Username</span>
            <input name="username" type="text" placeholder="@you" required />
          </label>
          <label>
            <span>Comment</span>
            <textarea name="comment" rows="2" placeholder="Add a comment" required></textarea>
          </label>
          <button type="submit">Add comment</button>
        </form>
      </div>
    </dialog>
  );
}
