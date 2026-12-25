import { useLayoutEffect, useRef, useState } from 'react';
import { ArrowUp } from 'lucide-react';
import styles from './ChatInput.module.css';

export default function ChatInput({ handleSendMessage, isLoading }) {
  const [input, setInput] = useState('');
  const textareaRef = useRef(null);
  const canSend = Boolean(input.trim()) && !isLoading;

  // Grow with the text; CSS max-height caps it and turns on scrolling.
  useLayoutEffect(() => {
    const textarea = textareaRef.current;
    textarea.style.height = 'auto';
    textarea.style.height = `${textarea.scrollHeight}px`;
  }, [input]);

  const handleSubmit = e => {
    e.preventDefault();
    if (!canSend) return;

    handleSendMessage(input.trim());
    setInput('');
    textareaRef.current.focus();
  };

  const handleKeyDown = e => {
    // isComposing: Enter is confirming an IME suggestion, not sending.
    if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
      handleSubmit(e);
    }
  };

  return (
    <div className={styles.container}>
      <form className={styles.form} onSubmit={handleSubmit}>
        <textarea
          ref={textareaRef}
          id='chat-input'
          rows={1}
          className={styles.input}
          placeholder='Ask a question'
          aria-label='Your message'
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
        />
        <button
          type='submit'
          className={styles.submitBtn}
          disabled={!canSend}
          aria-label='Send message'
        >
          <ArrowUp size={20} />
        </button>
      </form>
      <p className={styles.hint}>
        AI answers can be wrong. Check anything important.
      </p>
    </div>
  );
}
