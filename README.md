# BigQuery Release Notes Explorer

A visually stunning, responsive single-page web application (SPA) built using **Python Flask** and **plain vanilla HTML, CSS, and JS**. It fetches the latest Google Cloud BigQuery release notes directly from the official RSS/ATOM feed, structures the updates, and enables you to draft and publish optimized tweets about them.

## 🚀 Features

- **Live RSS Syncing**: Pulls and parses release notes dynamically from the Google Cloud BigQuery release feed.
- **Dynamic Categorization & Filtering**: Organizes notes automatically into colored tags based on type (e.g., *Feature*, *Changed*, *Announcement*, *Issue*, *Deprecation*). Click chips to filter the list instantly.
- **Fast Local Search**: Instantly find specific updates by searching keywords in dates, types, or descriptions.
- **Micro-animations & Dark Mode**: A premium, responsive glassmorphic dark theme using the *Outfit* typeface from Google Fonts, complete with visual hover feedback, loading skeletons, and rotation transitions.
- **Smart Tweet Composer**: 
  - Generates pre-populated tweet drafts.
  - Auto-truncates description details to guarantee the complete message fits within the 280-character limit.
  - Features an in-app interactive editor with a live character count, warning indicators, and validation controls before redirecting to X/Twitter web intent.

---

## 🛠️ Technology Stack

- **Backend**: Python 3.12, Flask
- **Frontend**: Vanilla HTML5, Vanilla CSS3 (Custom Variables, Backdrop Blur), Vanilla ES6 JavaScript
- **API Feed Source**: `https://docs.cloud.google.com/feeds/bigquery-release-notes.xml`

---

## 💻 Getting Started

### Prerequisites

Make sure you have **Python 3.12+** installed.

### Installation

1. **Clone the repository**:
   ```bash
   git clone https://github.com/palakk-48/My-event-talks-app.git
   cd My-event-talks-app
   ```

2. **Install dependencies**:
   ```bash
   pip install flask
   ```

3. **Run the application**:
   ```bash
   python app.py
   ```

4. **Access in browser**:
   Open [http://127.0.0.1:5000](http://127.0.0.1:5000) in your web browser.

---

## 📂 Project Structure

```text
My-event-talks-app/
├── app.py                  # Flask server and ATOM Feed parsing engine
├── templates/
│   └── index.html          # Structure of the SPA and Tweet modal
├── static/
│   ├── css/
│   │   └── style.css       # Custom Glassmorphic CSS styling
│   └── js/
│       └── script.js       # Client side API handler, search/filter, and Tweet modal logic
└── .gitignore              # Ignored files (caches, venvs, envs, logs)
```

---

## 📝 License

This project is open-source and available under the [MIT License](LICENSE).
