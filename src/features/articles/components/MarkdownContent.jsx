function safeHref(value) {
  const href = value.trim();
  return /^(https?:\/\/|mailto:|\/|#|\.\/|\.\.\/)/i.test(href) ? href : null;
}

function renderInline(text) {
  const pattern = /(\[[^\]]+\]\([^)]+\)|\*\*[^*]+\*\*|__[^_]+__|`[^`]+`|\*[^*]+\*|_[^_]+_)/g;
  const parts = text.split(pattern);

  return parts.map((part, index) => {
    if (!part) return null;

    const link = part.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
    if (link) {
      const href = safeHref(link[2]);
      return href
        ? <a key={index} href={href} rel={href.startsWith('http') ? 'noreferrer' : undefined}>{link[1]}</a>
        : link[1];
    }
    if (/^\*\*[^*]+\*\*$/.test(part) || /^__[^_]+__$/.test(part)) {
      return <strong key={index}>{part.slice(2, -2)}</strong>;
    }
    if (/^`[^`]+`$/.test(part)) {
      return <code key={index}>{part.slice(1, -1)}</code>;
    }
    if (/^\*[^*]+\*$/.test(part) || /^_[^_]+_$/.test(part)) {
      return <em key={index}>{part.slice(1, -1)}</em>;
    }
    return part;
  });
}

function isBlockStart(line) {
  return /^\s{0,3}(#{1,6})\s+/.test(line)
    || /^\s{0,3}(?:[-*_]\s*){3,}$/.test(line)
    || /^\s*>\s?/.test(line)
    || /^\s*[-*+]\s+/.test(line)
    || /^\s*\d+[.)]\s+/.test(line);
}

export default function MarkdownContent({ content }) {
  if (!content) return null;

  const lines = String(content).replace(/\r\n?/g, '\n').split('\n');
  const blocks = [];
  let index = 0;

  while (index < lines.length) {
    const line = lines[index];
    if (!line.trim()) {
      index += 1;
      continue;
    }

    const heading = line.match(/^\s{0,3}(#{1,6})\s+(.+?)\s*#*\s*$/);
    if (heading) {
      const level = heading[1].length;
      blocks.push({ type: 'heading', level, text: heading[2], key: index });
      index += 1;
      continue;
    }

    if (/^\s{0,3}(?:[-*_]\s*){3,}$/.test(line)) {
      blocks.push({ type: 'rule', key: index });
      index += 1;
      continue;
    }

    if (/^\s*>\s?/.test(line)) {
      const quoteLines = [];
      while (index < lines.length && /^\s*>\s?/.test(lines[index])) {
        quoteLines.push(lines[index].replace(/^\s*>\s?/, ''));
        index += 1;
      }
      blocks.push({ type: 'quote', text: quoteLines.join('\n'), key: index });
      continue;
    }

    const unordered = line.match(/^\s*[-*+]\s+(.+)$/);
    const ordered = line.match(/^\s*\d+[.)]\s+(.+)$/);
    if (unordered || ordered) {
      const orderedList = Boolean(ordered);
      const items = [];
      while (index < lines.length) {
        const item = lines[index].match(
          orderedList ? /^\s*\d+[.)]\s+(.+)$/ : /^\s*[-*+]\s+(.+)$/
        );
        if (!item) break;
        items.push(item[1]);
        index += 1;
      }
      blocks.push({ type: orderedList ? 'ordered-list' : 'list', items, key: index });
      continue;
    }

    const paragraph = [line];
    index += 1;
    while (index < lines.length && lines[index].trim() && !isBlockStart(lines[index])) {
      paragraph.push(lines[index]);
      index += 1;
    }
    blocks.push({ type: 'paragraph', text: paragraph.join('\n'), key: index });
  }

  return blocks.map((block) => {
    if (block.type === 'heading') {
      const Tag = `h${Math.min(block.level, 4)}`;
      return <Tag key={block.key}>{renderInline(block.text)}</Tag>;
    }
    if (block.type === 'rule') return <hr key={block.key} />;
    if (block.type === 'quote') {
      return <blockquote key={block.key}>{renderInline(block.text)}</blockquote>;
    }
    if (block.type === 'list' || block.type === 'ordered-list') {
      const Tag = block.type === 'list' ? 'ul' : 'ol';
      return (
        <Tag key={block.key}>
          {block.items.map((item, itemIndex) => <li key={itemIndex}>{renderInline(item)}</li>)}
        </Tag>
      );
    }
    return <p key={block.key}>{renderInline(block.text)}</p>;
  });
}
