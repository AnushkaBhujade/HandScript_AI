// UploadZone.jsx — Drag & Drop image upload component
import { useState, useRef } from "react";

export default function UploadZone({ onFile }) {
  const [dragging, setDragging] = useState(false);
  const [preview, setPreview] = useState(null);
  const inputRef = useRef();

  const handleFile = (file) => {
    if (!file || !file.type.startsWith("image/")) return;
    const url = URL.createObjectURL(file);
    setPreview(url);
    setTimeout(() => onFile(file), 500);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragging(false);
    handleFile(e.dataTransfer.files[0]);
  };

  return (
    <div
      className={`upload-zone ${dragging ? "dragging" : ""} ${preview ? "has-preview" : ""}`}
      onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
      onDragLeave={() => setDragging(false)}
      onDrop={handleDrop}
      onClick={() => inputRef.current?.click()}
    >
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        style={{ display: "none" }}
        onChange={(e) => handleFile(e.target.files[0])}
      />
      {preview ? (
        <div className="preview-container">
          <img src={preview} alt="Preview" className="image-preview" />
          <p className="preview-label">✅ Image ready — processing...</p>
        </div>
      ) : (
        <div className="upload-content">
          <div className="upload-icon">📸</div>
          <h3>Drop your handwritten notes here</h3>
          <p>or click to browse • JPEG, PNG, WEBP supported • Max 10MB</p>
          <div className="upload-examples">
            <span>📓 Lecture notes</span>
            <span>📋 Meeting notes</span>
            <span>✍️ Journal entries</span>
            <span>📐 Math problems</span>
          </div>
        </div>
      )}
    </div>
  );
}
