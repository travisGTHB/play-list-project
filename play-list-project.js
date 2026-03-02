class PlayListProject extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    this.currentIndex = parseInt(this.getAttribute("index")) || 0;
  }

  connectedCallback() {
    this.slides = Array.from(this.querySelectorAll("play-list-slide"));
    this.totalSlides = this.slides.length;

    this.render();
    this.updateUI();
  }

  render() {
    this.shadowRoot.innerHTML = `
      <style>
        :host {
          display: block;
          max-width: 900px;
          margin: auto;
        }

        .wrapper {
          position: relative;
          overflow: hidden;
          border-radius: 12px;
          background: white;
          box-shadow: 0 10px 30px rgba(0,0,0,0.1);
        }

        .slides {
          display: flex;
          transition: transform 0.4s ease;
          width: 100%;
        }

        ::slotted(play-list-slide) {
          min-width: 100%;
          height: 400px;
        }

        .arrow {
          position: absolute;
          top: 50%;
          transform: translateY(-50%);
          background: white;
          border: none;
          cursor: pointer;
          width: 40px;
          height: 40px;
          border-radius: 50%;
          box-shadow: 0 3px 10px rgba(0,0,0,0.2);
        }

        .left { left: 10px; }
        .right { right: 10px; }

        .dots {
          display: flex;
          justify-content: center;
          padding: 10px;
          gap: 10px;
        }

        .dot {
          width: 10px;
          height: 10px;
          border-radius: 50%;
          background: #ccc;
          cursor: pointer;
        }

        .dot.active {
          background: #1f4c8f;
        }

        @media (max-width: 600px) {
          ::slotted(play-list-slide) {
            height: 300px;
          }
        }
      </style>

      <div class="wrapper">
        <button class="arrow left" tabindex="0">&#8592;</button>
        <button class="arrow right" tabindex="0">&#8594;</button>

        <div class="slides">
          <slot></slot>
        </div>
      </div>

      <div class="dots"></div>
    `;

    this.shadowRoot.querySelector(".left")
      .addEventListener("click", () => this.prev());

    this.shadowRoot.querySelector(".right")
      .addEventListener("click", () => this.next());

    this.shadowRoot.querySelector(".left")
      .addEventListener("keydown", (e) => {
        if (e.key === "Enter") this.prev();
      });

    this.shadowRoot.querySelector(".right")
      .addEventListener("keydown", (e) => {
        if (e.key === "Enter") this.next();
      });

    this.createDots();
  }

  createDots() {
    const dotContainer = this.shadowRoot.querySelector(".dots");
    dotContainer.innerHTML = "";

    this.slides.forEach((_, index) => {
      const dot = document.createElement("div");
      dot.classList.add("dot");

      dot.addEventListener("click", () => {
        this.currentIndex = index;
        this.updateUI();
      });

      dotContainer.appendChild(dot);
    });
  }

  updateUI() {
    const slideContainer = this.shadowRoot.querySelector(".slides");
    slideContainer.style.transform =
      `translateX(-${this.currentIndex * 100}%)`;

    const dots = this.shadowRoot.querySelectorAll(".dot");
    dots.forEach(dot => dot.classList.remove("active"));
    if (dots[this.currentIndex]) {
      dots[this.currentIndex].classList.add("active");
    }
  }

  next() {
    this.currentIndex =
      (this.currentIndex + 1) % this.totalSlides;
    this.updateUI();
  }

  prev() {
    this.currentIndex =
      (this.currentIndex - 1 + this.totalSlides) % this.totalSlides;
    this.updateUI();
  }
}

customElements.define("play-list-project", PlayListProject);