import { useRef, type CSSProperties, type KeyboardEvent } from 'react';
import { useSiteContent } from '../context/SiteContentContext';

interface EditableTextProps {
  path: string;
  value: string;
  as?: 'span' | 'p' | 'div' | 'h2' | 'h3';
  multiline?: boolean;
  className?: string;
  style?: CSSProperties;
}

/**
 * Ermöglicht im Studio-Modus (/admin/dashboard) direktes Inline-Bearbeiten
 * von Texten in der rechten Live-Vorschau (wie bei Wix).
 * Für normale Besucher wird nur reiner Text ohne Overhead gerendert.
 */
export function EditableText({
  path,
  value,
  as = 'span',
  multiline = false,
  className = '',
  style,
}: EditableTextProps) {
  const { studioEditMode, patchByPath } = useSiteContent();
  const elRef = useRef<HTMLElement>(null);
  const Tag = as;
  const mergedStyle: CSSProperties | undefined = multiline
    ? { whiteSpace: 'pre-line', ...style }
    : style;

  if (!studioEditMode) {
    return (
      <Tag className={className || undefined} style={mergedStyle}>
        {value}
      </Tag>
    );
  }

  const commit = () => {
    const next = (elRef.current?.innerText ?? '').replace(/\r\n/g, '\n').trim();
    if (next !== value) {
      patchByPath(path, next);
    }
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLElement>) => {
    if (!multiline && e.key === 'Enter') {
      e.preventDefault();
      elRef.current?.blur();
    } else if (e.key === 'Escape') {
      e.preventDefault();
      if (elRef.current) elRef.current.innerText = value;
      elRef.current?.blur();
    }
  };

  return (
    <Tag
      ref={elRef as never}
      contentEditable
      suppressContentEditableWarning
      spellCheck={false}
      title="Klicken zum direkten Bearbeiten"
      className={`inline-editable ${className}`.trim()}
      style={mergedStyle}
      onClick={(e) => {
        e.stopPropagation();
        // Verhindert Link-Navigation beim Bearbeiten von Button-Texten
        const anchor = (e.currentTarget as HTMLElement).closest('a');
        if (anchor) e.preventDefault();
      }}
      onBlur={commit}
      onKeyDown={handleKeyDown}
    >
      {value}
    </Tag>
  );
}
