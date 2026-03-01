/**
 * Copyright 2026 alexsafai48
 * @license Apache-2.0, see LICENSE for full text.
 */
import { LitElement, html, css } from "lit";
import { DDDSuper } from "@haxtheweb/d-d-d/d-d-d.js";

/**
 * `play-list-slide`
 * A single slide in the play-list-project carousel.
 * Renders two headings and a scrollable slotted content area.
 *
 * @element play-list-slide
 * @attr {String} top-heading   - The smaller top label heading
 * @attr {String} second-heading - The larger bold title heading
 */
export class PlayListSlide extends DDDSuper(LitElement) {

  static get properties() {
    return {
      topHeading: { type: String, attribute: "top-heading" },
      secondHeading: { type: String, attribute: "second-heading" },
    };
  }

  constructor() {
    super();
    this.topHeading = "";
    this.secondHeading = "";
  }

  static get styles() {
    return [
      super.styles,
      css`
        /* Host takes up full width/height of whatever parent gives it */
        :host {
          display: flex;
          flex-direction: column;
          width: 100%;
          min-width: 100%;
          height: 100%;
          box-sizing: border-box;
          font-family: var(--ddd-font-navigation);
        }

        .slide-inner {
          display: flex;
          flex-direction: column;
          height: 100%;
          padding: var(--ddd-spacing-6);
          box-sizing: border-box;
          gap: var(--ddd-spacing-2);
        }

        /* Top label — smaller, colored, uppercase */
        .top-heading {
          font-size: var(--ddd-font-size-3xs);
          font-weight: var(--ddd-font-weight-bold);
          color: var(--ddd-theme-default-pughBlue);
          text-transform: uppercase;
          letter-spacing: 0.08em;
          margin: 0;
          line-height: 1.2;
        }

        /* Second heading — large, bold title */
        .second-heading {
          font-size: var(--ddd-font-size-l);
          font-weight: var(--ddd-font-weight-bold);
          color: var(--ddd-theme-default-nittanyNavy);
          margin: 0 0 var(--ddd-spacing-2) 0;
          line-height: 1.3;
        }

        /* Divider between headings and content */
        .divider {
          border: none;
          border-top: 2px solid var(--ddd-theme-default-limestoneLight);
          margin: 0 0 var(--ddd-spacing-2) 0;
        }

        /* Scrollable, flexible content area */
        .content-area {
          flex: 1;
          overflow-y: auto;
          color: var(--ddd-theme-default-coalyGray);
          font-size: var(--ddd-font-size-xs);
          line-height: 1.7;
          padding-right: var(--ddd-spacing-1);
          /* Thin scrollbar styling */
          scrollbar-width: thin;
          scrollbar-color: var(--ddd-theme-default-limestoneLight) transparent;
        }

        .content-area::-webkit-scrollbar {
          width: 4px;
        }

        .content-area::-webkit-scrollbar-track {
          background: transparent;
        }

        .content-area::-webkit-scrollbar-thumb {
          background-color: var(--ddd-theme-default-limestoneLight);
          border-radius: 2px;
        }

        /* Ensure slotted paragraphs respect spacing */
        ::slotted(p) {
          margin: 0 0 var(--ddd-spacing-3) 0;
        }

        ::slotted(p:last-child) {
          margin-bottom: 0;
        }

        /* Mobile: tighten padding */
        @media (max-width: 480px) {
          .slide-inner {
            padding: var(--ddd-spacing-4);
          }

          .second-heading {
            font-size: var(--ddd-font-size-m);
          }
        }
      `,
    ];
  }

  render() {
    return html`
      <div class="slide-inner">
        ${this.topHeading
          ? html`<p class="top-heading">${this.topHeading}</p>`
          : ""}
        ${this.secondHeading
          ? html`<h2 class="second-heading">${this.secondHeading}</h2>`
          : ""}
        <hr class="divider" />
        <div class="content-area">
          <slot></slot>
        </div>
      </div>
    `;
  }
}

customElements.define("play-list-slide", PlayListSlide);
