import { useEffect, useState } from 'react';
import { ApiError, api } from '../api/client';
import { SplitLedger } from '../components/SplitLedger';
import { StatusBanner } from '../components/StatusBanner';
import { useAuth } from '../hooks/useAuth';
import {
  CLEANING_TYPE_OPTIONS,
  COOKING_TYPE_OPTIONS,
  DIET_ALLOWED_OPTIONS,
  GENDER_OPTIONS,
  GENDER_PREFERENCE_OPTIONS,
  SPACE_STATUS_OPTIONS,
} from '../utils/constants';
import {
  computeSharePreview,
  formatDate,
  parseOptionalInt,
} from '../utils/formatters';

let nextResidentKey = 1;
function createResidentRow(city = '', gender = '') {
  nextResidentKey += 1;
  return { _key: `resident-${nextResidentKey}`, city, gender };
}

function emptySpaceForm() {
  return {
    city: '',
    area: '',
    move_in_date: '',
    max_flatmates: '3',
    current_people: '1',
    smoking_allowed: false,
    drinking_allowed: false,
    diet_allowed: 'all_diets',
    preferred_gender: 'no_preference',
    rent_total: '',
    rent_share_override: '',
    grocery_total: '',
    grocery_share_override: '',
    cleaning_type: '',
    cleaning_total: '',
    cleaning_share_override: '',
    cooking_type: '',
    cooking_total: '',
    cooking_share_override: '',
    residents: [],
  };
}

function spaceToForm(space) {
  return {
    city: space.city || '',
    area: space.area || '',
    move_in_date: space.move_in_date || '',
    max_flatmates: String(space.max_flatmates ?? 2),
    current_people: String(space.current_people ?? 1),
    smoking_allowed: Boolean(space.smoking_allowed),
    drinking_allowed: Boolean(space.drinking_allowed),
    diet_allowed: space.diet_allowed || 'all_diets',
    preferred_gender: space.preferred_gender || 'no_preference',
    rent_total: space.rent_total ?? '',
    rent_share_override: '',
    grocery_total: space.grocery_total ?? '',
    grocery_share_override: '',
    cleaning_type: space.cleaning_type || '',
    cleaning_total: space.cleaning_total ?? '',
    cleaning_share_override: '',
    cooking_type: space.cooking_type || '',
    cooking_total: space.cooking_total ?? '',
    cooking_share_override: '',
    residents: [],
  };
}

function buildSpacePayload(form) {
  return {
    city: form.city.trim(),
    area: form.area.trim(),
    move_in_date: form.move_in_date,
    max_flatmates: Math.min(20, Math.max(2, Number(form.max_flatmates) || 2)),
    current_people: Math.min(20, Math.max(1, Number(form.current_people) || 1)),
    smoking_allowed: Boolean(form.smoking_allowed),
    drinking_allowed: Boolean(form.drinking_allowed),
    diet_allowed: form.diet_allowed,
    preferred_gender: form.preferred_gender,
    rent_total: parseOptionalInt(form.rent_total),
    rent_share_override: parseOptionalInt(form.rent_share_override),
    grocery_total: parseOptionalInt(form.grocery_total),
    grocery_share_override: parseOptionalInt(form.grocery_share_override),
    cleaning_type: form.cleaning_type || null,
    cleaning_total: parseOptionalInt(form.cleaning_total),
    cleaning_share_override: parseOptionalInt(form.cleaning_share_override),
    cooking_type: form.cooking_type || null,
    cooking_total: parseOptionalInt(form.cooking_total),
    cooking_share_override: parseOptionalInt(form.cooking_share_override),
    residents: form.residents
      .filter((row) => row.city.trim() || row.gender)
      .map((row) => ({
        city: row.city.trim() || null,
        gender: row.gender || null,
      })),
  };
}

