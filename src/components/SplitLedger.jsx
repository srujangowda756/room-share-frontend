import { CLEANING_TYPE_OPTIONS, COOKING_TYPE_OPTIONS } from '../utils/constants';
import { formatCurrency, getOptionLabel } from '../utils/formatters';

export function SplitLedger({
  title = 'Monthly household ledger',
  subtitle,
  maxFlatmates,
  currentPeople,
  vacancies,
  rentTotal,
  rentShare,
  rentIsOverride = false,
  groceryTotal,
  groceryShare,
  groceryIsOverride = false,
  cleaningType,
  cleaningTotal,
  cleaningShare,
  cleaningIsOverride = false,
  cookingType,
  cookingTotal,
  cookingShare,
  cookingIsOverride = false,
  residentCityCounts = {},
  footerNote,
}) {
  const safeMax = Math.max(2, Number(maxFlatmates) || 2);
  const safeOccupied = Math.min(safeMax, Math.max(0, Number(currentPeople) || 0));
  const safeVacancies =
    vacancies !== undefined && vacancies !== null
      ? Math.max(0, Number(vacancies))
      : Math.max(0, safeMax - safeOccupied);

  const items = [
    {
      key: 'rent',
      label: 'Rent',
      meta: null,
      total: rentTotal,
      share: rentShare,
      isOverride: rentIsOverride,
    },
    {
      key: 'grocery',
      label: 'Groceries',
      meta: null,
      total: groceryTotal,
      share: groceryShare,
      isOverride: groceryIsOverride,
    },
    {
      key: 'cleaning',
      label: 'Cleaning',
      meta: cleaningType ? getOptionLabel(CLEANING_TYPE_OPTIONS, cleaningType) : null,
      total: cleaningTotal,
      share: cleaningShare,
      isOverride: cleaningIsOverride,
    },
    {
      key: 'cooking',
      label: 'Cooking',
      meta: cookingType ? getOptionLabel(COOKING_TYPE_OPTIONS, cookingType) : null,
      total: cookingTotal,
      share: cookingShare,
      isOverride: cookingIsOverride,
    },
  ];

  const perPersonTotal = items.reduce(
    (sum, item) => sum + (typeof item.share === 'number' ? item.share : 0),
    0,
  );
  const hasAnyShare = items.some((item) => typeof item.share === 'number');
  const cityEntries = Object.entries(residentCityCounts || {});

  return (
    <section className="ledger-card" aria-label={title}>
      <div className="ledger-header">
        <div>
          <h2>{title}</h2>
          {subtitle ? <p className="field-hint" style={{ marginTop: 4 }}>{subtitle}</p> : null}
        </div>
        <div style={{ textAlign: 'right' }}>
          <div className="ledger-total-label">Estimated per flatmate</div>
          <div className="ledger-total-value tabular">
            {hasAnyShare ? formatCurrency(perPersonTotal) : '—'}
          </div>
        </div>
      </div>

      <div className="occupancy-meter">
        <div className="occupancy-top">
          <strong>
            Occupancy: <span className="tabular">{safeOccupied}</span> of{' '}
            <span className="tabular">{safeMax}</span> flatmates
          </strong>
          <span className={`pill ${safeVacancies > 0 ? 'pill-amber' : 'pill-accent'}`}>
            {safeVacancies > 0
              ? `${safeVacancies} ${safeVacancies === 1 ? 'vacancy' : 'vacancies'} open`
              : 'Household full'}
          </span>
        </div>

        <div className="bed-slots" aria-label="Occupancy slots">
          {Array.from({ length: safeMax }, (_, index) => {
            const occupied = index < safeOccupied;
            return (
              <span
                key={`slot-${index + 1}`}
                className={`bed-slot ${occupied ? 'bed-slot-filled' : 'bed-slot-open'}`}
              >
                {occupied ? `Flatmate ${index + 1}` : 'Open spot'}
              </span>
            );
          })}
        </div>

        {cityEntries.length > 0 ? (
          <div
            style={{
              marginTop: 12,
              display: 'flex',
              gap: 8,
              flexWrap: 'wrap',
              alignItems: 'center',
            }}
          >
            <span className="field-hint">Hometowns in flat:</span>
            {cityEntries.map(([city, count]) => (
              <span key={city} className="pill">
                {city}: {count}
              </span>
            ))}
          </div>
        ) : null}
      </div>

      <div className="ledger-rows">
        {items.map((item) => (
          <div key={item.key} className="ledger-row">
            <div>
              <div className="ledger-row-title">{item.label}</div>
              <div className="ledger-row-meta">
                {item.meta ? `${item.meta} | ` : ''}
                Total: <span className="tabular">{formatCurrency(item.total)}</span>
              </div>
            </div>
            <div>
              {item.share !== null && item.share !== undefined ? (
                <span className={`pill ${item.isOverride ? 'pill-amber' : ''}`}>
                  {item.isOverride ? 'Custom share' : 'Equal split'}
                </span>
              ) : null}
            </div>
            <div className="ledger-row-share tabular">
              {formatCurrency(item.share)}
            </div>
          </div>
        ))}
      </div>

      {footerNote ? (
        <p className="field-hint" style={{ marginTop: 14 }}>
          {footerNote}
        </p>
      ) : null}
    </section>
  );
}
