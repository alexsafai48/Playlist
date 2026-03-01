/**
 * Copyright 2026 alexsafai48
 * @license Apache-2.0, see LICENSE for full text.
 */
import { LitElement, html, css } from "lit";
import { DDDSuper } from "@haxtheweb/d-d-d/d-d-d.js";
import "./play-list-slide.js";

/**
 * `play-list-project`
 * A playlist-style carousel that reads play-list-slide children from
 * the Light DOM. Supports arrow navigation, clickable dot indicators,
 * and keyboard accessibility.
 *
 * Unidirectional data flow:
 *   dot click → dispatches "play-list-index-changed" custom event
 *   play-list-project listens → updates this.index → scrolls + re-renders dots
 *
 * @element play-list-project
 * @attr {Number} index - Zero-based index of the initially active slide
 */
export class PlayListProject extends DDDSuper(LitElement) {

  static get properties() {
    return {
      // Current active slide index (0-based).  Reflected so HTML attr stays in sync.
      index: { type: Number, reflect: true },
      // Total number of play-list-slide children found in Light DOM.
      slideCount: { type: Number },
    };
  }

  constructor() {
    super();
    this.index = 0;
    this.slideCount = 0;
  }

  // ─── Lifecycle ────────────────────────────────────────────────────────────

  /**
   * After the shadow DOM is first rendered we count slides from Light DOM
   * and jump to the initial index supplied via attribute.
   */
  firstUpdated() {
    if (super.firstUpdated) super.firstUpdated();
    this._countSlides();
    // Use rAF so the browser has painted the slides-container with its full width
    requestAnimationFrame(() => {
      this._scrollToSlide(this.index, "instant");
    });
  }

  /**
   * Whenever `index` changes (from arrow click, dot click, or attribute),
   * scroll the container to the matching slide.
   */
  updated(changedProperties) {
    if (super.updated) super.updated(changedProperties);
    if (changedProperties.has("index")) {
      this._scrollToSlide(this.index, "smooth");
    }
  }

  // ─── Internal helpers ────────────────────────────────────────────────────

  /** Read how many play-list-slide children are in Light DOM and update slideCount. */
  _countSlides() {
    const slides = this.querySelectorAll("play-list-slide");
    this.slideCount = slides.length;
    // Clamp index so it's always in range
    this.index = Math.max(0, Math.min(this.index, this.slideCount - 1));
  }

  /**
   * Scroll the overflow container so the slide at `targetIndex` is visible.
   * @param {number} targetIndex
   * @param {"smooth"|"instant"} behavior
   */
  _scrollToSlide(targetIndex, behavior = "smooth") {
    const container = this.shadowRoot.querySelector(".slides-container");
    if (!container) return;
    const slideWidth = container.clientWidth;
    container.scrollTo({ left: targetIndex * slideWidth, behavior });
  }

  // ─── Event handlers ──────────────────────────────────────────────────────

  /** Go to the previous slide, wrapping to last if at the beginning. */
  _prevSlide() {
    this.index = this.index > 0 ? this.index - 1 : this.slideCount - 1;
  }

  /** Go to the next slide, wrapping to first if at the end. */
  _nextSlide() {
    this.index = this.index < this.slideCount - 1 ? this.index + 1 : 0;
  }

  /**
   * When a dot is clicked it dispatches a custom "play-list-index-changed"
   * event that bubbles up here.  We read the payload and update index.
   * This is the "Unidirectional Data Flow" pattern from the assignment.
   */
  _onIndexChanged(e) {
    this.index = e.detail.index;
  }

  /**
   * Each dot button calls this to fire the custom event, then the handler
   * above reacts to it (keeping data flow one-directional / predictable).
   */
  _dotClick(i) {
    const indexChange = new CustomEvent("play-list-index-changed", {
      composed: true,
      bubbles: true,
      detail: { index: i },
    });
    this.dispatchEvent(indexChange);
  }

  /**
   * Fired by the <slot> when children are added/removed from Light DOM.
   * Re-counts slides so dots update automatically if you add more slides.
   */
  _onSlotChange() {
    this._countSlides();
  }

  // ─── Styles ───────────────────────────────────────────────────────────────

