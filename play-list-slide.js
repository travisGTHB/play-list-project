class PlayListSlide extends HTMLElement {
  static get observedAttributes() {
    return ["top-heading", "second-heading"];
  }

  constructor() {
    super();
    this.attachShadow({ mode: "open" });
  }

  connectedCallback() {
    this.render();
  }

  attributeChangedCallback() {
    this.render();
  }

  render() {
    const topHeading = this.getAttribute("top-heading") || "";
    const secondHeading = this.getAttribute("second-heading") || "";

    this.shadowRoot.innerHTML = `
      <style>
        :host {
          display: block;
          height: 100%;
          box-sizing: border-box;
        }

        .slide {
          display: flex;
          flex-direction: column;
          height: 100%;
          padding: var(--ddd-spacing-6, 24px);
          background: var(--ddd-bg, #f5f7fa);
        }

        .top-heading {
          font-size: 0.9rem;
          font-weight: 600;
          color: var(--ddd-primary, #1f4c8f);
          margin-bottom: var(--ddd-spacing-2, 8px);
        }

        .second-heading {
          font-size: 2rem;
          font-weight: 700;
          color: var(--ddd-dark, #1d2d50);
          margin-bottom: var(--ddd-spacing-4, 16px);
        }

        .content {
          flex: 1;
          overflow-y: auto;
        }

        ::slotted(*) {
          margin-bottom: 1rem;
        }
      </style>

      <div class="slide">
        <div class="top-heading">${topHeading}</div>
        <div class="second-heading">${secondHeading}</div>
        <div class="content">
          <slot></slot>
        </div>
      </div>
    `;
  }
}

customElements.define("play-list-slide", PlayListSlide);