import { useState } from 'react';
import { SplitLedger } from '../components/SplitLedger';
import { computeSharePreview } from '../utils/formatters';

export function LandingPage({ onNavigate }) {
  const [flatmates, setFlatmates] = useState(3);
  const [rentTotal, setRentTotal] = useState(36000);
  const [groceryTotal, setGroceryTotal] = useState(9000);
  const [cleaningTotal, setCleaningTotal] = useState(2400);
  const [cookingTotal, setCookingTotal] = useState(6000);

  const rent = computeSharePreview(rentTotal, null, flatmates);
  const grocery = computeSharePreview(groceryTotal, null, flatmates);
  const cleaning = computeSharePreview(cleaningTotal, null, flatmates);
  const cooking = computeSharePreview(cookingTotal, null, flatmates);

  return (
    <div className="container stack-lg">
      <section className="hero-grid" aria-labelledby="hero-heading">
        <div>
          <h1 id="hero-heading" className="hero-title">
            Shared spaces with clear numbers from day one.
          </h1>
          <p className="hero-copy">
            Roomie adda connects people looking for a room with hosts managing shared flats.
            Keep preferences, vacancies, and monthly rent, grocery, cleaning, and cooking
            splits transparent before anyone moves in.
          </p>
          <div className="hero-cta-row">
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => onNavigate('auth', 'register')}
            >
              Create an account
            </button>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => onNavigate('auth', 'login')}
            >
              Sign in
            </button>
          </div>

          <div className="mode-overview-grid">
            <article className="mode-card">
              <h2>Looking for a room</h2>
              <p>
                Build a verified profile with your diet, occupation, and hometown so hosts
                understand how you fit the household.
              </p>
              <ul className="mode-list">
                <li>Upload your profile photo</li>
                <li>Share diet and occupation details</li>
                <li>Switch to hosting whenever you have a spare room</li>
              </ul>
            </article>

            <article className="mode-card">
              <h2>Hosting a space</h2>
              <p>
                Track open spots alongside current flatmates and publish exact monthly shares
                or custom per-person overrides.
              </p>
              <ul className="mode-list">
                <li>Toggle listing status between active, paused, and filled</li>
                <li>Set smoking, drinking, diet, and gender preferences</li>
                <li>Break down rent, groceries, maid, and cook costs</li>
              </ul>
            </article>
          </div>
        </div>

        <div className="stack-md">
          <div className="card-subtle stack-md">
            <div className="form-grid">
              <div className="field">
                <label htmlFor="preview-flatmates">Total flatmates</label>
                <input
                  id="preview-flatmates"
                  type="number"
                  min={2}
                  max={10}
                  className="input tabular"
                  value={flatmates}
                  onChange={(event) => {
                    const next = Math.min(10, Math.max(2, Number(event.target.value) || 2));
                    setFlatmates(next);
                  }}
                />
              </div>
              <div className="field">
                <label htmlFor="preview-rent">Monthly rent (INR)</label>
                <input
                  id="preview-rent"
                  type="number"
                  min={0}
                  step={500}
                  className="input tabular"
                  value={rentTotal}
                  onChange={(event) => setRentTotal(Math.max(0, Number(event.target.value) || 0))}
                />
              </div>
              <div className="field">
                <label htmlFor="preview-grocery">Groceries (INR)</label>
                <input
                  id="preview-grocery"
                  type="number"
                  min={0}
                  step={500}
                  className="input tabular"
                  value={groceryTotal}
                  onChange={(event) =>
                    setGroceryTotal(Math.max(0, Number(event.target.value) || 0))
                  }
                />
              </div>
              <div className="field">
                <label htmlFor="preview-cooking">Cook &amp; cleaning (INR)</label>
                <input
                  id="preview-cooking"
                  type="number"
                  min={0}
                  step={200}
                  className="input tabular"
                  value={cookingTotal + cleaningTotal}
                  onChange={(event) => {
                    const total = Math.max(0, Number(event.target.value) || 0);
                    setCleaningTotal(Math.round(total * 0.3));
                    setCookingTotal(Math.round(total * 0.7));
                  }}
                />
              </div>
            </div>
          </div>

          <SplitLedger
            title="Interactive split preview"
            subtitle="Adjust the numbers above to preview a shared household breakdown."
            maxFlatmates={flatmates}
            currentPeople={Math.max(1, flatmates - 1)}
            vacancies={1}
            rentTotal={rentTotal}
            rentShare={rent.share}
            groceryTotal={groceryTotal}
            groceryShare={grocery.share}
            cleaningType="maid"
            cleaningTotal={cleaningTotal}
            cleaningShare={cleaning.share}
            cookingType="cook"
            cookingTotal={cookingTotal}
            cookingShare={cooking.share}
            footerNote="Interactive estimator only. Sign in and open My space to save your real household ledger."
          />
        </div>
      </section>
    </div>
  );
}
