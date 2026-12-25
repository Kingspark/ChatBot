import { useEffect, useMemo, useState } from 'react';
import { Search, X } from 'lucide-react';
import styles from './Sidebar.module.css';

const getDayLabel = createdAt => {
  const date = new Date(createdAt);
  const today = new Date();
  const yesterday = new Date();
  yesterday.setDate(today.getDate() - 1);

  if (date.toDateString() === today.toDateString()) return 'Today';
  if (date.toDateString() === yesterday.toDateString()) return 'Yesterday';

  return date.toLocaleDateString(undefined, {
    month: 'long',
    day: 'numeric',
    year: date.getFullYear() === today.getFullYear() ? undefined : 'numeric',
  });
};

// Newest questions first, grouped under the day they were asked.
const groupByDay = questions => {
  const groups = [];
  for (const question of [...questions].reverse()) {
    const label = getDayLabel(question.createdAt);
    const current = groups[groups.length - 1];
    if (current?.label === label) current.items.push(question);
    else groups.push({ label, items: [question] });
  }
  return groups;
};

export default function Sidebar({ conversations, isOpen, onClose, onSelect }) {
  const [query, setQuery] = useState('');

  const groups = useMemo(() => {
    const term = query.trim().toLowerCase();
    return groupByDay(
      conversations.filter(
        msg => msg.role === 'user' && msg.content.toLowerCase().includes(term),
      ),
    );
  }, [conversations, query]);

  useEffect(() => {
    if (!isOpen) return undefined;
    const handleKeyDown = e => {
      if (
        e.key === 'Escape' &&
        window.matchMedia('(max-width: 860px)').matches
      ) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  return (
    <>
      {isOpen && <div className={styles.backdrop} onClick={onClose} />}
      <aside
        id='question-history'
        className={styles.sidebar}
        hidden={!isOpen}
        aria-label='Your questions'
      >
        <div className={styles.header}>
          <h2>Your questions</h2>
          <button
            type='button'
            className={styles.closeBtn}
            onClick={onClose}
            aria-label='Close your questions'
          >
            <X size={20} />
          </button>
        </div>

        <label className={styles.search}>
          <Search size={17} aria-hidden='true' />
          <input
            id='question-search'
            type='search'
            placeholder='Search'
            aria-label='Search your questions'
            value={query}
            onChange={e => setQuery(e.target.value)}
          />
        </label>

        <nav className={styles.list} aria-label='Jump to a question'>
          {groups.length === 0 && (
            <p className={styles.none}>
              {query.trim()
                ? 'No questions match your search.'
                : 'Questions you ask will be listed here.'}
            </p>
          )}
          {groups.map(group => (
            <section key={group.label}>
              <h3>{group.label}</h3>
              {group.items.map(item => (
                <button
                  key={item.id}
                  type='button'
                  title={item.content}
                  onClick={() => onSelect(item.id)}
                >
                  {item.content}
                </button>
              ))}
            </section>
          ))}
        </nav>
      </aside>
    </>
  );
}
