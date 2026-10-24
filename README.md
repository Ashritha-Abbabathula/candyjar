# 🍬 CandyJar — Focus Flow

![React](https://img.shields.io/badge/React-19.2-61DAFB?style=for-the-badge&logo=react&logoColor=black)
![Vite](https://img.shields.io/badge/Vite-7.2-646CFF?style=for-the-badge&logo=vite&logoColor=white)
![Firebase](https://img.shields.io/badge/Firebase-Firestore%20%2B%20Auth-FFCA28?style=for-the-badge&logo=firebase&logoColor=black)
![Matter.js](https://img.shields.io/badge/Matter.js-Physics-4B5563?style=for-the-badge)
![Status](https://img.shields.io/badge/Status-Live-brightgreen?style=for-the-badge)

A cozy, gamified productivity app designed for ADHD brains. Focus Flow isn't another cold, corporate task manager — it's a warm, forgiving, dopamine-friendly productivity companion that turns getting things done into a game, complete with a physics-based candy jar, streaks, daily rituals, brain dumps, and a Year in Pixels mood tracker.

> *Every design decision was made with one question in mind: "Does this help a neurodivergent brain, or does it fight against one?"*

---

## 🌐 Live Demo

[**Try it live → candyjar.online**](https://www.candyjar.online/)

---


## ✨ Why CandyJar Exists

Traditional productivity apps are built on guilt. Miss a deadline? Red warning. Forget a task? It stares at you. For someone with ADHD, this isn't motivating — it's paralyzing.

CandyJar was built on a different philosophy:

- **No guilt, only progress.** Missed a task? It quietly rolls over to today. No red banners, no shame.
- **Dopamine by design.** Every completed task drops a candy into a physics-simulated jar with confetti. The brain gets its reward.
- **Reduce cognitive load.** The interface is intentionally simple with a Focus Mode that shows only today's tasks.
- **Externalize your working memory.** Brain Dump, Sticky Notes, and an Inbox exist specifically because ADHD brains can't hold things "in mind."
- **Gentle structure, not rigid schedules.** The system adapts to you, not the other way around.

---

## 🧠 Features

### 🎯 Focus Mode
The default landing page — shows **only** today's tasks. Time-aware greeting, animated bunny mascot, drag-to-reorder tasks, and difficulty color coding (teal = easy, dark teal = medium, coral = hard).

### 📥 Inbox
Zero-friction thought capture. No date required, no category required. One-click scheduling to any day, or drag-and-drop directly onto the timeline.

### 📅 Manager Mode
Full planning interface with Day View (7-day rolling timeline) and Week View (full 7-column grid). Includes **Zen Mode** — the candy jar hides automatically in Week View to give maximum planning space.

### 🔁 Recurring Tasks
Tasks repeat daily, weekly, or monthly. Smart deletion modal lets you remove just today's instance or stop the recurrence entirely — no accidental habit deletion.

### ✨ Daily Self-Care Routine
Dedicated view for non-negotiable habits. Progress bar, skip-for-today without losing the schedule, and a 20-point bonus + candy drop when all tasks are completed.

### 🍬 The Candy Jar (Physics-Based Reward System)
The centerpiece. A CSS-rendered glass jar powered by **Matter.js** that fills with physics-simulated candy as you complete tasks:
- 🍬 Easy task — small candy, 10 pts
- 🍭 Medium task — medium candy, 20 pts
- 🍫 Hard task — large candy, 50 pts

Candies have real mass, bounciness, and friction — they collide, stack, and settle naturally. Confetti fires on every completion. Jar resets at midnight for a fresh start.

### 🌙 Night Shift (Unwind Ritual)
A multi-step end-of-day ritual — auto-triggers at 9 PM or manually via the Unwind button:
1. Inbox check
2. Animated breathing exercise (4-second cycle)
3. Mood check-in (🤩 🙂 😐 😣 😴)
4. Daily journal highlight

### 🔥 Streak Counter
Counts days you've journaled. Miss a day? The number stays the same — no punishment, no anxiety.

### 📊 Year in Pixels
A 12×31 mood grid showing your emotional landscape across the entire year. Honest, visual, and grounding for brains with distorted time perception.

### 📔 Memory Lane
A scrapbook-style timeline of your daily journal entries — complete with faux tape strips and candy counts. For when you need a reminder that good days exist.

### 🎯 Long Term Goals
A masonry-layout board for big-picture goals. Editable in-place, mark-as-done, and a recycle bin for deleted goals.

### 📝 Brain Dump
Colorful sticky notes with random pastel colors, slight random rotation, and auto-expanding textareas. For when a thought pops up mid-task and needs to get out of your head *immediately*.

### 🗑️ Recycle Bin
Everything you delete lives here for 30 days. One-click restore. Because ADHD impulsivity is real.

---

## 🏗️ Tech Stack

| Technology | Version | Purpose |
|---|---|---|
| [React](https://react.dev/) | 19.2 | UI framework |
| [Vite](https://vite.dev/) | 7.2 | Build tool & dev server |
| [Firebase](https://firebase.google.com/) | 12.7 | Google Auth + Firestore database |
| [Matter.js](https://brm.io/matter-js/) | 0.20 | 2D physics engine for candy jar |
| [canvas-confetti](https://github.com/catdad/canvas-confetti) | 1.9 | Celebration confetti effects |

---

## 🚀 Getting Started

### Prerequisites
- [Node.js](https://nodejs.org/) v18 or later

### Installation

```bash
git clone https://github.com/Ashritha-Abbabathula/candyjar.git
cd candyjar
npm install
```

### Firebase Setup

1. Create a project at [console.firebase.google.com](https://console.firebase.google.com)
2. Enable **Google Authentication**
3. Create a **Firestore Database** in production mode
4. Register a **Web app** in the project settings and replace the `firebaseConfig` object in `src/firebase.js` with your project's config:

```js
const firebaseConfig = {
  apiKey: "your_api_key",
  authDomain: "your_project.firebaseapp.com",
  projectId: "your_project_id",
  storageBucket: "your_project.firebasestorage.app",
  messagingSenderId: "your_sender_id",
  appId: "your_app_id"
}
```

Firebase web config values identify your project and aren't secrets; access is controlled by Firebase Auth and your Firestore security rules.

### Run Locally

```bash
npm run dev
```

App runs at `http://localhost:5173`

### Build for Production

```bash
npm run build
```

---

## 🔐 Data & Privacy

- All data stored in **Firebase Firestore** under each user's authenticated UID
- No data stored locally except the 9 PM ritual check (`localStorage`)
- **Zero** analytics or third-party tracking scripts
- Auto-saves every state change with a 2-second debounce

---

## 💡 Design Principles for ADHD

1. **Reduce cognitive load** — every view shows the minimum necessary information
2. **Immediate feedback** — every action has a visible response: confetti, toast, candy drop
3. **Forgive, don't punish** — missed tasks roll over, deleted items go to recycle bin, streaks don't break
4. **Externalize memory** — Inbox, Brain Dump, Sticky Notes, Daily Routine all exist to get things out of your head
5. **Make it cozy** — warm colors, rounded corners, floating emojis, playful animations
6. **Separate planning from doing** — Focus Mode is for doing, Manager Mode is for planning
7. **Reward self-care** — completing your daily routine gives points
8. **Respect transitions** — Night Shift ritual helps wind down, one of the hardest things for ADHD brains

---

## 📁 File Structure

```
candyjar/
├── src/
│   ├── components/
│   │   ├── CandyJarPhysics.jsx    # Matter.js physics candy jar
│   │   ├── FocusMode.jsx          # Today's tasks (default view)
│   │   ├── ManagerMode.jsx        # Day/Week planner
│   │   ├── DailyView.jsx          # Daily self-care routine
│   │   ├── RitualModal.jsx        # Night Shift unwind ritual
│   │   ├── BrainDump.jsx          # Sticky notes board
│   │   ├── MemoryLane.jsx         # Journal timeline
│   │   ├── MoodGrid.jsx           # Year in Pixels mood tracker
│   │   ├── LongTermGoals.jsx      # Aspirations board
│   │   └── DeletedItems.jsx       # Recycle bin
│   ├── context/
│   │   └── GameContext.jsx        # All app state + actions
│   ├── styles/
│   │   ├── variables.css          # Design tokens
│   │   └── jar.css                # Candy jar CSS
│   └── firebase.js                # Firebase project config
├── .gitignore
├── vite.config.js
└── README.md
```

---

## 👩‍💻 Author

**Ashritha Abbabathula**  
[![GitHub](https://img.shields.io/badge/GitHub-Ashritha--Abbabathula-181717?style=flat&logo=github)](https://github.com/Ashritha-Abbabathula)

---

## 📄 License

This project is open source and available under the [MIT License](LICENSE).

---

<p align="center">Built with 🧡 for brains that work differently.</p>
