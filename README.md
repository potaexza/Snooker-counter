# Snooker Counter

An interactive web application designed to simplify scorekeeping during snooker matches. Built with HTML, CSS, and vanilla JavaScript, the application provides a customizable interface for tracking scores, breaks, and frame results.

## Features

- Real-time score and break tracking
- Interactive snooker ball scoring
- Foul point calculation
- Player turn management
- Frame and match tracking
- Score history and undo functionality
- Manual score adjustments
- Customizable player names
- Multiple scoreboard themes
- Keyboard shortcuts for faster scoring
- Persistent theme preferences using LocalStorage

## Tech Stack

- HTML5
- CSS3
- JavaScript (ES6+)
- Web Storage API

## Keyboard Shortcuts

Enable keyboard scoring in the settings menu.

| Key       | Action           |
|-----------|------------------|
| 1         | Red (+1)         |
| 2         | Yellow (+2)      |
| 3         | Green (+3)       |
| 4         | Brown (+4)       |
| 5         | Blue (+5)        |
| 6         | Pink (+6)        |
| 7         | Black (+7)       |
| Space     | End turn         |
| Backspace | Undo last action |

## Getting Started

1. Clone the repository:

   ```bash
   git clone https://github.com/potaexza/Snooker-counter.git
   ```

2. Open `index.html` in your web browser.

No additional dependencies or backend server are required.

## Project Structure

```text
Snooker-counter/
├── index.html
├── styles.css
├── script.js
├── IBMPlexMono-Bold.ttf
├── IBMPlexMono-OFL.txt
└── README.md
```

## Technical Highlights

- State management for player scores, turns, breaks, and frame results
- Event-driven programming and DOM manipulation
- Action history for implementing undo functionality
- Dynamic interface updates through a central rendering function
- LocalStorage integration for persistent theme preferences

## Project Motivation

As a Computer Engineering student and snooker player, I developed this project to address the inconvenience of manual scorekeeping during snooker matches.

This project allowed me to apply my programming knowledge to a real-world problem while improving my front-end development, UI design, and problem-solving skills.

## Author

**Tirawat Pattanawaraporn**

Computer Engineering Student

[GitHub Profile](https://github.com/potaexza)

## Acknowledgements

IBM Plex Mono font, distributed under the included Open Font License.