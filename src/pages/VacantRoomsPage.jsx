import { useEffect, useState } from 'react';
import { api } from '../api/client';
import { StatusBanner } from '../components/StatusBanner';
import {
  DIET_ALLOWED_OPTIONS,
  GENDER_PREFERENCE_OPTIONS,
} from '../utils/constants';
import {
  computeMonthlyPerPersonTotal,
  formatCurrency,
  formatDate,
  getOptionLabel,
  getVacancyCount,
} from '../utils/formatters';

export function VacantRoomsPage({ onSelectSpace, onNavigate }) {
  const [spaces, setSpaces] = useState([]);
  const [source, setSource] = useState('live');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showDemoNotice, setShowDemoNotice] = useState(true);

  const [query, setQuery] = useState('');
  const [maxBudget, setMaxBudget] = useState('');
  const [dietFilter, setDietFilter] = useState('');
  const [genderFilter, setGenderFilter] = useState('');
  const [onlyVacant, setOnlyVacant] = useState(true);
  const [sortBy, setSortBy] = useState('vacancies');

  useEffect(() => {
    let cancelled = false;

    api
      .listSpaces()
      .then((res) => {
        if (cancelled) return;
        setSpaces(res.items || []);
        setSource(res.source || 'live');
        setError('');
      })
      .catch((err) => {
        if (cancelled) return;
        setError(err.message || 'Unable to load vacant rooms.');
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

  const activeSpaces = spaces.filter(
    (space) => space.status === 'active' && getVacancyCount(space) > 0,
  );
  const totalOpenRooms = activeSpaces.reduce(
    (sum, space) => sum + getVacancyCount(space),
    0,
  );

  const normalizedQuery = query.trim().toLowerCase();
  const budgetCap = maxBudget ? Number(maxBudget) : null;

  const filteredSpaces = spaces
    .filter((space) => {
      const vacancies = getVacancyCount(space);
      if (onlyVacant && (space.status !== 'active' || vacancies <= 0)) {
        return false;
      }
      if (dietFilter && space.diet_allowed !== dietFilter) {
        return false;
      }
      if (genderFilter && space.preferred_gender !== genderFilter) {
        return false;
      }
      if (budgetCap !== null) {
        const monthlyCost = computeMonthlyPerPersonTotal(space);
        if (monthlyCost === null || monthlyCost > budgetCap) {
          return false;
        }
      }
      if (normalizedQuery) {
        const haystack = [
          space.city,
          space.area,
          space.summary,
          space.host_name,
        ]
          .filter(Boolean)
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(normalizedQuery)) {
          return false;
        }
      }
      return true;
    })
    .sort((a, b) => {
      if (sortBy === 'cost_asc') {
        const costA = computeMonthlyPerPersonTotal(a) ?? Number.MAX_SAFE_INTEGER;
        const costB = computeMonthlyPerPersonTotal(b) ?? Number.MAX_SAFE_INTEGER;
        return costA - costB;
      }
      if (sortBy === 'move_in') {
        return (a.move_in_date || '').localeCompare(b.move_in_date || '');
      }
      const vacDiff = getVacancyCount(b) - getVacancyCount(a);
      if (vacDiff !== 0) return vacDiff;
      const costA = computeMonthlyPerPersonTotal(a) ?? Number.MAX_SAFE_INTEGER;
      const costB = computeMonthlyPerPersonTotal(b) ?? Number.MAX_SAFE_INTEGER;
      return costA - costB;
    });

  function clearFilters() {
    setQuery('');
    setMaxBudget('');
    setDietFilter('');
    setGenderFilter('');
    setOnlyVacant(true);
    setSortBy('vacancies');
  }

  return (
    <div className="container stack-lg">
      <div className="page-header">
        <div>
          <h1 className="page-title">Vacant rooms</h1>
          <p className="page-subtitle">
            {loading
              ? 'Loading available shared spaces...'
              : `${totalOpenRooms} vacant ${totalOpenRooms === 1 ? 'room' : 'rooms'} open across ${activeSpaces.length} active ${activeSpaces.length === 1 ? 'space' : 'spaces'}. Click any space to inspect its full cost breakdown.`}
          </p>
        </div>

        <button
          type="button"
          className="btn btn-primary"
          onClick={() => onNavigate('space')}
        >
          List or manage My space
        </button>
      </div>

      {source === 'demo' && showDemoNotice && !loading ? (
        <StatusBanner
          tone="info"
          message="Preview listings mode: your login session is connected to the live backend, while room listings use sample spaces and any room you publish in My space until the backend adds GET /spaces."
          onDismiss={() => setShowDemoNotice(false)}
        />
      ) : null}

      <StatusBanner tone="error" message={error} onDismiss={() => setError('')} />

      <section className="card stack-md" aria-label="Filter vacant rooms">
        <div className="filter-grid">
          <div className="field">
            <label htmlFor="filter-search">City or area</label>
            <input
              id="filter-search"
              type="search"
              className="input"
              placeholder="e.g. Indiranagar, Pune, Bandra"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
            />
          </div>

          <div className="field">
            <label htmlFor="filter-budget">Max monthly cost / person</label>
            <select
              id="filter-budget"
              className="select"
              value={maxBudget}
              onChange={(event) => setMaxBudget(event.target.value)}
            >
              <option value="">Any budget</option>
              <option value="15000">Up to ₹15,000</option>
              <option value="20000">Up to ₹20,000</option>
              <option value="25000">Up to ₹25,000</option>
              <option value="35000">Up to ₹35,000</option>
            </select>
          </div>

          <div className="field">
            <label htmlFor="filter-diet">Diet allowed</label>
            <select
              id="filter-diet"
              className="select"
              value={dietFilter}
              onChange={(event) => setDietFilter(event.target.value)}
            >
              <option value="">All diets</option>
              {DIET_ALLOWED_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          <div className="field">
            <label htmlFor="filter-gender">Preferred flatmates</label>
            <select
              id="filter-gender"
              className="select"
              value={genderFilter}
              onChange={(event) => setGenderFilter(event.target.value)}
            >
              <option value="">Any preference</option>
              {GENDER_PREFERENCE_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          <div className="field">
            <label htmlFor="filter-sort">Sort by</label>
            <select
              id="filter-sort"
              className="select"
              value={sortBy}
              onChange={(event) => setSortBy(event.target.value)}
            >
              <option value="vacancies">Most vacant rooms</option>
              <option value="cost_asc">Lowest monthly cost</option>
              <option value="move_in">Earliest move-in</option>
            </select>
          </div>
        </div>

        <div className="filter-footer">
          <label className="checkbox-inline" htmlFor="filter-only-vacant">
            <input
              id="filter-only-vacant"
              type="checkbox"
              checked={onlyVacant}
              onChange={(event) => setOnlyVacant(event.target.checked)}
            />
            <span>Only show spaces with open vacancies</span>
          </label>

          <span className="field-hint">
            Showing <strong className="tabular">{filteredSpaces.length}</strong> of{' '}
            <strong className="tabular">{spaces.length}</strong> spaces
          </span>
        </div>
      </section>

      {loading ? (
        <div className="card">
          <p>Loading vacant rooms...</p>
        </div>
      ) : filteredSpaces.length === 0 ? (
        <div className="card stack-md">
          <h2>No matching rooms found</h2>
          <p className="field-hint">
            Try widening your budget, clearing city search, or unchecking the vacancy filter.
          </p>
          <div>
            <button type="button" className="btn btn-secondary btn-sm" onClick={clearFilters}>
              Reset filters
            </button>
          </div>
        </div>
      ) : (
        <div className="spaces-grid">
          {filteredSpaces.map((space) => {
            const vacancies = getVacancyCount(space);
            const perPerson = computeMonthlyPerPersonTotal(space);
            const maidAndCook =
              (typeof space.cleaning_share === 'number' ? space.cleaning_share : 0) +
              (typeof space.cooking_share === 'number' ? space.cooking_share : 0);

            return (
              <button
                key={space.id}
                type="button"
                className="space-card"
                onClick={() => onSelectSpace(space.id)}
              >
                <span className="space-card-top">
                  <span className="space-card-heading">
                    <span className="space-card-area">{space.area}</span>
                    <span className="space-card-city">{space.city}</span>
                  </span>
                  <span
                    className={`pill ${
                      vacancies > 0 && space.status === 'active'
                        ? 'pill-amber'
                        : 'pill-accent'
                    }`}
                  >
                    {vacancies > 0 && space.status === 'active'
                      ? `${vacancies} ${vacancies === 1 ? 'vacant room' : 'vacant rooms'}`
                      : space.status === 'paused'
                        ? 'Paused'
                        : 'Filled'}
                  </span>
                </span>

                <span className="space-card-cost-box">
                  <span>
                    <span className="space-card-cost-label">Est. monthly cost / flatmate</span>
                    <span className="space-card-cost-value tabular">
                      {perPerson !== null ? formatCurrency(perPerson) : '—'}
                    </span>
                  </span>
                  <span className="space-card-occupancy tabular">
                    {space.current_people} of {space.max_flatmates} occupied
                  </span>
                </span>

                <span className="space-card-breakdown">
                  <span>Rent: {formatCurrency(space.rent_share)}</span>
                  <span>Groceries: {formatCurrency(space.grocery_share)}</span>
                  <span>Maid &amp; cook: {formatCurrency(maidAndCook)}</span>
                </span>

                <span className="space-card-tags">
                  <span className="pill">
                    {getOptionLabel(DIET_ALLOWED_OPTIONS, space.diet_allowed)}
                  </span>
                  <span className="pill">
                    {getOptionLabel(GENDER_PREFERENCE_OPTIONS, space.preferred_gender)}
                  </span>
                  <span className="pill">Move-in {formatDate(space.move_in_date)}</span>
                </span>

                <span className="space-card-footer">
                  <span className="field-hint">
                    Host: {space.host_name || 'Household host'}
                  </span>
                  <span className="space-card-cta">View cost &amp; details →</span>
                </span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