export function MySpacePage() {
  const { user, setUser } = useAuth();
  const [space, setSpace] = useState(null);
  const [form, setForm] = useState(emptySpaceForm);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [saving, setSaving] = useState(false);
  const [statusSaving, setStatusSaving] = useState(false);
  const [modeSwitching, setModeSwitching] = useState(false);
  const [formError, setFormError] = useState('');
  const [formSuccess, setFormSuccess] = useState('');

  useEffect(() => {
    let cancelled = false;

    api
      .getMySpace()
      .then((data) => {
        if (cancelled) return;
        setSpace(data);
        setForm(spaceToForm(data));
        setLoadError('');
      })
      .catch((err) => {
        if (cancelled) return;
        if (err instanceof ApiError && err.status === 404) {
          setSpace(null);
          setLoadError('');
        } else {
          setLoadError(err.message || 'Unable to load your space.');
        }
      })
      .finally(() => {
        if (!cancelled) {
          setLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, []);

  async function handleSwitchToHosting() {
    setModeSwitching(true);
    setFormError('');
    try {
      const updated = await api.updateMode('hosting');
      setUser(updated);
      setFormSuccess('Switched account mode to Hosting.');
    } catch (err) {
      setFormError(err.message || 'Could not switch mode.');
    } finally {
      setModeSwitching(false);
    }
  }

  async function handleSubmitSpace(event) {
    event.preventDefault();
    setSaving(true);
    setFormError('');
    setFormSuccess('');

    const payload = buildSpacePayload(form);

    try {
      const saved = space
        ? await api.updateMySpace(payload)
        : await api.createSpace(payload);
      setSpace(saved);
      setForm(spaceToForm(saved));
      setFormSuccess(space ? 'Space details updated.' : 'Space published.');
    } catch (err) {
      setFormError(err.message || 'Failed to save space details.');
    } finally {
      setSaving(false);
    }
  }

  async function handleStatusChange(nextStatus) {
    if (!space || statusSaving || nextStatus === space.status) return;
    setStatusSaving(true);
    setFormError('');
    setFormSuccess('');

    try {
      const updated = await api.updateMySpaceStatus(nextStatus);
      setSpace(updated);
      setFormSuccess(`Space status updated to ${nextStatus}.`);
    } catch (err) {
      setFormError(err.message || 'Could not update space status.');
    } finally {
      setStatusSaving(false);
    }
  }

  const headcount = Math.max(2, Number(form.max_flatmates) || 2);
  const currentPeople = Math.min(headcount, Math.max(1, Number(form.current_people) || 1));

  const rentPreview = computeSharePreview(form.rent_total, form.rent_share_override, headcount);
  const groceryPreview = computeSharePreview(
    form.grocery_total,
    form.grocery_share_override,
    headcount,
  );
  const cleaningPreview = computeSharePreview(
    form.cleaning_total,
    form.cleaning_share_override,
    headcount,
  );
  const cookingPreview = computeSharePreview(
    form.cooking_total,
    form.cooking_share_override,
    headcount,
  );

  const ledgerRentShare =
    form.rent_share_override !== '' || Number(form.rent_total) !== (space?.rent_total ?? NaN)
      ? rentPreview.share
      : (space?.rent_share ?? rentPreview.share);
  const ledgerGroceryShare =
    form.grocery_share_override !== '' ||
    Number(form.grocery_total) !== (space?.grocery_total ?? NaN)
      ? groceryPreview.share
      : (space?.grocery_share ?? groceryPreview.share);
  const ledgerCleaningShare =
    form.cleaning_share_override !== '' ||
    Number(form.cleaning_total) !== (space?.cleaning_total ?? NaN)
      ? cleaningPreview.share
      : (space?.cleaning_share ?? cleaningPreview.share);
  const ledgerCookingShare =
    form.cooking_share_override !== '' ||
    Number(form.cooking_total) !== (space?.cooking_total ?? NaN)
      ? cookingPreview.share
      : (space?.cooking_share ?? cookingPreview.share);

  if (loading) {
    return (
      <div className="container">
        <div className="card">
          <p>Loading your space details...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="container stack-lg">
      <div className="page-header">
        <div>
          <h1 className="page-title">
            {space ? `${space.area}, ${space.city}` : 'My space'}
          </h1>
          <p className="page-subtitle">
            {space
              ? `Move-in from ${formatDate(space.move_in_date)} · Created ${formatDate(space.created_at)}`
              : 'Set up your shared flat profile, flatmate capacity, and monthly expense split.'}
          </p>
        </div>

        {space ? (
          <div className="segmented" role="group" aria-label="Space listing status">
            {SPACE_STATUS_OPTIONS.map((opt) => (
              <button
                key={opt.value}
                type="button"
                className="segmented-btn"
                disabled={statusSaving}
                aria-pressed={space.status === opt.value}
                onClick={() => handleStatusChange(opt.value)}
              >
                {opt.label}
              </button>
            ))}
          </div>
        ) : null}
      </div>

      {user.mode !== 'hosting' ? (
        <div className="banner banner-info" role="status">
          <span>
            Your account is currently in <strong>Looking</strong> mode. Switch to Hosting
            mode when you are ready to advertise a room.
          </span>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            disabled={modeSwitching}
            onClick={handleSwitchToHosting}
          >
            {modeSwitching ? 'Switching...' : 'Switch to Hosting'}
          </button>
        </div>
      ) : null}

      <StatusBanner tone="error" message={loadError} />
      <StatusBanner tone="error" message={formError} onDismiss={() => setFormError('')} />
      <StatusBanner tone="success" message={formSuccess} onDismiss={() => setFormSuccess('')} />

      <div className="workspace-grid">
        <div className="stack-md">
          <SplitLedger
            title="Household split ledger"
            subtitle={
              space
                ? 'Live preview of your saved flat ledger and any unsaved edits.'
                : 'Live preview as you fill in your flat costs.'
            }
            maxFlatmates={headcount}
            currentPeople={currentPeople}
            vacancies={Math.max(0, headcount - currentPeople)}
            rentTotal={parseOptionalInt(form.rent_total)}
            rentShare={ledgerRentShare}
            rentIsOverride={rentPreview.isOverride}
            groceryTotal={parseOptionalInt(form.grocery_total)}
            groceryShare={ledgerGroceryShare}
            groceryIsOverride={groceryPreview.isOverride}
            cleaningType={form.cleaning_type || null}
            cleaningTotal={parseOptionalInt(form.cleaning_total)}
            cleaningShare={ledgerCleaningShare}
            cleaningIsOverride={cleaningPreview.isOverride}
            cookingType={form.cooking_type || null}
            cookingTotal={parseOptionalInt(form.cooking_total)}
            cookingShare={ledgerCookingShare}
            cookingIsOverride={cookingPreview.isOverride}
            residentCityCounts={space?.resident_city_counts || {}}
            footerNote={
              space
                ? 'Leave override fields empty to let the backend split totals equally.'
                : 'Save your space to persist these shares on the server.'
            }
          />
        </div>

        <form onSubmit={handleSubmitSpace} className="card stack-lg">
          <div className="stack-md">
            <h2>Location &amp; occupancy</h2>
            <div className="form-grid">
              <div className="field">
                <label htmlFor="space-city">City</label>
                <input
                  id="space-city"
                  type="text"
                  required
                  maxLength={100}
                  className="input"
                  value={form.city}
                  onChange={(event) =>
                    setForm((prev) => ({ ...prev, city: event.target.value }))
                  }
                />
              </div>

              <div className="field">
                <label htmlFor="space-area">Locality / area</label>
                <input
                  id="space-area"
                  type="text"
                  required
                  maxLength={100}
                  className="input"
                  value={form.area}
                  onChange={(event) =>
                    setForm((prev) => ({ ...prev, area: event.target.value }))
                  }
                />
              </div>

              <div className="field">
                <label htmlFor="space-move-in">Move-in date</label>
                <input
                  id="space-move-in"
                  type="date"
                  required
                  className="input"
                  value={form.move_in_date}
                  onChange={(event) =>
                    setForm((prev) => ({ ...prev, move_in_date: event.target.value }))
                  }
                />
              </div>

              <div className="field">
                <label htmlFor="space-max-flatmates">Max flatmates (2–20)</label>
                <input
                  id="space-max-flatmates"
                  type="number"
                  required
                  min={2}
                  max={20}
                  className="input tabular"
                  value={form.max_flatmates}
                  onChange={(event) =>
                    setForm((prev) => ({ ...prev, max_flatmates: event.target.value }))
                  }
                />
              </div>

              <div className="field">
                <label htmlFor="space-current-people">Current residents (1–20)</label>
                <input
                  id="space-current-people"
                  type="number"
                  required
                  min={1}
                  max={20}
                  className="input tabular"
                  value={form.current_people}
                  onChange={(event) =>
                    setForm((prev) => ({ ...prev, current_people: event.target.value }))
                  }
                />
              </div>
            </div>
          </div>

          <div className="stack-md">
            <h2>House preferences</h2>
            <div className="form-grid">
              <div className="field">
                <label htmlFor="space-diet">Diet allowed</label>
                <select
                  id="space-diet"
                  required
                  className="select"
                  value={form.diet_allowed}
                  onChange={(event) =>
                    setForm((prev) => ({ ...prev, diet_allowed: event.target.value }))
                  }
                >
                  {DIET_ALLOWED_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="field">
                <label htmlFor="space-gender-pref">Preferred flatmate gender</label>
                <select
                  id="space-gender-pref"
                  className="select"
                  value={form.preferred_gender}
                  onChange={(event) =>
                    setForm((prev) => ({ ...prev, preferred_gender: event.target.value }))
                  }
                >
                  {GENDER_PREFERENCE_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>

              <label className="checkbox-row" htmlFor="space-smoking">
                <input
                  id="space-smoking"
                  type="checkbox"
                  checked={form.smoking_allowed}
                  onChange={(event) =>
                    setForm((prev) => ({
                      ...prev,
                      smoking_allowed: event.target.checked,
                    }))
                  }
                />
                <span>Smoking allowed</span>
              </label>

              <label className="checkbox-row" htmlFor="space-drinking">
                <input
                  id="space-drinking"
                  type="checkbox"
                  checked={form.drinking_allowed}
                  onChange={(event) =>
                    setForm((prev) => ({
                      ...prev,
                      drinking_allowed: event.target.checked,
                    }))
                  }
                />
                <span>Drinking allowed</span>
              </label>
            </div>
          </div>

          <div className="stack-md">
            <h2>Monthly expenses &amp; overrides</h2>
            <div className="form-grid">
              <div className="field">
                <label htmlFor="space-rent-total">Total rent (INR)</label>
                <input
                  id="space-rent-total"
                  type="number"
                  min={0}
                  max={10000000}
                  className="input tabular"
                  value={form.rent_total}
                  onChange={(event) =>
                    setForm((prev) => ({ ...prev, rent_total: event.target.value }))
                  }
                />
              </div>

              <div className="field">
                <label htmlFor="space-rent-override">Rent share override (optional)</label>
                <input
                  id="space-rent-override"
                  type="number"
                  min={0}
                  max={10000000}
                  className="input tabular"
                  placeholder="Auto equal split"
                  value={form.rent_share_override}
                  onChange={(event) =>
                    setForm((prev) => ({
                      ...prev,
                      rent_share_override: event.target.value,
                    }))
                  }
                />
              </div>

              <div className="field">
                <label htmlFor="space-grocery-total">Total groceries (INR)</label>
                <input
                  id="space-grocery-total"
                  type="number"
                  min={0}
                  max={10000000}
                  className="input tabular"
                  value={form.grocery_total}
                  onChange={(event) =>
                    setForm((prev) => ({ ...prev, grocery_total: event.target.value }))
                  }
                />
              </div>

              <div className="field">
                <label htmlFor="space-grocery-override">
                  Grocery share override (optional)
                </label>
                <input
                  id="space-grocery-override"
                  type="number"
                  min={0}
                  max={10000000}
                  className="input tabular"
                  placeholder="Auto equal split"
                  value={form.grocery_share_override}
                  onChange={(event) =>
                    setForm((prev) => ({
                      ...prev,
                      grocery_share_override: event.target.value,
                    }))
                  }
                />
              </div>

              <div className="field">
                <label htmlFor="space-cleaning-type">Cleaning arrangement</label>
                <select
                  id="space-cleaning-type"
                  className="select"
                  value={form.cleaning_type}
                  onChange={(event) =>
                    setForm((prev) => ({ ...prev, cleaning_type: event.target.value }))
                  }
                >
                  <option value="">Not specified</option>
                  {CLEANING_TYPE_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="field">
                <label htmlFor="space-cleaning-total">Cleaning total (INR)</label>
                <input
                  id="space-cleaning-total"
                  type="number"
                  min={0}
                  max={10000000}
                  className="input tabular"
                  value={form.cleaning_total}
                  onChange={(event) =>
                    setForm((prev) => ({ ...prev, cleaning_total: event.target.value }))
                  }
                />
              </div>

              <div className="field field-full">
                <label htmlFor="space-cleaning-override">
                  Cleaning share override (optional)
                </label>
                <input
                  id="space-cleaning-override"
                  type="number"
                  min={0}
                  max={10000000}
                  className="input tabular"
                  placeholder="Auto equal split"
                  value={form.cleaning_share_override}
                  onChange={(event) =>
                    setForm((prev) => ({
                      ...prev,
                      cleaning_share_override: event.target.value,
                    }))
                  }
                />
              </div>

              <div className="field">
                <label htmlFor="space-cooking-type">Cooking arrangement</label>
                <select
                  id="space-cooking-type"
                  className="select"
                  value={form.cooking_type}
                  onChange={(event) =>
                    setForm((prev) => ({ ...prev, cooking_type: event.target.value }))
                  }
                >
                  <option value="">Not specified</option>
                  {COOKING_TYPE_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="field">
                <label htmlFor="space-cooking-total">Cooking total (INR)</label>
                <input
                  id="space-cooking-total"
                  type="number"
                  min={0}
                  max={10000000}
                  className="input tabular"
                  value={form.cooking_total}
                  onChange={(event) =>
                    setForm((prev) => ({ ...prev, cooking_total: event.target.value }))
                  }
                />
              </div>

              <div className="field field-full">
                <label htmlFor="space-cooking-override">
                  Cooking share override (optional)
                </label>
                <input
                  id="space-cooking-override"
                  type="number"
                  min={0}
                  max={10000000}
                  className="input tabular"
                  placeholder="Auto equal split"
                  value={form.cooking_share_override}
                  onChange={(event) =>
                    setForm((prev) => ({
                      ...prev,
                      cooking_share_override: event.target.value,
                    }))
                  }
                />
              </div>
            </div>
          </div>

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
                onClick={() =>
                  setForm((prev) => ({
                    ...prev,
                    residents: [...prev.residents, createResidentRow()],
                  }))
                }
              >
                Add resident
              </button>
            </div>

            {form.residents.map((resident) => (
              <div key={resident._key} className="resident-row">
                <div className="field">
                  <label htmlFor={`${resident._key}-city`}>Hometown city</label>
                  <input
                    id={`${resident._key}-city`}
                    type="text"
                    maxLength={100}
                    className="input"
                    value={resident.city}
                    onChange={(event) =>
                      setForm((prev) => ({
                        ...prev,
                        residents: prev.residents.map((row) =>
                          row._key === resident._key
                            ? { ...row, city: event.target.value }
                            : row,
                        ),
                      }))
                    }
                  />
                </div>

                <div className="field">
                  <label htmlFor={`${resident._key}-gender`}>Gender</label>
                  <select
                    id={`${resident._key}-gender`}
                    className="select"
                    value={resident.gender}
                    onChange={(event) =>
                      setForm((prev) => ({
                        ...prev,
                        residents: prev.residents.map((row) =>
                          row._key === resident._key
                            ? { ...row, gender: event.target.value }
                            : row,
                        ),
                      }))
                    }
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
                  onClick={() =>
                    setForm((prev) => ({
                      ...prev,
                      residents: prev.residents.filter((row) => row._key !== resident._key),
                    }))
                  }
                >
                  Remove
                </button>
              </div>
            ))}
          </div>

          <div className="form-actions">
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving
                ? space
                  ? 'Saving space...'
                  : 'Publishing space...'
                : space
                  ? 'Save space changes'
                  : 'Publish space'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
