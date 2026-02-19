// PSSNGR Record Label - Shuffle Text Effect
// Character scramble animation on hover using Splitting.js
// https://pssngr.dance/

const randomNumber = (min, max) =>
  Math.floor(Math.random() * (max - min + 1)) + min;

class Line {
  position = -1;
  cells = [];

  constructor(linePosition) {
    this.position = linePosition;
  }
}

class Cell {
  DOM = { el: null };
  position = -1;
  previousCellPosition = -1;
  original;
  state;
  color;
  originalColor;
  cache;

  constructor(DOM_el, { position, previousCellPosition } = {}) {
    this.DOM.el = DOM_el;
    this.original = this.DOM.el.innerHTML;
    this.state = this.original;
    this.color = this.originalColor = getComputedStyle(
      document.documentElement
    ).getPropertyValue("--color-text");
    this.position = position;
    this.previousCellPosition = previousCellPosition;
  }

  set(value) {
    this.state = value;
    this.DOM.el.innerHTML = this.state;
  }
}

class TypeShuffle {
  DOM = { el: null };
  lines = [];
  lettersAndSymbols = [
    "A", "B", "C", "D", "E", "F", "G", "H", "I", "J", "K", "L", "M",
    "N", "O", "P", "Q", "R", "S", "T", "U", "V", "W", "X", "Y", "Z",
    "!", "@", "#", "$", "&", "*", "(", ")", "-", "_", "+", "=", "/",
    "[", "]", "{", "}", ";", ":", "<", ">", ",", "0", "1", "2", "3",
    "4", "5", "6", "7", "8", "9",
  ];
  effects = { fx6: () => this.fx6() };
  totalChars = 0;

  constructor(DOM_el) {
    this.DOM.el = DOM_el;
    const results = Splitting({ target: this.DOM.el, by: "lines" });
    results.forEach((s) => Splitting({ target: s.words }));

    for (const [linePosition, lineArr] of results[0].lines.entries()) {
      const line = new Line(linePosition);
      let cells = [];
      let charCount = 0;
      for (const word of lineArr) {
        for (const char of [...word.querySelectorAll(".char")]) {
          cells.push(
            new Cell(char, {
              position: charCount,
              previousCellPosition: charCount === 0 ? -1 : charCount - 1,
            })
          );
          ++charCount;
        }
      }
      line.cells = cells;
      this.lines.push(line);
      this.totalChars += charCount;
    }
  }

  getRandomChar() {
    return this.lettersAndSymbols[
      Math.floor(Math.random() * this.lettersAndSymbols.length)
    ];
  }

  fx6() {
    const MAX_CELL_ITERATIONS = 15;
    let finished = 0;

    const loop = (line, cell, iteration = 0) => {
      cell.cache = { state: cell.state, color: cell.color };

      if (iteration === MAX_CELL_ITERATIONS - 1) {
        cell.set(cell.original);
        cell.color = cell.originalColor;
        cell.DOM.el.style.color = cell.color;
        ++finished;
        if (finished === this.totalChars) {
          this.isAnimating = false;
        }
      } else {
        cell.set(this.getRandomChar());
        cell.color = ["#2b4539", "#61dca3", "#61b3dc"][
          Math.floor(Math.random() * 3)
        ];
        cell.DOM.el.style.color = cell.color;
      }

      ++iteration;
      if (iteration < MAX_CELL_ITERATIONS) {
        setTimeout(() => loop(line, cell, iteration), randomNumber(30, 110));
      }
    };

    for (const line of this.lines) {
      for (const cell of line.cells) {
        setTimeout(() => loop(line, cell), (line.position + 1) * 80);
      }
    }
  }

  trigger(effect = "fx6") {
    if (!(effect in this.effects) || this.isAnimating) return;
    this.isAnimating = true;
    this.effects[effect]();
  }
}

// Initialize Shuffle Effect Using Intersection Observer
document.addEventListener("DOMContentLoaded", () => {
  const shuffleTextElements = document.querySelectorAll(".shuffle-text");

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        const element = entry.target;
        const ts = new TypeShuffle(element);

        element.addEventListener("mouseenter", () => {
          ts.trigger("fx6");
        });

        observer.unobserve(element);
      }
    });
  }, { threshold: 0.1 });

  shuffleTextElements.forEach((element) => {
    observer.observe(element);
  });
});