  static get styles() {
    return [
      super.styles,
      css`
        /* ── Host shell ──────────────────────────────────── */
        :host {
          display: block;
          font-family: var(--ddd-font-navigation);
          /* Let the host be constrained by its parent, but cap at a comfortable width */
          width: 100%;
          max-width: 860px;
          margin: 0 auto;
        }

        /* ── Card wrapper ────────────────────────────────── */
        .card {
          background-color: var(--ddd-theme-default-white);
          border-radius: var(--ddd-radius-lg);
          box-shadow: var(--ddd-boxShadow-sm);
          overflow: hidden;
          padding: var(--ddd-spacing-5) var(--ddd-spacing-5) var(--ddd-spacing-4);
          display: flex;
          flex-direction: column;
          gap: var(--ddd-spacing-4);
        }

        /* ── Slider row: [arrow] [slides] [arrow] ────────── */
        .slider-row {
          display: flex;
          align-items: stretch;
          gap: var(--ddd-spacing-3);
        }

        /* ── Arrow buttons ───────────────────────────────── */
        .arrow {
          flex-shrink: 0;
          width: 44px;
          height: 44px;
          align-self: center;
          background-color: var(--ddd-theme-default-white);
          border: 2px solid var(--ddd-theme-default-limestoneLight);
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 1.1rem;
          color: var(--ddd-theme-default-nittanyNavy);
          cursor: pointer;
          transition: background-color 0.2s ease, border-color 0.2s ease,
            color 0.2s ease, box-shadow 0.2s ease;
          line-height: 1;
        }

        .arrow:hover {
          background-color: var(--ddd-theme-default-pughBlue);
          border-color: var(--ddd-theme-default-pughBlue);
          color: var(--ddd-theme-default-white);
          box-shadow: var(--ddd-boxShadow-sm);
        }

        .arrow:focus-visible {
          outline: 3px solid var(--ddd-theme-default-pughBlue);
          outline-offset: 3px;
        }

        /* ── Slides container ─────────────────────────────── */
        /*
         * overflow-x: scroll with hidden scrollbar creates the "one at a time"
         * illusion.  JS controls scrollLeft; CSS scroll-snap keeps things crisp.
         */
        .slides-container {
          flex: 1;
          display: flex;
          overflow-x: scroll;
          scroll-snap-type: x mandatory;
          /* min-height so short content doesn't collapse the card */
          min-height: 280px;
          border-radius: var(--ddd-radius-md);
          background-color: var(--ddd-theme-default-slateMaxLight);
          /* Hide the scrollbar visually across browsers */
          scrollbar-width: none;
          -ms-overflow-style: none;
        }

        .slides-container::-webkit-scrollbar {
          display: none;
        }

        /*
         * Style slotted play-list-slide elements so each takes the full
         * container width and snaps into position.
         */
        ::slotted(play-list-slide) {
          flex-shrink: 0;
          width: 100%;
          min-width: 100%;
          scroll-snap-align: start;
          box-sizing: border-box;
        }

        /* ── Dots navigation ─────────────────────────────── */
        .dots-row {
          display: flex;
          justify-content: center;
          align-items: center;
          gap: var(--ddd-spacing-2);
          padding-top: var(--ddd-spacing-1);
        }

        .dot {
          width: 10px;
          height: 10px;
          border-radius: 50%;
          border: 2px solid var(--ddd-theme-default-limestoneLight);
          background-color: transparent;
          cursor: pointer;
          padding: 0;
          transition: background-color 0.2s ease, border-color 0.2s ease,
            transform 0.2s ease;
        }

        .dot.active {
          background-color: var(--ddd-theme-default-pughBlue);
          border-color: var(--ddd-theme-default-pughBlue);
          transform: scale(1.35);
        }

        .dot:hover:not(.active) {
          border-color: var(--ddd-theme-default-pughBlue);
          background-color: var(--ddd-theme-default-pughBlue);
          opacity: 0.5;
        }

        .dot:focus-visible {
          outline: 2px solid var(--ddd-theme-default-pughBlue);
          outline-offset: 3px;
        }

        /* ── Responsive tweaks ───────────────────────────── */
        @media (max-width: 480px) {
          .card {
            padding: var(--ddd-spacing-3);
          }

          .arrow {
            width: 36px;
            height: 36px;
            font-size: 0.95rem;
          }

          .slides-container {
            min-height: 220px;
          }
        }
      `,
    ];
  }

  // ─── Template ─────────────────────────────────────────────────────────────

  render() {
    return html`
      <div class="card">
        <!-- Slider row: left arrow + scrolling slide viewport + right arrow -->
        <div class="slider-row">
          <button
            class="arrow"
            aria-label="Previous slide"
            @click="${this._prevSlide}"
          >&#8592;</button>

          <div class="slides-container">
            <!--
              The slot projects play-list-slide children from Light DOM.
              slotchange fires when slides are added/removed dynamically.
            -->
            <slot @slotchange="${this._onSlotChange}"></slot>
          </div>

          <button
            class="arrow"
            aria-label="Next slide"
            @click="${this._nextSlide}"
          >&#8594;</button>
        </div>

        <!--
          Dots: one per slide.  Clicking a dot dispatches play-list-index-changed.
          The @play-list-index-changed listener on the wrapper handles it, keeping
          data flow unidirectional.
        -->
        <div
          class="dots-row"
          @play-list-index-changed="${this._onIndexChanged}"
        >
          ${Array.from({ length: this.slideCount }, (_, i) => html`
            <button
              class="dot ${i === this.index ? "active" : ""}"
              aria-label="Go to slide ${i + 1}"
              aria-current="${i === this.index ? "true" : "false"}"
              @click="${() => this._dotClick(i)}"
            ></button>
          `)}
        </div>
      </div>
    `;
  }
}

customElements.define("play-list-project", PlayListProject);
