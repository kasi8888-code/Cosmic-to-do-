// Cosmic Todo - Interactive JavaScript
class CosmicTodo {
    constructor() {
        this.tasks = this.loadTasks();
        this.currentFilter = 'all';
        this.taskIdCounter = this.getNextId();
        this.animationIntervals = new Map(); // Track animation intervals
        
        this.initializeElements();
        this.attachEventListeners();
        this.initializeParticles();
        this.renderTasks();
        this.updateStats();
        this.loadTheme();
    }

    initializeElements() {
        this.taskInput = document.getElementById('taskInput');
        this.addTaskBtn = document.getElementById('addTaskBtn');
        this.taskList = document.getElementById('taskList');
        this.emptyState = document.getElementById('emptyState');
        this.themeToggle = document.getElementById('themeToggle');
        this.floatingBtn = document.getElementById('floatingBtn');
        this.categoryBtns = document.querySelectorAll('.category-btn');
        this.completeSound = document.getElementById('completeSound');
        
        // Stats elements
        this.totalTasksEl = document.getElementById('totalTasks');
        this.completedTasksEl = document.getElementById('completedTasks');
        this.pendingTasksEl = document.getElementById('pendingTasks');
        
        // Initialize stats display to 0
        if (this.totalTasksEl) this.totalTasksEl.textContent = '0';
        if (this.completedTasksEl) this.completedTasksEl.textContent = '0';
        if (this.pendingTasksEl) this.pendingTasksEl.textContent = '0';
    }

