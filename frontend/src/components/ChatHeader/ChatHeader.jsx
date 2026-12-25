import { PanelLeft, User } from 'lucide-react';
import styles from './ChatHeader.module.css';

const getInitials = name => {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
};

export default function ChatHeader({
  userName,
  isSidebarOpen,
  onToggleSidebar,
}) {
  const hasName = Boolean(userName?.trim());

  return (
    <header className={styles.header}>
      <button
        type='button'
        className={styles.toggle}
        onClick={onToggleSidebar}
        aria-expanded={isSidebarOpen}
        aria-controls='question-history'
        aria-label={isSidebarOpen ? 'Hide your questions' : 'Show your questions'}
      >
        <PanelLeft size={20} />
      </button>
      <img src={`${import.meta.env.BASE_URL}favicon.svg`} alt='' width='26' height='26' />
      <h1 className={styles.title}>AI enabled ChatBot</h1>
      <div className={styles.avatar} title={hasName ? userName : 'You'}>
        {hasName ? getInitials(userName) : <User size={16} aria-hidden='true' />}
      </div>
    </header>
  );
}
