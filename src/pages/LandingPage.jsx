export function LandingPage({ onNavigate }) {
  return (
    <div className="landing-stage">
      <div className="landing-figures" aria-hidden="true">
        {/* Top-left floating key & warm sunset arc */}
        <svg
          className="bg-figure bg-figure-key"
          viewBox="0 0 160 130"
          fill="none"
          focusable="false"
        >
          <circle cx="80" cy="64" r="46" className="figure-fill-amber" />
          <path
            d="M24 88C24 52 50 26 84 26C110 26 130 42 136 64"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeDasharray="5 6"
          />
          <g className="figure-key-turn">
            <circle
              cx="58"
              cy="72"
              r="15"
              className="figure-fill-surface"
              stroke="currentColor"
              strokeWidth="2.2"
            />
            <circle cx="58" cy="72" r="5" stroke="currentColor" strokeWidth="1.8" />
            <path
              d="M73 72H116M100 72V83M111 72V80"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
            />
          </g>
        </svg>

        {/* Right-side arched window, waving flatmate & swaying houseplant */}
        <svg
          className="bg-figure bg-figure-home"
          viewBox="0 0 300 300"
          fill="none"
          focusable="false"
        >
          <circle cx="164" cy="148" r="118" className="figure-fill-accent" />
          <path
            d="M72 260V122C72 74.5 110.5 36 158 36C205.5 36 244 74.5 244 122V260H72Z"
            className="figure-fill-surface"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <path
            d="M158 36V260M72 146H244"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeDasharray="4 6"
          />
          <path
            d="M122 42V86M105 102C105 92.6 112.6 85 122 85C131.4 85 139 92.6 139 102H105Z"
            className="figure-fill-amber"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <circle
            cx="196"
            cy="126"
            r="17"
            className="figure-fill-amber"
            stroke="currentColor"
            strokeWidth="2"
          />
          <path
            d="M168 196C168 172 180 156 196 156C212 156 224 172 224 196V260H168V196Z"
            className="figure-fill-accent-strong"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <g className="figure-wave">
            <path
              d="M170 176C156 170 148 156 146 142"
              stroke="currentColor"
              strokeWidth="2.4"
              strokeLinecap="round"
            />
            <circle cx="145" cy="139" r="4.5" fill="currentColor" />
          </g>
          <path
            d="M94 228H124L119 260H99L94 228Z"
            className="figure-fill-amber"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <g className="figure-leaf-sway">
            <path
              d="M109 228V190M109 212C97 210 89 200 89 189C101 189 109 199 109 212ZM109 202C121 200 129 190 129 179C117 179 109 189 109 202Z"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </g>
        </svg>

        {/* Bottom-left cozy coffee table & two steaming mugs */}
        <svg
          className="bg-figure bg-figure-coffee"
          viewBox="0 0 220 180"
          fill="none"
          focusable="false"
        >
          <circle cx="110" cy="96" r="72" className="figure-fill-amber" />
          <path
            d="M46 116H174M68 116L58 158M152 116L162 158"
            stroke="currentColor"
            strokeWidth="2.1"
            strokeLinecap="round"
          />
          <path
            d="M72 88H98V107C98 112 94 116 89 116H81C76 116 72 112 72 107V88Z"
            className="figure-fill-surface"
            stroke="currentColor"
            strokeWidth="2"
          />
          <path
            d="M98 93H103C106 93 108 95.5 108 98.5C108 101.5 106 104 103 104H98"
            stroke="currentColor"
            strokeWidth="1.8"
          />
          <path
            d="M122 88H148V107C148 112 144 116 139 116H131C126 116 122 112 122 107V88Z"
            className="figure-fill-surface"
            stroke="currentColor"
            strokeWidth="2"
          />
          <path
            d="M122 93H117C114 93 112 95.5 112 98.5C112 101.5 114 104 117 104H122"
            stroke="currentColor"
            strokeWidth="1.8"
          />
          <g className="figure-steam">
            <path
              d="M81 78C81 70 87 68 87 59M135 78C135 70 141 68 141 59"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
            />
          </g>
        </svg>
      </div>

      <div className="container landing-stack">
        <section className="hero-minimal" aria-labelledby="hero-heading">
          <span className="pill pill-accent">Roomie-adda · Built for stress-free shared living</span>

          <h1 id="hero-heading" className="hero-title hero-title-centered">
            Find flatmates you click with. Know every rupee up front.
          </h1>

          <p className="hero-copy hero-copy-centered">
            Moving into a shared flat shouldn’t mean awkward surprises or living with
            strangers who don’t match your rhythm. See real room vacancies, house lifestyle
            norms, and the exact monthly split across rent, groceries, maid, and cook before
            you ever commit.
          </p>

          <div className="hero-cta-row hero-cta-centered">
            <button
              type="button"
              className="btn btn-cta-primary"
              onClick={() => onNavigate('auth', 'register')}
            >
              <span>Get started</span>
              <svg
                className="btn-cta-arrow"
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                aria-hidden="true"
              >
                <path
                  d="M5 12H19M13 6L19 12L13 18"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </button>

            <button
              type="button"
              className="btn btn-cta-secondary"
              onClick={() => onNavigate('auth', 'login')}
            >
              Sign in
            </button>
          </div>

          <p className="cta-reassurance">
            Free to join · Takes under a minute · Switch between looking &amp; hosting anytime
          </p>
        </section>

        <section className="minimal-pillars" aria-label="Why Roomie-adda">
          <div className="pillar-item">
            <span className="pillar-kicker">01 · Peace of mind</span>
            <h2>Vibe &amp; house norms first</h2>
            <p className="field-hint">
              Check diet, smoking, drinking, and household culture before scheduling a visit.
            </p>
          </div>

          <div className="pillar-item">
            <span className="pillar-kicker">02 · Zero money drama</span>
            <h2>Every rupee split clearly</h2>
            <p className="field-hint">
              Compare rent, groceries, maid, and cook per flatmate from day one.
            </p>
          </div>

          <div className="pillar-item">
            <span className="pillar-kicker">03 · One flexible account</span>
            <h2>Look or host anytime</h2>
            <p className="field-hint">
              Browse open rooms today, or publish your own vacant spot in minutes.
            </p>
          </div>
        </section>
      </div>
    </div>
  );
}
