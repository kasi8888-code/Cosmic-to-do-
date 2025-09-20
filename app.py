from flask import Flask, render_template, jsonify, request
from flask_cors import CORS
import json
import os
from datetime import datetime

app = Flask(__name__)
CORS(app)

# File to store tasks
TASKS_FILE = 'web_tasks.json'

def load_tasks():
    """Load tasks from JSON file"""
    if not os.path.exists(TASKS_FILE):
        return []
    try:
        with open(TASKS_FILE, 'r') as f:
            return json.load(f)
    except (json.JSONDecodeError, FileNotFoundError):
        return []

def save_tasks(tasks):
    """Save tasks to JSON file"""
    try:
        with open(TASKS_FILE, 'w') as f:
            json.dump(tasks, f, indent=2)
        return True
    except Exception as e:
        print(f"Error saving tasks: {e}")
        return False

@app.route('/')
def index():
    """Serve the main todo app page"""
    return render_template('index.html')

@app.route('/api/tasks', methods=['GET'])
def get_tasks():
    """Get all tasks"""
    tasks = load_tasks()
    return jsonify({'success': True, 'tasks': tasks})

@app.route('/api/tasks', methods=['POST'])
def add_task():
    """Add a new task"""
    data = request.get_json()
    
    if not data or 'text' not in data:
        return jsonify({'success': False, 'error': 'Task text is required'}), 400
    
    tasks = load_tasks()
    
    # Generate new ID
    new_id = max([task.get('id', 0) for task in tasks], default=0) + 1
    
    new_task = {
        'id': new_id,
        'text': data['text'].strip(),
        'completed': False,
        'category': data.get('category', 'personal'),
        'priority': data.get('priority', 'medium'),
        'createdAt': datetime.now().isoformat(),
    }
    
    tasks.insert(0, new_task)  # Add to beginning
    
    if save_tasks(tasks):
        return jsonify({'success': True, 'task': new_task})
    else:
        return jsonify({'success': False, 'error': 'Failed to save task'}), 500

@app.route('/api/tasks/<int:task_id>', methods=['PUT'])
def update_task(task_id):
    """Update an existing task"""
    data = request.get_json()
    tasks = load_tasks()
    
    task = next((t for t in tasks if t['id'] == task_id), None)
    if not task:
        return jsonify({'success': False, 'error': 'Task not found'}), 404
    
    # Update task fields
    if 'text' in data:
        task['text'] = data['text'].strip()
    if 'completed' in data:
        task['completed'] = data['completed']
        if task['completed']:
            task['completedAt'] = datetime.now().isoformat()
        elif 'completedAt' in task:
            del task['completedAt']
    if 'category' in data:
        task['category'] = data['category']
    if 'priority' in data:
        task['priority'] = data['priority']
    
    task['updatedAt'] = datetime.now().isoformat()
    
    if save_tasks(tasks):
        return jsonify({'success': True, 'task': task})
    else:
        return jsonify({'success': False, 'error': 'Failed to update task'}), 500

@app.route('/api/tasks/<int:task_id>', methods=['DELETE'])
def delete_task(task_id):
    """Delete a task"""
    tasks = load_tasks()
    
    task = next((t for t in tasks if t['id'] == task_id), None)
    if not task:
        return jsonify({'success': False, 'error': 'Task not found'}), 404
    
    tasks = [t for t in tasks if t['id'] != task_id]
    
    if save_tasks(tasks):
        return jsonify({'success': True, 'message': 'Task deleted successfully'})
    else:
        return jsonify({'success': False, 'error': 'Failed to delete task'}), 500

@app.route('/api/stats', methods=['GET'])
def get_stats():
    """Get task statistics"""
    tasks = load_tasks()
    
    total = len(tasks)
    completed = len([t for t in tasks if t.get('completed', False)])
    pending = total - completed
    
    # Category breakdown
    categories = {}
    for task in tasks:
        cat = task.get('category', 'personal')
        categories[cat] = categories.get(cat, 0) + 1
    
    # Priority breakdown
    priorities = {}
    for task in tasks:
        priority = task.get('priority', 'medium')
        priorities[priority] = priorities.get(priority, 0) + 1
    
    return jsonify({
        'success': True,
        'stats': {
            'total': total,
            'completed': completed,
            'pending': pending,
            'completionRate': round((completed / total * 100) if total > 0 else 0, 1),
            'categories': categories,
            'priorities': priorities
        }
    })

@app.route('/api/export', methods=['GET'])
def export_tasks():
    """Export all tasks as JSON"""
    tasks = load_tasks()
    return jsonify({
        'success': True,
        'data': {
            'tasks': tasks,
            'exportedAt': datetime.now().isoformat(),
            'version': '1.0'
        }
    })

@app.route('/api/import', methods=['POST'])
def import_tasks():
    """Import tasks from JSON data"""
    data = request.get_json()
    
    if not data or 'tasks' not in data:
        return jsonify({'success': False, 'error': 'Invalid import data'}), 400
    
    try:
        imported_tasks = data['tasks']
        existing_tasks = load_tasks()
        
        # Merge tasks, avoiding duplicates
        existing_ids = {task['id'] for task in existing_tasks}
        max_id = max([task['id'] for task in existing_tasks], default=0)
        
        new_tasks = []
        for task in imported_tasks:
            if task.get('id') not in existing_ids:
                if 'id' not in task:
                    max_id += 1
                    task['id'] = max_id
                new_tasks.append(task)
        
        all_tasks = existing_tasks + new_tasks
        
        if save_tasks(all_tasks):
            return jsonify({
                'success': True,
                'message': f'Successfully imported {len(new_tasks)} tasks',
                'imported': len(new_tasks),
                'total': len(all_tasks)
            })
        else:
            return jsonify({'success': False, 'error': 'Failed to save imported tasks'}), 500
            
    except Exception as e:
        return jsonify({'success': False, 'error': f'Import failed: {str(e)}'}), 500

# Error handlers
@app.errorhandler(404)
def not_found(error):
    return jsonify({'success': False, 'error': 'Endpoint not found'}), 404

@app.errorhandler(500)
def internal_error(error):
    return jsonify({'success': False, 'error': 'Internal server error'}), 500

# Health check endpoint
@app.route('/health')
def health_check():
    return jsonify({
        'status': 'healthy',
        'timestamp': datetime.now().isoformat(),
        'version': '1.0.0'
    })

if __name__ == '__main__':
    print("🚀 Starting Cosmic Todo Server...")
    print("📱 Open http://localhost:5000 in your browser")
    print("⭐ Features:")
    print("   • Beautiful cosmic UI with animations")
    print("   • Dark/Light theme toggle")
    print("   • Local storage + server sync")
    print("   • Task categories and priorities")
    print("   • Drag & drop support")
    print("   • Keyboard shortcuts (Ctrl+K, Ctrl+D)")
    print("   • Sound effects and celebrations")
    print("   • Responsive design")
    print("   • Export/Import functionality")
    print("\n🌟 Press Ctrl+C to stop the server")
    print("-" * 50)
    
    app.run(debug=True, host='0.0.0.0', port=5000)