    attachEventListeners() {
        // Add task
        this.addTaskBtn.addEventListener('click', () => this.addTask());
        this.taskInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') this.addTask();
        });

        // Theme toggle
        this.themeToggle.addEventListener('click', () => this.toggleTheme());

        // Floating button
        this.floatingBtn.addEventListener('click', () => {
            this.taskInput.focus();
            this.taskInput.scrollIntoView({ behavior: 'smooth' });
        });

        // Category filters
        this.categoryBtns.forEach(btn => {
            btn.addEventListener('click', () => this.setFilter(btn.dataset.category));
        });

        // Keyboard shortcuts
        document.addEventListener('keydown', (e) => {
            if (e.ctrlKey || e.metaKey) {
                switch(e.key) {
                    case 'k':
                        e.preventDefault();
                        this.taskInput.focus();
                        break;
                    case 'd':
                        e.preventDefault();
                        this.toggleTheme();
                        break;
                }
            }
        });

        // Cleanup on page unload
        window.addEventListener('beforeunload', () => {
            this.cleanup();
        });
    }

    cleanup() {
        // Clear all animation intervals
        this.animationIntervals.forEach((interval) => {
            clearInterval(interval);
        });
        this.animationIntervals.clear();
        
        // Clear any pending timeouts
        if (this.statsTimeout) {
            clearTimeout(this.statsTimeout);
        }
    }

    addTask() {
        const text = this.taskInput.value.trim();
        if (!text || this.adding) return;
        
        this.adding = true;

        const task = {
            id: this.taskIdCounter++,
            text: text,
            completed: false,
            category: this.getTaskCategory(text),
            createdAt: new Date().toISOString(),
            priority: this.getTaskPriority(text)
        };

        this.tasks.unshift(task);
        this.saveTasks();
        this.renderTasks();
        
        // Debounce stats update
        clearTimeout(this.statsTimeout);
        this.statsTimeout = setTimeout(() => {
            this.updateStats();
        }, 100);
        
        // Clear input with animation
        this.taskInput.value = '';
        this.taskInput.style.transform = 'scale(1.05)';
        setTimeout(() => {
            this.taskInput.style.transform = 'scale(1)';
        }, 200);

        // Show success feedback
        this.showNotification('Task launched successfully! 🚀', 'success');
        
        // Reset add lock
        setTimeout(() => {
            this.adding = false;
        }, 500);
    }

    getTaskCategory(text) {
        const lowerText = text.toLowerCase();
        if (lowerText.includes('work') || lowerText.includes('meeting') || lowerText.includes('project')) return 'work';
        if (lowerText.includes('urgent') || lowerText.includes('important') || lowerText.includes('asap')) return 'urgent';
        if (lowerText.includes('personal') || lowerText.includes('home') || lowerText.includes('family')) return 'personal';
        return 'personal';
    }

    getTaskPriority(text) {
        const lowerText = text.toLowerCase();
        if (lowerText.includes('urgent') || lowerText.includes('important') || lowerText.includes('critical')) return 'high';
        if (lowerText.includes('later') || lowerText.includes('someday') || lowerText.includes('maybe')) return 'low';
        return 'medium';
    }

    toggleTask(id) {
        const task = this.tasks.find(t => t.id === id);
        if (!task) return;

        // Prevent rapid toggles
        if (task.toggling) return;
        task.toggling = true;

        task.completed = !task.completed;
        
        if (task.completed) {
            task.completedAt = new Date().toISOString();
            this.playCompleteSound();
            this.showNotification('Mission accomplished! ✨', 'success');
            this.createCelebrationEffect();
        } else {
            delete task.completedAt;
        }

        this.saveTasks();
        this.renderTasks();
        
        // Debounce stats update
        clearTimeout(this.statsTimeout);
        this.statsTimeout = setTimeout(() => {
            this.updateStats();
        }, 100);
        
        // Reset toggle lock
        setTimeout(() => {
            delete task.toggling;
        }, 300);
    }

    deleteTask(id) {
        const task = this.tasks.find(t => t.id === id);
        if (!task || task.deleting) return;
        
        task.deleting = true;
        const taskElement = document.querySelector(`[data-task-id="${id}"]`);
        
        if (taskElement) {
            taskElement.style.transform = 'translateX(-100%)';
            taskElement.style.opacity = '0';
            
            setTimeout(() => {
                this.tasks = this.tasks.filter(t => t.id !== id);
                this.saveTasks();
                this.renderTasks();
                
                // Debounce stats update
                clearTimeout(this.statsTimeout);
                this.statsTimeout = setTimeout(() => {
                    this.updateStats();
                }, 100);
                
                this.showNotification('Task deleted', 'info');
            }, 300);
        }
    }

    editTask(id) {
        const task = this.tasks.find(t => t.id === id);
        if (!task) return;

        const newText = prompt('Edit your cosmic mission:', task.text);
        if (newText && newText.trim() !== '') {
            task.text = newText.trim();
            task.category = this.getTaskCategory(newText);
            task.priority = this.getTaskPriority(newText);
            this.saveTasks();
            this.renderTasks();
            this.showNotification('Task updated successfully! 📝', 'success');
        }
    }

    setFilter(category) {
        this.currentFilter = category;
        
        // Update active category button
        this.categoryBtns.forEach(btn => {
            btn.classList.toggle('active', btn.dataset.category === category);
        });
        
        this.renderTasks();
    }

    getFilteredTasks() {
        if (this.currentFilter === 'all') return this.tasks;
        return this.tasks.filter(task => task.category === this.currentFilter);
    }

    renderTasks() {
        const filteredTasks = this.getFilteredTasks();
        
        if (filteredTasks.length === 0) {
            this.taskList.innerHTML = '';
            this.emptyState.style.display = 'block';
            return;
        }

        this.emptyState.style.display = 'none';
        
        this.taskList.innerHTML = filteredTasks.map(task => this.createTaskElement(task)).join('');
        
        // Add event listeners to task elements
        this.taskList.querySelectorAll('.task-item').forEach((item, index) => {
            item.addEventListener('animationend', () => {
                item.classList.remove('fade-in', 'slide-in', 'bounce-in');
            });
            
            // Stagger animation
            setTimeout(() => {
                item.classList.add('fade-in');
            }, index * 100);
        });
    }

    createTaskElement(task) {
        const timeAgo = this.getTimeAgo(task.createdAt);
        const priorityClass = task.priority === 'high' ? 'priority-high' : task.priority === 'low' ? 'priority-low' : '';
        
        return `
            <div class="task-item ${task.completed ? 'completed' : ''} ${priorityClass}" data-task-id="${task.id}" draggable="true">
                <div class="task-checkbox ${task.completed ? 'checked' : ''}" onclick="cosmicTodo.toggleTask(${task.id})">
                    <i class="fas fa-check"></i>
                </div>
                <div class="task-content">
                    <div class="task-text">${this.escapeHtml(task.text)}</div>
                    <div class="task-meta">
                        <span class="task-category">${task.category}</span>
                        <span class="task-time">${timeAgo}</span>
                        ${task.priority === 'high' ? '<span class="priority-badge">🔥</span>' : ''}
                    </div>
                </div>
                <div class="task-actions">
                    <button class="action-btn edit-btn" onclick="cosmicTodo.editTask(${task.id})" title="Edit task">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button class="action-btn delete-btn" onclick="cosmicTodo.deleteTask(${task.id})" title="Delete task">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </div>
        `;
    }

    updateStats() {
        const total = this.tasks.length;
        const completed = this.tasks.filter(t => t.completed).length;
        const pending = total - completed;

        // Ensure values are non-negative
        const safeTotal = Math.max(0, total);
        const safeCompleted = Math.max(0, completed);
        const safePending = Math.max(0, pending);

        this.animateNumber(this.totalTasksEl, safeTotal);
        this.animateNumber(this.completedTasksEl, safeCompleted);
        this.animateNumber(this.pendingTasksEl, safePending);
    }

    animateNumber(element, newValue) {
        if (!element) return;
        
        // Clear any existing animation for this element
        const elementId = element.id || element.className;
        if (this.animationIntervals.has(elementId)) {
            clearInterval(this.animationIntervals.get(elementId));
            this.animationIntervals.delete(elementId);
        }

        const currentValue = parseInt(element.textContent) || 0;
        
        // If values are the same, no animation needed
        if (currentValue === newValue) return;
        
        const increment = newValue > currentValue ? 1 : -1;
        let current = currentValue;
        const maxSteps = Math.abs(newValue - currentValue);
        let steps = 0;

        const animation = setInterval(() => {
            current += increment;
            steps++;
            
            // Safety bounds
            if (increment > 0 && current > newValue) current = newValue;
            if (increment < 0 && current < newValue) current = newValue;
            if (current < 0) current = 0; // Never go negative
            
            element.textContent = current;
            
            // Stop conditions
            if (current === newValue || steps >= maxSteps || steps > 100) {
                clearInterval(animation);
                this.animationIntervals.delete(elementId);
                
                // Final value check
                element.textContent = Math.max(0, newValue);
                
                // Success pulse effect
                if (newValue > currentValue && newValue > 0) {
                    element.parentElement.classList.add('success-pulse');
                    setTimeout(() => {
                        element.parentElement.classList.remove('success-pulse');
                    }, 600);
                }
            }
        }, 30); // Faster animation
        
        // Store the interval
        this.animationIntervals.set(elementId, animation);
    }

    toggleTheme() {
        const currentTheme = document.documentElement.getAttribute('data-theme');
        const newTheme = currentTheme === 'light' ? 'dark' : 'light';
        
        document.documentElement.setAttribute('data-theme', newTheme);
        localStorage.setItem('theme', newTheme);
        
        // Update theme toggle icon
        const icon = this.themeToggle.querySelector('i');
        icon.className = newTheme === 'light' ? 'fas fa-sun' : 'fas fa-moon';
        
        // Add transition effect
        document.body.style.transition = 'all 0.3s ease';
        setTimeout(() => {
            document.body.style.transition = '';
        }, 300);
    }

    loadTheme() {
        const savedTheme = localStorage.getItem('theme') || 'dark';
        document.documentElement.setAttribute('data-theme', savedTheme);
        
        const icon = this.themeToggle.querySelector('i');
        icon.className = savedTheme === 'light' ? 'fas fa-sun' : 'fas fa-moon';
    }

    playCompleteSound() {
        try {
            this.completeSound.currentTime = 0;
            this.completeSound.play().catch(() => {
                // Fallback: create beep sound
                const audioContext = new (window.AudioContext || window.webkitAudioContext)();
                const oscillator = audioContext.createOscillator();
                const gainNode = audioContext.createGain();
                
                oscillator.connect(gainNode);
                gainNode.connect(audioContext.destination);
                
                oscillator.frequency.value = 800;
                gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
                gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.5);
                
                oscillator.start(audioContext.currentTime);
                oscillator.stop(audioContext.currentTime + 0.5);
            });
        } catch (e) {
            console.log('Audio not supported');
        }
    }

    createCelebrationEffect() {
        const colors = ['#FFD93D', '#6BCF7F', '#4D96FF', '#FF6B6B', '#9C88FF'];
        
        for (let i = 0; i < 15; i++) {
            setTimeout(() => {
                this.createConfetti(colors[Math.floor(Math.random() * colors.length)]);
            }, i * 100);
        }
    }

    createConfetti(color) {
        const confetti = document.createElement('div');
        confetti.style.cssText = `
            position: fixed;
            width: 10px;
            height: 10px;
            background: ${color};
            top: 20%;
            left: ${Math.random() * 100}%;
            border-radius: 50%;
            pointer-events: none;
            z-index: 9999;
            animation: confettiFall 3s ease-out forwards;
        `;
        
        document.body.appendChild(confetti);
        
        setTimeout(() => {
            confetti.remove();
        }, 3000);
    }

    showNotification(message, type = 'info') {
        const notification = document.createElement('div');
        notification.className = `notification notification-${type}`;
        notification.textContent = message;
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: ${type === 'success' ? '#00B894' : type === 'error' ? '#E17055' : '#6C5CE7'};
            color: white;
            padding: 1rem 1.5rem;
            border-radius: 10px;
            box-shadow: 0 10px 30px rgba(0,0,0,0.3);
            z-index: 10000;
            transform: translateX(100%);
            transition: transform 0.3s ease;
        `;
        
        document.body.appendChild(notification);
        
        setTimeout(() => {
            notification.style.transform = 'translateX(0)';
        }, 100);
        
        setTimeout(() => {
            notification.style.transform = 'translateX(100%)';
            setTimeout(() => {
                notification.remove();
            }, 300);
        }, 3000);
    }

    initializeParticles() {
        const canvas = document.getElementById('particleCanvas');
        const ctx = canvas.getContext('2d');
        
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
        
        const particles = [];
        const particleCount = 50;
        
        class Particle {
            constructor() {
                this.x = Math.random() * canvas.width;
                this.y = Math.random() * canvas.height;
                this.vx = (Math.random() - 0.5) * 0.5;
                this.vy = (Math.random() - 0.5) * 0.5;
                this.size = Math.random() * 2 + 1;
                this.opacity = Math.random() * 0.5 + 0.2;
            }
            
            update() {
                this.x += this.vx;
                this.y += this.vy;
                
                if (this.x < 0 || this.x > canvas.width) this.vx *= -1;
                if (this.y < 0 || this.y > canvas.height) this.vy *= -1;
            }
            
            draw() {
                ctx.globalAlpha = this.opacity;
                ctx.fillStyle = '#6C5CE7';
                ctx.beginPath();
                ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
                ctx.fill();
            }
        }
        
        for (let i = 0; i < particleCount; i++) {
            particles.push(new Particle());
        }
        
        const animate = () => {
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            
            particles.forEach(particle => {
                particle.update();
                particle.draw();
            });
            
            requestAnimationFrame(animate);
        };
        
        animate();
        
        window.addEventListener('resize', () => {
            canvas.width = window.innerWidth;
            canvas.height = window.innerHeight;
        });
    }

    // Utility methods
    getTimeAgo(dateString) {
        const now = new Date();
        const date = new Date(dateString);
        const diffInSeconds = Math.floor((now - date) / 1000);
        
        if (diffInSeconds < 60) return 'just now';
        if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)}m ago`;
        if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)}h ago`;
        return `${Math.floor(diffInSeconds / 86400)}d ago`;
    }

    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    getNextId() {
        return this.tasks.length > 0 ? Math.max(...this.tasks.map(t => t.id)) + 1 : 1;
    }

    loadTasks() {
        try {
            const stored = localStorage.getItem('cosmicTasks');
            return stored ? JSON.parse(stored) : [];
        } catch (e) {
            console.error('Error loading tasks:', e);
            return [];
        }
    }

    saveTasks() {
        try {
            localStorage.setItem('cosmicTasks', JSON.stringify(this.tasks));
        } catch (e) {
            console.error('Error saving tasks:', e);
            this.showNotification('Failed to save tasks', 'error');
        }
    }
}

// CSS for confetti animation
const style = document.createElement('style');
style.textContent = `
    @keyframes confettiFall {
        to {
            transform: translateY(100vh) rotate(720deg);
            opacity: 0;
        }
    }
    
    .priority-high {
        border-left: 4px solid #E17055 !important;
    }
    
    .priority-badge {
        font-size: 0.8rem;
        margin-left: 0.5rem;
    }
