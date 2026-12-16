import { useEffect, useState } from 'react';
import { api } from '../api/client';
import { SplitLedger } from '../components/SplitLedger';
import { StatusBanner } from '../components/StatusBanner';
import {
  CLEANING_TYPE_OPTIONS,
  COOKING_TYPE_OPTIONS,
  DIET_ALLOWED_OPTIONS,
  GENDER_PREFERENCE_OPTIONS,
} from '../utils/constants';
import {
  computeSharePreview,
  formatDate,
  getOptionLabel,
  getVacancyCount,
} from '../utils/formatters';

export function RoomDetailPage({ spaceId, onBack, onNavigate }) {
  const [space, setSpace] = useState(null);
  const [source, setSource] = useState('live');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [splitMode, setSplitMode] = useState('capacity');

  useEffect(() => {
    let cancelled = false;

    api
      .getSpaceById(spaceId)
      .then((res) => {
        if (cancelled) return;
        setSpace(res.space);
        setSource(res.source || 'live');
        setError('');
      })
      .catch((err) => {
        if (cancelled) return;
        setError(err.message || 'Could not load room details.');
      })
      .finally(() => {
        if (!cancelled) {
          setLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [spaceId]);

  if (loading) {
    return (
      <div className="container">
        <div className="card">
          <p>Loading room details and monthly cost breakdown...</p>
        </div>
      </div>
    );
  }

  if (error || !space) {
    return (
      <div className="container stack-md">
        <div>
          <button type="button" className="btn btn-secondary btn-sm" onClick={onBack}>
            ← Back to vacant rooms
          </button>
        </div>
        <StatusBanner tone="error" message={error || 'Room listing not found.'} />
      </div>
    );
  }

  const vacancies = getVacancyCount(space);
  const capacityHeadcount = Math.max(2, Number(space.max_flatmates) || 2);
  const currentHeadcount = Math.max(1, Number(space.current_people) || 1);
  const activeHeadcount = splitMode === 'current' ? currentHeadcount : capacityHeadcount;

  const rentCalc =
    splitMode === 'current'
      ? computeSharePreview(space.rent_total, space.rent_share_override, activeHeadcount)
      : {
          share: space.rent_share,
          isOverride:
            space.rent_share_override !== null && space.rent_share_override !== undefined,
        };
  const groceryCalc =
    splitMode === 'current'
      ? computeSharePreview(
          space.grocery_total,
          space.grocery_share_override,
          activeHeadcount,
        )
      : {
          share: space.grocery_share,
          isOverride:
            space.grocery_share_override !== null &&
            space.grocery_share_override !== undefined,
        };
  const cleaningCalc =
    splitMode === 'current'
      ? computeSharePreview(
          space.cleaning_total,
          space.cleaning_share_override,
          activeHeadcount,
        )
      : {
          share: space.cleaning_share,
          isOverride:
            space.cleaning_share_override !== null &&
            space.cleaning_share_override !== undefined,
        };
  const cookingCalc =
    splitMode === 'current'
      ? computeSharePreview(
          space.cooking_total,
          space.cooking_share_override,
          activeHeadcount,
        )
      : {
          share: space.cooking_share,
          isOverride:
            space.cooking_share_override !== null &&
            space.cooking_share_override !== undefined,
        };

  return (
    <div className="container stack-lg">
      <div className="detail-top-bar">
        <button type="button" className="btn btn-secondary btn-sm" onClick={onBack}>
          ← Back to vacant rooms
        </button>

        {source === 'demo' ? (
          <span className="pill">Preview listing</span>
        ) : null}
      </div>

      <div className="page-header" style={{ marginBottom: 0 }}>
        <div>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 10 }}>
            <span
              className={`pill ${
                vacancies > 0 && space.status === 'active' ? 'pill-amber' : 'pill-accent'
              }`}
            >
              {vacancies > 0 && space.status === 'active'
                ? `${vacancies} ${vacancies === 1 ? 'vacant room' : 'vacant rooms'} open`
                : space.status === 'paused'
                  ? 'Listing paused'
                  : 'Household filled'}
            </span>
            <span className="pill">Move-in {formatDate(space.move_in_date)}</span>
            <span className="pill">
              {space.current_people} of {space.max_flatmates} flatmates
            </span>
          </div>
          <h1 className="page-title">
            {space.area}, {space.city}
          </h1>
          {space.summary ? <p className="page-subtitle">{space.summary}</p> : null}
        </div>
      </div>

      <div className="detail-grid">
        <div className="stack-md">
          <div className="card-subtle detail-split-bar">
            <div>
              <strong>Compare cost split</strong>
              <p className="field-hint">
                See the per-person cost once full vs. if shared only among current residents.
              </p>
            </div>
            <div className="segmented" role="group" aria-label="Split calculation basis">
              <button
                type="button"
                className="segmented-btn"
                aria-pressed={splitMode === 'capacity'}
                onClick={() => setSplitMode('capacity')}
              >
                Full ({capacityHeadcount} flatmates)
              </button>
              <button
                type="button"
                className="segmented-btn"
                aria-pressed={splitMode === 'current'}
                onClick={() => setSplitMode('current')}
              >
                Current ({currentHeadcount})
              </button>
            </div>
          </div>

          <SplitLedger
            title="Monthly household cost breakdown"
            subtitle={
              splitMode === 'capacity'
                ? `Calculated across ${capacityHeadcount} flatmates (published household shares).`
                : `Simulated equal split across ${currentHeadcount} current ${currentHeadcount === 1 ? 'resident' : 'residents'} (custom overrides stay fixed).`
            }
            maxFlatmates={space.max_flatmates}
            currentPeople={space.current_people}
            vacancies={vacancies}
            rentTotal={space.rent_total}
            rentShare={rentCalc.share}
            rentIsOverride={rentCalc.isOverride}
            groceryTotal={space.grocery_total}
            groceryShare={groceryCalc.share}
            groceryIsOverride={groceryCalc.isOverride}
            cleaningType={space.cleaning_type}
            cleaningTotal={space.cleaning_total}
            cleaningShare={cleaningCalc.share}
            cleaningIsOverride={cleaningCalc.isOverride}
            cookingType={space.cooking_type}
            cookingTotal={space.cooking_total}
            cookingShare={cookingCalc.share}
            cookingIsOverride={cookingCalc.isOverride}
            residentCityCounts={space.resident_city_counts || {}}
            footerNote="All amounts are monthly estimates in INR. Custom share overrides remain unchanged when switching headcount previews."
          />
        </div>

        <aside className="stack-md">
          <section className="card stack-md" aria-labelledby="rules-heading">
            <h2 id="rules-heading">House rules &amp; setup</h2>
            <dl className="detail-facts">
              <div className="detail-fact-row">
                <dt>Diet allowed</dt>
                <dd>{getOptionLabel(DIET_ALLOWED_OPTIONS, space.diet_allowed)}</dd>
              </div>
              <div className="detail-fact-row">
                <dt>Preferred flatmates</dt>
                <dd>{getOptionLabel(GENDER_PREFERENCE_OPTIONS, space.preferred_gender)}</dd>
              </div>
              <div className="detail-fact-row">
                <dt>Smoking</dt>
                <dd>{space.smoking_allowed ? 'Allowed' : 'Not allowed'}</dd>
              </div>
              <div className="detail-fact-row">
                <dt>Drinking</dt>
                <dd>{space.drinking_allowed ? 'Allowed' : 'Not allowed'}</dd>
              </div>
              <div className="detail-fact-row">
                <dt>Cleaning</dt>
                <dd>{getOptionLabel(CLEANING_TYPE_OPTIONS, space.cleaning_type)}</dd>
              </div>
              <div className="detail-fact-row">
                <dt>Cooking</dt>
                <dd>{getOptionLabel(COOKING_TYPE_OPTIONS, space.cooking_type)}</dd>
              </div>
            </dl>
          </section>

          <section className="card stack-md" aria-labelledby="host-heading">
            <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, alignItems: 'center' }}>
              <h2 id="host-heading">Host &amp; next step</h2>
              <span
                className={`pill ${space.host_verified ? 'pill-accent' : 'pill-amber'}`}
              >
                {space.host_verified ? 'Verified host' : 'Verification pending'}
              </span>
            </div>

            <div className="stack-md" style={{ gap: 4 }}>
              <strong>{space.host_name || 'Household host'}</strong>
              {space.host_occupation ? (
                <span className="field-hint">{space.host_occupation}</span>
              ) : null}
              <span className="field-hint">
                Listed {formatDate(space.created_at)}
              </span>
            </div>

            <StatusBanner
              tone="info"
              message="Direct host messaging and visit booking are coming soon. Check the monthly split and house rules above before reaching out."
            />

            <div className="form-actions">
              <button
                type="button"
                className="btn btn-primary"
                disabled
                aria-disabled="true"
                title="Direct visit booking is not yet available"
              >
                {vacancies <= 0 || space.status !== 'active'
                  ? 'No rooms currently open'
                  : 'Visit requests coming soon'}
              </button>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => onNavigate('profile')}
              >
                Check my profile
              </button>
            </div>
          </section>
        </aside>
      </div>
    </div>
  );
}
