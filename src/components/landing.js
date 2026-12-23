import { renderGalaxyGlobeSVG } from './illustrations.js';

export function renderLandingView() {
  return `
    <section class="hero">
      <div class="container hero-grid">
        <div class="hero-copy">
          <div class="eyebrow">Person-First Travel Discovery</div>
          <h1 class="hero-title">
            <span class="text-gradient">Mystery Miles</span>
          </h1>
          <p class="hero-tagline">Your Personality. Your Budget. Your Next Adventure.</p>
          <p class="hero-description">
            Conventional travel apps make you scroll through dozens of destinations before checking whether any of them
            fit your wallet or energy. Mystery Miles flips the journey: we start with your budget guardrails, travel rhythm,
            and timing—then reveal curated destinations, matching partner stays, and a transparent plan built around you.
          </p>

          <div class="hero-actions">
            <button type="button" class="btn btn-primary btn-lg" data-action="start-exploring" id="hero-start-btn">
              Start Exploring
              <span aria-hidden="true">→</span>
            </button>
            <button type="button" class="btn btn-secondary" data-nav="partners">
              Hotel Partner Portal
            </button>
            <button type="button" class="btn btn-ghost" data-nav="ecosystem">
              Community Roadmap
            </button>
          </div>

          <div class="flow-strip" aria-label="How Mystery Miles works">
            <span class="flow-step-chip">Person</span>
            <span class="flow-node"><span class="flow-arrow" aria-hidden="true">→</span><span class="flow-step-chip">Budget</span></span>
            <span class="flow-node"><span class="flow-arrow" aria-hidden="true">→</span><span class="flow-step-chip">Preferences</span></span>
            <span class="flow-node"><span class="flow-arrow" aria-hidden="true">→</span><span class="flow-step-chip">Destination Reveal</span></span>
            <span class="flow-node"><span class="flow-arrow" aria-hidden="true">→</span><span class="flow-step-chip">Partner Stays</span></span>
            <span class="flow-node"><span class="flow-arrow" aria-hidden="true">→</span><span class="flow-step-chip">Journey &amp; Community</span></span>
          </div>
        </div>

        <div class="hero-visual">
          <div class="globe-stage">
            <div class="globe-halo" aria-hidden="true"></div>
            ${renderGalaxyGlobeSVG()}
            <div class="globe-float-card globe-float-card--top">
              <div class="globe-float-label">Budget Guardrail</div>
              <div>Strict caps never overridden by hype.</div>
            </div>
            <div class="globe-float-card globe-float-card--bottom">
              <div class="globe-float-label">Match Transparency</div>
              <div>See why each place &amp; stay fits you.</div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <section class="section">
      <div class="container">
        <div class="section-header">
          <div class="eyebrow">How the Discovery Flow Works</div>
          <h2 class="section-title">Ask before revealing—never guess your budget later</h2>
          <p class="section-subtitle">
            Every step narrows feasibility cleanly using deterministic sample data before scoring your personal style.
          </p>
        </div>

        <div class="grid-5">
          <article class="card card-interactive">
            <div class="step-number">1</div>
            <h3>Budget First</h3>
            <p class="text-secondary text-sm">
              Set your INR (or USD/EUR) cap, travellers, duration, transport inclusion, and strict vs flexible tolerance before seeing any destination.
            </p>
          </article>

          <article class="card card-interactive">
            <div class="step-number">2</div>
            <h3>Travel Preferences</h3>
            <p class="text-secondary text-sm">
              Share landscapes, pace, stay style, dietary needs, crowd comfort, and accessibility requirements—with full skip &amp; edit support.
            </p>
          </article>

          <article class="card card-interactive">
            <div class="step-number">3</div>
            <h3>Timing &amp; Origin</h3>
            <p class="text-secondary text-sm">
              Pick your month or season and starting city so transit hours, seasonal suitability, and weather caveats stay realistic.
            </p>
          </article>

          <article class="card card-interactive">
            <div class="step-number">4</div>
            <h3>Mystery Reveal</h3>
            <p class="text-secondary text-sm">
              Discover your #1 ranked destination and feasible alternatives with transparent factor weights, assumptions, and cost breakdowns.
            </p>
          </article>

          <article class="card card-interactive">
            <div class="step-number">5</div>
            <h3>Stays &amp; Journey</h3>
            <p class="text-secondary text-sm">
              Compare budget-integrated homestays, hostels, and hotels, then step into a day-by-day personalized journey plan.
            </p>
          </article>
        </div>
      </div>
    </section>

    <section class="section">
      <div class="container">
        <div class="section-header">
          <div class="eyebrow">Beyond Generic Itineraries</div>
          <h2 class="section-title">Built for personalized journeys, local stays, and trusted communities</h2>
        </div>

        <div class="grid-3">
          <article class="card card-elevated">
            <span class="pill pill-info mb-2">Personalized Journeys</span>
            <h3>Complete Trip Math Upfront</h3>
            <p class="text-secondary text-sm">
              Every recommendation estimates Transport + Accommodation + Food + Activities + Miscellaneous costs in one view,
              clearly marking illustrative assumptions vs unavailable live fares.
            </p>
          </article>

          <article class="card card-elevated">
            <span class="pill pill-success mb-2">Hotel &amp; Stay Integration</span>
            <h3>Accommodations Inside the Engine</h3>
            <p class="text-secondary text-sm">
              Hostels, family homestays, budget hotels, and eco-stays are evaluated against your budget, group size,
              and accessibility needs directly inside your <strong>Destination Reveal</strong> and <strong>Journey Planner</strong>.
            </p>
            <button type="button" class="link-btn mt-1" data-nav="partners">
              Open Hotel Partner Portal →
            </button>
          </article>

          <article class="card card-elevated">
            <span class="pill pill-warn mb-2">Travel Community Architecture</span>
            <h3>Travel Tribe &amp; Local Connect</h3>
            <p class="text-secondary text-sm">
              Modular boundaries are ready for future compatible-companion matching, verified local hosts, guide reviews,
              and group preference synchronization.
            </p>
          </article>
        </div>
      </div>
    </section>
  `;
}
