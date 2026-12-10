import { useState } from 'react';
import { Send, BriefcaseBusiness, Link2, Check } from 'lucide-react';

export default function ShareBar({ title }) {
  const [copied, setCopied] = useState(false);
  const url = window.location.href;
  const encodedUrl = encodeURIComponent(url);
  const encodedTitle = encodeURIComponent(title || '');

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // fallback: select & copy
    }
  };

  const shareLinks = [
    {
      label: 'Share on X',
      icon: <Send size={16} />,
      href: `https://twitter.com/intent/tweet?url=${encodedUrl}&text=${encodedTitle}`,
    },
    {
      label: 'Share on LinkedIn',
      icon: <BriefcaseBusiness size={16} />,
      href: `https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}`,
    },
  ];

  return (
    <div className="mt-10 pt-6 border-t border-gray-200">
      <p className="text-xs uppercase tracking-widest font-semibold text-gray-400 mb-3">
        Share this story
      </p>
      <div className="flex items-center gap-3">
        {shareLinks.map(({ label, icon, href }) => (
          <a
            key={label}
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={label}
            className="flex items-center gap-2 px-4 py-2 text-sm border border-gray-300 rounded-xs text-gray-600 hover:border-[var(--color-savanna)] hover:text-[var(--color-savanna)] transition-colors"
          >
            {icon}
            <span className="hidden sm:inline">{label.replace('Share on ', '')}</span>
          </a>
        ))}

        <button
          onClick={copyLink}
          aria-label="Copy article link"
          className="flex items-center gap-2 px-4 py-2 text-sm border border-gray-300 rounded-xs text-gray-600 hover:border-[var(--color-savanna)] hover:text-[var(--color-savanna)] transition-colors"
        >
          {copied ? <Check size={16} className="text-green-600" /> : <Link2 size={16} />}
          <span className="hidden sm:inline">{copied ? 'Copied!' : 'Copy link'}</span>
        </button>
      </div>
    </div>
  );
}
