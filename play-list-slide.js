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
          width: 100%;
          flex-shrink: 0;
          box-sizing: border-box;
          height: 100%;
        }
        .slide-inner {
          display: flex;
          flex-direction: column;
          height: 100%;
          padding: var(--ddd-spacing-12, 48px) var(--ddd-spacing-20, 80px);
          box-sizing: border-box;
          text-align: left;
        }
        .top-heading {
          font-family: var(--ddd-font-primary, sans-serif);
          font-size: var(--ddd-font-size-xs, 14px);
          font-weight: 800;
          text-transform: uppercase;
          color: var(--ddd-theme-default-link, #0071b8);
          margin-bottom: var(--ddd-spacing-2, 8px);
        }
        .second-heading {
          font-family: var(--ddd-font-primary, sans-serif);
          font-size: var(--ddd-font-size-xl, 48px);
          font-weight: 700;
          color: var(--ddd-theme-default-n800, #1e2c4e);
          margin-bottom: var(--ddd-spacing-4, 16px);
        }
        .accent-line {
          width: 60px;
          height: 2px;
          background: var(--ddd-theme-default-link, #0071b8);
          margin-bottom: var(--ddd-spacing-6, 24px);
        }
        .content-scroll {
          flex: 1;
          overflow-y: auto;
          overflow-x: hidden;
          padding-right: var(--ddd-spacing-4, 16px);
          font-size: var(--ddd-font-size-ms, 18px);
          line-height: 1.6;
          color: var(--ddd-theme-default-n700, #333);
        }
        .content-scroll::-webkit-scrollbar {
          overflow-x: hidden;
          width: 8px;
        }
        .content-scroll::-webkit-scrollbar-track {
          overflow-x: hidden;  
          background: rgba(0,0,0,0.05);
          border-radius: 4px;
        }
        .content-scroll::-webkit-scrollbar-thumb {
          overflow-x: hidden;
          background: var(--ddd-theme-default-n300, #ccc);
          border-radius: 4px;
        }
      </style>
      <div class="slide-inner">
        <div class="top-heading">${topHeading}</div>
        <div class="second-heading">${secondHeading}</div>
        <div class="accent-line"></div>
        <div class="content-scroll">
          <slot></slot>
        </div>
      </div>
    `;
  }
}

class PlayListProject extends HTMLElement {
  static get observedAttributes() {
    return ["index"];
  }

  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    this.currentIndex = 0;
  }

  connectedCallback() {
    this.currentIndex = parseInt(this.getAttribute("index")) || 0;
    this.render();
    this.setupObserver();
    this.updateSlides();
  }

  setupObserver() {
    this.observer = new MutationObserver(() => this.updateSlides());
    this.observer.observe(this, { childList: true });
  }

  updateSlides() {
    this.slides = Array.from(this.querySelectorAll("play-list-slide"));
    this.totalSlides = this.slides.length;
    this.createDots();
    this.updateUI();
  }

  attributeChangedCallback(name, oldVal, newVal) {
    if (name === "index" && oldVal !== newVal) {
      this.currentIndex = parseInt(newVal) || 0;
      this.updateUI();
    }
  }

  render() {
    this.shadowRoot.innerHTML = `
      <style>
        :host {
          display: block;
          position: relative;
          max-width: 1000px;
          margin: 40px auto;
        }
        .container {
          position: relative;
          background: #f4f7f9;
          background-image: linear-gradient(rgba(255,255,255,0.8), rgba(255,255,255,0.8)), 
                            url("data:image/svg+xml,%3Csvg width='100' height='100' viewBox='0 0 100 100' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M10 10L90 10L90 90L10 90Z' fill='none' stroke='%230071b8' stroke-opacity='0.05'/%3E%3C/svg%3E");
          border-radius: 12px;
          box-shadow: 0 10px 30px rgba(0,0,0,0.1);
          overflow: hidden;
        }
        .viewport {
          display: flex;
          transition: transform 0.6s cubic-bezier(0.4, 0, 0.2, 1);
          height: 480px;
        }
        .arrow {
          position: absolute;
          top: 50%;
          transform: translateY(-50%);
          width: 44px;
          height: 44px;
          border-radius: 50%;
          border: 2px solid var(--ddd-theme-default-link, #0071b8);
          background: white;
          color: var(--ddd-theme-default-link, #0071b8);
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          z-index: 10;
          font-size: 20px;
          transition: all 0.2s ease;
          box-shadow: 0 2px 8px rgba(0,0,0,0.1);
        }
        .arrow:hover, .arrow:focus {
          background: var(--ddd-theme-default-link, #0071b8);
          color: white;
          outline: none;
        }
        .left { left: 20px; }
        .right { right: 20px; }

        .controls-overlay {
          position: absolute;
          bottom: 40px;
          left: 80px;
          display: flex;
          gap: 12px;
          z-index: 5;
        }
        .dot {
          width: 12px;
          height: 12px;
          border-radius: 50%;
          background: #cbd5e0;
          border: none;
          cursor: pointer;
          padding: 0;
          transition: all 0.3s ease;
        }
        .dot.active {
          background: var(--ddd-theme-default-link, #0071b8);
          transform: scale(1.2);
        }
        @media (max-width: 600px) {
          .viewport { height: 400px; }
          .controls-overlay { left: 40px; }
        }
      </style>
      <div class="container">
        <button class="arrow left" aria-label="Previous Slide">❮</button>
        <div class="viewport">
          <slot></slot>
        </div>
        <button class="arrow right" aria-label="Next Slide">❯</button>
        <div class="controls-overlay"></div>
      </div>
    `;

    this.shadowRoot.querySelector(".left").onclick = () => this.prev();
    this.shadowRoot.querySelector(".right").onclick = () => this.next();
  }

  createDots() {
    const dotContainer = this.shadowRoot.querySelector(".controls-overlay");
    if (!dotContainer) return;
    dotContainer.innerHTML = "";
    this.slides.forEach((_, i) => {
      const dot = document.createElement("button");
      dot.className = "dot";
      dot.setAttribute("aria-label", `Go to slide ${i + 1}`);
      dot.onclick = () => {
        this.currentIndex = i;
        this.updateUI();
      };
      dotContainer.appendChild(dot);
    });
  }

  updateUI() {
    if (this.currentIndex < 0) this.currentIndex = this.totalSlides - 1;
    if (this.currentIndex >= this.totalSlides) this.currentIndex = 0;

    const viewport = this.shadowRoot.querySelector(".viewport");
    if (viewport) {
      viewport.style.transform = `translateX(-${this.currentIndex * 100}%)`;
    }

    this.shadowRoot.querySelectorAll(".dot").forEach((dot, i) => {
      dot.classList.toggle("active", i === this.currentIndex);
    });

    this.setAttribute("index", this.currentIndex);

    this.dispatchEvent(new CustomEvent("slide-changed", {
      detail: { index: this.currentIndex },
      bubbles: true,
      composed: true
    }));
  }

  next() {
    this.currentIndex++;
    this.updateUI();
  }

  prev() {
    this.currentIndex--;
    this.updateUI();
  }
}

customElements.define("play-list-slide", PlayListSlide);
customElements.define("play-list-project", PlayListProject);