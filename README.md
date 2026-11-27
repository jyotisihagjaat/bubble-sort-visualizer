# 🫧 Bubble Sort Visualizer — with Bubble Buddies

An animated, beginner-friendly **Bubble Sort visualizer** built with plain **HTML, CSS and JavaScript**.
Cute characters of different heights swap places while the matching **Python code** is highlighted line by line.


## ✨ Features
- Characters sorted by height, swapping with a hop animation
- Live Python code panel with current-line highlighting
- Counters for passes, comparisons and swaps
- Start / Pause / Step-by-step / Shuffle controls
- Speed and number-of-characters sliders
- Early-exit optimisation (`if not swapped: break`) shown visually
- Confetti + dancing characters when sorting finishes
- Mobile friendly (portrait layout)

## 🧠 How Bubble Sort works
Compare neighbouring items; if the left one is bigger, swap them. After every pass the largest remaining item "bubbles up" to its final place. If a full pass makes no swaps, the list is sorted and we stop early.

| Case | Time |
|---|---|
| Best (already sorted, with early exit) | O(n) |
| Average / Worst | O(n²) |
| Space | O(1) |

## 🚀 Run locally
```bash
git clone https://github.com/jyotisihagjaat/bubble-sort-visualizer.git
cd bubble-sort-visualizer
# just open index.html in your browser (or use VS Code "Live Server")
```

## 📁 Structure
```
index.html   – page layout
style.css    – dark theme, character design, animations
script.js    – sorting logic, step engine, confetti
```

## 🛠 Built with
HTML5 · CSS3 · Vanilla JavaScript (async/await for step control)

## 📜 License
MIT — free to use and learn from.