`;
document.head.appendChild(style);

// Initialize the app
let cosmicTodo;
document.addEventListener('DOMContentLoaded', () => {
    cosmicTodo = new CosmicTodo();
    
    // Add some demo tasks for first-time users
    if (cosmicTodo.tasks.length === 0) {
        const demoTasks = [
            { text: "Welcome to Cosmic Todo! Edit or delete this task to get started 🚀", category: "personal" },
            { text: "Add your first real task using the input above ⭐", category: "work" },
            { text: "Try the different categories and themes! 🌙", category: "personal" }
        ];
        
        demoTasks.forEach((demo, index) => {
            setTimeout(() => {
                const task = {
                    id: cosmicTodo.taskIdCounter++,
                    text: demo.text,
                    completed: false,
                    category: demo.category,
                    createdAt: new Date().toISOString(),
                    priority: 'medium'
                };
                cosmicTodo.tasks.push(task);
                cosmicTodo.saveTasks();
                cosmicTodo.renderTasks();
                cosmicTodo.updateStats();
            }, index * 1000);
        });
    }
});

// Service Worker registration for offline support
if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        navigator.serviceWorker.register('/sw.js')
            .then(registration => {
                console.log('SW registered: ', registration);
            })
            .catch(registrationError => {
                console.log('SW registration failed: ', registrationError);
            });
    });
}