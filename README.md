# 🚀 Cosmic Todo - Extraordinary Task Manager

A beautiful, feature-rich web-based todo application with an extraordinary cosmic UI design. Built with Python Flask backend and vanilla JavaScript frontend.

## ✨ Features

- **🌟 Beautiful Cosmic UI**: Stunning space-themed design with animations and particle effects
- **🌙 Dark/Light Themes**: Toggle between dark and light modes
- **📱 Responsive Design**: Works perfectly on desktop, tablet, and mobile
- **🎯 Smart Categories**: Auto-categorization of tasks (Work, Personal, Urgent)
- **⚡ Priority System**: High, medium, and low priority tasks
- **🔊 Sound Effects**: Audio feedback for task completion
- **🎉 Celebrations**: Confetti animations when tasks are completed
- **💾 Dual Storage**: Local storage + server synchronization
- **⌨️ Keyboard Shortcuts**: 
  - `Ctrl+K` - Focus task input
  - `Ctrl+D` - Toggle theme
- **📊 Statistics Dashboard**: Track your productivity
- **🔄 Export/Import**: Backup and restore your tasks
- **✨ Smooth Animations**: Beautiful transitions and micro-interactions

## 🛠️ Installation & Setup

1. **Clone or download the project**
2. **Install dependencies**:
   ```bash
   pip install flask flask-cors
   ```

## 🚀 Usage

### Web Application (Recommended)
```bash
python app.py
```
Then open http://localhost:5000 in your browser

### Command Line Version
```bash
python todo.py
```

## 🎮 How to Use

1. **Adding Tasks**: Type in the input field and click "Launch Task" or press Enter
2. **Completing Tasks**: Click the circular checkbox next to any task
3. **Editing Tasks**: Click the edit icon (appears on hover)
4. **Deleting Tasks**: Click the delete icon (appears on hover)
5. **Filtering**: Use category buttons to filter tasks
6. **Theme Toggle**: Click the moon/sun icon to switch themes

## 🎯 Auto-Categorization

Tasks are automatically categorized based on keywords:
- **Work**: Contains "work", "meeting", "project"
- **Urgent**: Contains "urgent", "important", "asap"  
- **Personal**: Contains "personal", "home", "family" (default)

## 🔧 Project Structure

```
cosmic-todo/
├── app.py              # Flask web server
├── todo.py            # Command-line version
├── templates/
│   └── index.html     # Main HTML template
├── static/
│   ├── style.css      # Cosmic UI styles
│   └── script.js      # Interactive functionality
├── tasks.json         # CLI tasks storage
├── web_tasks.json     # Web app tasks storage
└── README.md          # This file
```

## 🌟 Technical Highlights

- **Frontend**: Vanilla JavaScript with advanced animations
- **Backend**: Python Flask with REST API
- **Storage**: JSON files + localStorage
- **UI Framework**: Custom CSS with CSS Grid and Flexbox
- **Animations**: CSS animations with JavaScript orchestration
- **Responsive**: Mobile-first design approach

## 🚀 Coming Soon

- [ ] Task due dates and reminders
- [ ] Collaboration features
- [ ] Advanced filtering and search
- [ ] Task templates
- [ ] Productivity analytics
- [ ] Mobile app

---

Made with ❤️ and ✨ cosmic energy!
