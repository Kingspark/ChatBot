const STORAGE_KEY = 'chatbot_visitor_id';

// Random per-browser ID that keeps each visitor's conversation private.
export const getVisitorId = () => {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (saved && /^[a-f0-9]{32}$/.test(saved)) return saved;

  const bytes = crypto.getRandomValues(new Uint8Array(16));
  const visitorId = Array.from(bytes, byte =>
    byte.toString(16).padStart(2, '0'),
  ).join('');
  localStorage.setItem(STORAGE_KEY, visitorId);
  return visitorId;
};
