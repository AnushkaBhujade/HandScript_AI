// utils/api.js — Frontend API helpers
const BASE_URL = "http://localhost:5000/api";

async function handleResponse(res) {
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || `Request failed: ${res.status}`);
  return data;
}

/**
 * Upload image and convert handwritten notes
 */
export async function convertNote(formData, onStepUpdate) {
  const res = await fetch(`${BASE_URL}/notes/convert`, {
    method: "POST",
    body: formData,
  });
  return handleResponse(res);
}

/**
 * Fetch all notes
 */
export async function fetchNotes(limit = 50, offset = 0) {
  const res = await fetch(`${BASE_URL}/notes?limit=${limit}&offset=${offset}`);
  return handleResponse(res);
}

/**
 * Search notes by query
 */
export async function searchNotes(query) {
  const res = await fetch(`${BASE_URL}/notes/search?q=${encodeURIComponent(query)}`);
  return handleResponse(res);
}

/**
 * Fetch a single note by ID
 */
export async function fetchNote(id) {
  const res = await fetch(`${BASE_URL}/notes/${id}`);
  return handleResponse(res);
}

/**
 * Delete a note by ID
 */
export async function deleteNote(id) {
  const res = await fetch(`${BASE_URL}/notes/${id}`, {
    method: "DELETE",
  });
  return handleResponse(res);
}

/**
 * Health check
 */
export async function checkHealth() {
  const res = await fetch(`${BASE_URL}/health`);
  return handleResponse(res);
}
