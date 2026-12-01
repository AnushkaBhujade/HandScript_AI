import { useState } from "react";

export default function NotesList({ notes, loading, onDelete, onRefresh }) {
  const [expanded, setExpanded] = useState(null);

  if (loading) return <div className="loading-state">⏳ Loading notes...</div>;
  if (!notes.length) return (
    <div className="empty-state">
      <p>📭 No notes yet.</p>
      <button onClick={onRefresh} className="btn-secondary">Refresh</button>
    </div>
  );

  return (
    <div className="notes-list">
      {notes.map((note) => (
        <div key={note.id} className="note-card">
          <div className="note-card-header" onClick={() => setExpanded(expanded === note.id ? null : note.id)}>
            <div>
              <h3>{note.title || "Untitled Note"}</h3>
              <div className="note-meta">
                <span>{new Date(note.createdAt || note.created_at).toLocaleDateString()}</span>
                {note.tags?.slice(0, 3).map((tag) => <span key={tag} className="tag">{tag}</span>)}
              </div>
            </div>
            <div className="note-card-actions">
              <button onClick={(e) => { e.stopPropagation(); onDelete(note.id); }} className="btn-danger-sm">🗑️</button>
              <span className="expand-icon">{expanded === note.id ? "▲" : "▼"}</span>
            </div>
          </div>
          {expanded === note.id && (
            <div className="note-card-body">
              {note.summary && <p className="note-summary">{note.summary}</p>}
              <pre className="note-preview">{note.digitalNotes?.substring(0, 500)}...</pre>
            </div>
          )}
        </div>
      ))}
    </div>
  );
}