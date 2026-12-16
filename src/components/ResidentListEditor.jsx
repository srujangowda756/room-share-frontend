import { GENDER_OPTIONS } from '../utils/constants';

export function ResidentListEditor({ residents, onAdd, onChange, onRemove }) {
  return (
    <div className="stack-md">
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: 12,
          flexWrap: 'wrap',
        }}
      >
        <div>
          <h2>Current residents (optional)</h2>
          <p className="field-hint">
            Add hometown and gender of flatmates to update hometown counts.
          </p>
        </div>
        <button
          type="button"
          className="btn btn-secondary btn-sm"
          onClick={onAdd}
        >
          Add resident
        </button>
      </div>

      {residents.map((resident) => (
        <div key={resident._key} className="resident-row">
          <div className="field">
            <label htmlFor={`${resident._key}-city`}>Hometown city</label>
            <input
              id={`${resident._key}-city`}
              type="text"
              maxLength={100}
              className="input"
              value={resident.city}
              onChange={(event) => onChange(resident._key, 'city', event.target.value)}
            />
          </div>

          <div className="field">
            <label htmlFor={`${resident._key}-gender`}>Gender</label>
            <select
              id={`${resident._key}-gender`}
              className="select"
              value={resident.gender}
              onChange={(event) => onChange(resident._key, 'gender', event.target.value)}
            >
              <option value="">Not specified</option>
              {GENDER_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          <button
            type="button"
            className="btn btn-danger btn-sm"
            onClick={() => onRemove(resident._key)}
          >
            Remove
          </button>
        </div>
      ))}
    </div>
  );
}
