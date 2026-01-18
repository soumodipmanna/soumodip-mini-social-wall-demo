import { useEffect, useRef, useState } from "react";

export default function EditPostModal({ post, onClose, onSave }) {
  const dialogRef = useRef(null);
  const [text, setText] = useState("");

  useEffect(() => {
    if (!dialogRef.current) {
      return;
    }
    if (post) {
      setText(post.text || "");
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
        <h3>Edit post</h3>
        <form
          onSubmit={(event) => {
            event.preventDefault();
            onSave(text);
          }}
        >
          <label>
            <span>Update</span>
            <textarea
              rows="4"
              value={text}
              onChange={(event) => setText(event.target.value)}
              required
            />
          </label>
          <button type="submit">Save changes</button>
        </form>
      </div>
    </dialog>
  );
}
