function renderInline(text, keyPrefix) {
  const parts = [];
  const regex = /(\*\*[^*]+\*\*|`[^`]+`)/g;
  let lastIndex = 0;
  let match;
  let idx = 0;

  while ((match = regex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      parts.push(text.slice(lastIndex, match.index));
    }
    const token = match[0];
    if (token.startsWith('**') && token.endsWith('**')) {
      parts.push(
        <strong key={`${keyPrefix}-b-${idx++}`} className="font-semibold text-ink">
          {token.slice(2, -2)}
        </strong>
      );
    } else if (token.startsWith('`') && token.endsWith('`')) {
      parts.push(
        <code
          key={`${keyPrefix}-c-${idx++}`}
          className="rounded bg-ice-blue/70 px-1 py-0.5 text-xs font-mono text-navy"
        >
          {token.slice(1, -1)}
        </code>
      );
    }
    lastIndex = regex.lastIndex;
  }

  if (lastIndex < text.length) {
    parts.push(text.slice(lastIndex));
  }

  return parts;
}

/**
 * Renders basic Markdown (headings, bold, inline code, bullet & numbered lists)
 * purely via React nodes so HTML/scripts cannot be injected.
 */
export default function SafeMarkdown({ text }) {
  if (!text || typeof text !== 'string') return null;

  const lines = text.replace(/\r\n/g, '\n').split('\n');
  const blocks = [];
  let listItems = [];
  let listType = null;

  const flushList = () => {
    if (listItems.length === 0) return;
    if (listType === 'ol') {
      blocks.push(
        <ol
          key={`list-${blocks.length}`}
          className="list-decimal pl-5 space-y-1 text-sm leading-relaxed"
        >
          {listItems.map((item, i) => (
            <li key={i}>{renderInline(item, `ol-${blocks.length}-${i}`)}</li>
          ))}
        </ol>
      );
    } else {
      blocks.push(
        <ul
          key={`list-${blocks.length}`}
          className="list-disc pl-5 space-y-1 text-sm leading-relaxed"
        >
          {listItems.map((item, i) => (
            <li key={i}>{renderInline(item, `ul-${blocks.length}-${i}`)}</li>
          ))}
        </ul>
      );
    }
    listItems = [];
    listType = null;
  };

  for (let i = 0; i < lines.length; i += 1) {
    const line = lines[i].trim();

    if (!line) {
      flushList();
      continue;
    }

    const ulMatch = /^[-*]\s+(.+)$/.exec(line);
    if (ulMatch) {
      if (listType && listType !== 'ul') flushList();
      listType = 'ul';
      listItems.push(ulMatch[1]);
      continue;
    }

    const olMatch = /^\d+\.\s+(.+)$/.exec(line);
    if (olMatch) {
      if (listType && listType !== 'ol') flushList();
      listType = 'ol';
      listItems.push(olMatch[1]);
      continue;
    }

    flushList();

    const headingMatch = /^(#{1,3})\s+(.+)$/.exec(line);
    if (headingMatch) {
      const level = headingMatch[1].length;
      const headingClass =
        level === 1
          ? 'text-base font-bold text-navy'
          : level === 2
            ? 'text-sm font-bold text-navy'
            : 'text-xs font-bold uppercase tracking-wide text-winter-blue';
      blocks.push(
        <div key={`h-${blocks.length}`} className={headingClass}>
          {renderInline(headingMatch[2], `h-${blocks.length}`)}
        </div>
      );
      continue;
    }

    blocks.push(
      <p key={`p-${blocks.length}`} className="text-sm leading-relaxed">
        {renderInline(line, `p-${blocks.length}`)}
      </p>
    );
  }

  flushList();

  return <div className="space-y-2">{blocks}</div>;
}
