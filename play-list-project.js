class PlayListProject extends HTMLElement {
  static get observedAttributes() { return ["index"]; }

  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    this.currentIndex = 0;
  }

  connectedCallback() {
    this.currentIndex = parseInt(this.getAttribute("index")) || 0;
    this.observer = new MutationObserver(() => this.updateSlides());
    this.observer.observe(this, { childList: true });

    this.updateSlides();
    this.render();
  }

  updateSlides() {
    this.slides = Array.from(this.querySelectorAll("play-list-slide"));
    this.totalSlides = this.slides.length;
    if (this.currentIndex >= this.totalSlides) this.currentIndex = 0;
    this.createDots();
    this.updateUI();
  }

  attributeChangedCallback(name, old, slug) {
    if (name === "index" && old !== slug) {
      this.currentIndex = parseInt(slug) || 0;
      this.updateUI();
    }
  }

  render() {
    this.shadowRoot.innerHTML = `
      <style>
        :host {
          display: block;
          max-width: var(--play-list-max-width, 1000px);
          margin: var(--ddd-spacing-10, 40px) auto;
        }
        .wrapper {
          position: relative;
          overflow: hidden;
          border: var(--ddd-border-sm);
          border-radius: var(--ddd-radius-md, 12px);
          background: white;
          box-shadow: var(--ddd-boxShadow-md);
        }
        .slides-viewport {
          display: flex;
          transition: transform 0.4s ease-in-out;
        }
        /* Buttons / Arrows */
        .arrow {
          position: absolute;
          top: 50%;
          transform: translateY(-50%);
          background: var(--ddd-theme-default-white, #fff);
          border: 2px solid var(--ddd-theme-default-n600);
          cursor: pointer;
          width: 48px;
          height: 48px;
          border-radius: var(--ddd-radius-circle);
          z-index: 10;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 24px;
        }
        .arrow:focus { outline: 3px solid var(--ddd-theme-default-link); }
        .left { left: var(--ddd-spacing-4); }
        .right { right: var(--ddd-spacing-4); }

        .dots {
          display: flex;
          justify-content: center;
          gap: var(--ddd-spacing-3);
          margin-top: var(--ddd-spacing-5);
        }
        .dot {
          width: 14px;
          height: 14px;
          border-radius: 50%;
          background: var(--ddd-theme-default-n400);
          border: none;
          cursor: pointer;
        }
        .dot.active {
          background: var(--ddd-theme-default-primary);
          transform: scale(1.2);
        }
      </style>

      <div class="wrapper">
        <button class="arrow left" aria-label="Previous Slide">←</button>
        <div class="slides-viewport">
          <slot></slot>
        </div>
        <button class="arrow right" aria-label="Next Slide">→</button>
      </div>
      <div class="dots"></div>
    `;

    this.shadowRoot.querySelector(".left").onclick = () => this.prev();
    this.shadowRoot.querySelector(".right").onclick = () => this.next();
  }

  createDots() {
    const container = this.shadowRoot.querySelector(".dots");
    if (!container) return;
    container.innerHTML = "";
    this.slides.forEach((_, i) => {
      const btn = document.createElement("button");
      btn.classList.add("dot");
      btn.setAttribute("aria-label", `Go to slide ${i + 1}`);
      btn.onclick = () => {
        this.currentIndex = i;
        this.updateUI();
      };
      container.appendChild(btn);
    });
  }

  updateUI() {
    const viewport = this.shadowRoot.querySelector(".slides-viewport");
    if (viewport) {
      viewport.style.transform = `translateX(-${this.currentIndex * 100}%)`;
    }
    
    this.shadowRoot.querySelectorAll(".dot").forEach((dot, i) => {
      dot.classList.toggle("active", i === this.currentIndex);
    });

    this.setAttribute("index", this.currentIndex);
  }

  next() {
    this.currentIndex = (this.currentIndex + 1) % this.totalSlides;
    this.updateUI();
  }

  prev() {
    this.currentIndex = (this.currentIndex - 1 + this.totalSlides) % this.totalSlides;
    this.updateUI();
  }
}
customElements.define("play-list-project", PlayListProject);