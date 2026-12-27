import { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { TAG_SHOWCASE_ITEMS } from '../data/mockData';

interface TagShowcaseProps {
  onOpenDashboard?: () => void;
  onOpenScanner?: () => void;
}

export default function TagShowcase({ onOpenDashboard, onOpenScanner }: TagShowcaseProps) {
  const [selectedId, setSelectedId] = useState<'bag' | 'blanket' | 'sheet' | 'towel'>('bag');
  const active =
    TAG_SHOWCASE_ITEMS.find((item) => item.id === selectedId) ?? TAG_SHOWCASE_ITEMS[0];

  return (
    <article className="glass-card showcase-card">
      <div className="showcase-card__head">
        <span className="card-eyebrow mono">{active.eyebrow}</span>
        <span
          className={`badge ${
            active.badgeTone === 'ok'
              ? 'badge-ok'
              : active.badgeTone === 'warn'
                ? 'badge-warn'
                : 'badge-blue'
          }`}
        >
          {active.badge}
        </span>
      </div>

      <div className="showcase-card__media">
        <img
          key={active.id}
          src={active.image}
          alt={active.alt}
          className="showcase-card__img-swap"
        />
      </div>

      <div className="showcase-card__copy">
        <h2 className="showcase-card__title">{active.title}</h2>
        <p className="showcase-card__meta">
          <span className="mono">{active.spec}</span> • {active.benefit}
        </p>
      </div>

      {/* Interactive selector buttons — clicking switches the image & specs above */}
      <div className="tag-row" role="tablist" aria-label="Select linen tag type">
        {TAG_SHOWCASE_ITEMS.map((item) => {
          const isActive = item.id === active.id;
          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              id={`tag-btn-${item.id}`}
              className={`tag-pill tag-pill--btn ${isActive ? 'is-active' : ''} ${
                item.id === 'towel' ? 'is-coral' : ''
              }`}
              onClick={() => setSelectedId(item.id)}
            >
              {item.label}
            </button>
          );
        })}
      </div>

      {(onOpenDashboard || onOpenScanner) && (
        <div className="showcase-card__actions">
          {onOpenDashboard && (
            <button type="button" className="btn btn-primary" onClick={onOpenDashboard}>
              Dashboard
              <ArrowRight size={16} />
            </button>
          )}
          {onOpenScanner && (
            <button type="button" className="btn btn-secondary" onClick={onOpenScanner}>
              QR Label
            </button>
          )}
        </div>
      )}
    </article>
  );
}
