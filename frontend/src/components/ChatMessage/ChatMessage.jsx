import { memo, useState } from 'react';
import { Check, Copy } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { vscDarkPlus } from 'react-syntax-highlighter/dist/esm/styles/prism';
import styles from './ChatMessage.module.css';

function CopyButton({ text, label }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch (error) {
      console.error('Copy failed:', error);
    }
  };

  return (
    <button type='button' className={styles.copyBtn} onClick={handleCopy}>
      {copied ? <Check size={15} /> : <Copy size={15} />}
      <span aria-live='polite'>{copied ? 'Copied' : label}</span>
    </button>
  );
}

const markdownComponents = {
  // Block code brings its own container, so drop the default <pre>.
  pre({ children }) {
    const { className, children: code } = children.props;
    const language = /language-([\w+#-]+)/.exec(className || '')?.[1] ?? 'text';
    const text = String(code ?? '').replace(/\n$/, '');

    return (
      <div className={styles.codeBlock}>
        <div className={styles.codeHeader}>
          <span>{language}</span>
          <CopyButton text={text} label='Copy code' />
        </div>
        <SyntaxHighlighter
          language={language}
          style={vscDarkPlus}
          PreTag='div'
          customStyle={{ margin: 0, background: 'none', fontSize: 14 }}
        >
          {text}
        </SyntaxHighlighter>
      </div>
    );
  },
};

function ChatMessage({ id, role, content }) {
  if (role === 'user') {
    return (
      <article id={`message-${id}`} className={styles.user} aria-label='You'>
        {content}
      </article>
    );
  }

  return (
    <article
      id={`message-${id}`}
      className={styles.assistant}
      aria-label='ChatBot'
    >
      <div className={styles.markdownBody}>
        <ReactMarkdown components={markdownComponents}>{content}</ReactMarkdown>
      </div>
      <CopyButton text={content} label='Copy' />
    </article>
  );
}

export default memo(ChatMessage);
