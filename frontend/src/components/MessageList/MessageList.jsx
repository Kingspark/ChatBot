import ChatMessage from '../ChatMessage/ChatMessage';
import styles from './MessageList.module.css';

const STARTERS = [
  'Explain how a REST API works with a simple example',
  'Write a JavaScript function that removes duplicates from an array',
  'Help me plan a one-week study schedule',
];

function ErrorBanner({ message, onRetry }) {
  return (
    <div className={styles.errorBanner} role='alert'>
      <span>{message}</span>
      <button type='button' className={styles.retryBtn} onClick={onRetry}>
        Try again
      </button>
    </div>
  );
}

export default function MessageList({
  conversations,
  historyStatus,
  isLoading,
  messagesEndRef,
  errorMessage,
  onRetry,
  onReloadHistory,
  onPickStarter,
}) {
  const isEmpty = conversations.length === 0;

  return (
    <div className={styles.messages}>
      <div className={styles.column}>
        {historyStatus === 'error' && (
          <ErrorBanner
            message="Your earlier messages couldn't be loaded. Check that the server is running."
            onRetry={onReloadHistory}
          />
        )}

        {isEmpty && historyStatus === 'loading' && (
          <p className={styles.status}>Loading your messages…</p>
        )}

        {isEmpty && historyStatus === 'ready' && (
          <div className={styles.empty}>
            <img src={`${import.meta.env.BASE_URL}favicon.svg`} alt='' width='56' height='56' />
            <h2>What would you like to know?</h2>
            <p>Type a question below, or start with one of these.</p>
            <div className={styles.starters}>
              {STARTERS.map(starter => (
                <button
                  key={starter}
                  type='button'
                  onClick={() => onPickStarter(starter)}
                >
                  {starter}
                </button>
              ))}
            </div>
          </div>
        )}

        {conversations.map(msg => (
          <ChatMessage
            key={msg.id}
            id={msg.id}
            role={msg.role}
            content={msg.content}
          />
        ))}

        {isLoading && (
          <div className={styles.loading} role='status' aria-label='Writing a reply'>
            <span />
            <span />
            <span />
          </div>
        )}

        {errorMessage && (
          <ErrorBanner
            message={`Your message wasn't answered. ${errorMessage}`}
            onRetry={onRetry}
          />
        )}
        <div ref={messagesEndRef} />
      </div>
    </div>
  );
}
