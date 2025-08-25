// Todo App JavaScript
class TodoApp {
    constructor() {
        this.tasks = [
            {
                id: "1",
                text: "Complete project documentation",
                completed: false,
                priority: "high",
                category: "work",
                dueDate: "2025-08-25",
                createdAt: "2025-08-20T12:00:00Z"
            },
            {
                id: "2", 
                text: "Buy groceries for the weekend",
                completed: true,
                priority: "medium",
                category: "personal",
                dueDate: null,
                createdAt: "2025-08-19T10:30:00Z"
            },
            {
                id: "3",
                text: "Call dentist for appointment",
                completed: false,
                priority: "medium",
                category: "health",
                dueDate: "2025-08-22",
                createdAt: "2025-08-18T14:15:00Z"
            }
        ];
        
        this.currentFilter = 'all';
        this.searchQuery = '';
        this.selectedTasks = new Set();
        this.draggedTask = null;
        this.editingTask = null;
        
        this.categories = ["work", "personal", "health", "finance", "learning"];
        this.priorities = [
            {value: "high", label: "High", color: "#ef4444"},
            {value: "medium", label: "Medium", color: "#f97316"}, 
            {value: "low", label: "Low", color: "#22c55e"}
        ];

        this.init();
    }

    init() {
        this.bindEvents();
        this.setupTheme();
        this.render();
        this.updateStats();
    }

    bindEvents() {
        // Add task events
        const taskInput = document.getElementById('taskInput');
        const addTaskBtn = document.getElementById('addTaskBtn');
        
        taskInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter' && taskInput.value.trim()) {
                this.addTask();
            }
        });
        
        addTaskBtn.addEventListener('click', () => {
            if (taskInput.value.trim()) {
                this.addTask();
            }
        });

        // Filter events
        document.querySelectorAll('.filter-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                this.setFilter(e.target.dataset.filter);
            });
        });

        // Search events
        const searchInput = document.getElementById('searchInput');
        searchInput.addEventListener('input', (e) => {
            this.searchQuery = e.target.value.toLowerCase();
            this.render();
        });

        // Bulk actions
        document.getElementById('selectAllBtn').addEventListener('click', () => {
            this.toggleSelectAll();
        });

        document.getElementById('deleteSelectedBtn').addEventListener('click', () => {
            this.deleteSelected();
        });

        document.getElementById('clearCompletedBtn').addEventListener('click', () => {
            this.clearCompleted();
        });

        // Theme toggle
        document.getElementById('themeToggle').addEventListener('click', () => {
            this.toggleTheme();
        });

        // Modal events
        document.getElementById('modalCancel').addEventListener('click', () => {
            this.hideModal();
        });

        document.getElementById('modalConfirm').addEventListener('click', () => {
            this.confirmAction();
        });

        // Click outside modal to close
        document.getElementById('confirmModal').addEventListener('click', (e) => {
            if (e.target.classList.contains('modal__backdrop')) {
                this.hideModal();
            }
        });

        // Keyboard shortcuts
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                this.cancelEdit();
                this.hideModal();
            }
        });
    }

    setupTheme() {
        const currentTheme = document.documentElement.getAttribute('data-color-scheme') || 'light';
        this.updateThemeIcon(currentTheme);
    }

    toggleTheme() {
        const currentTheme = document.documentElement.getAttribute('data-color-scheme');
        const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
        document.documentElement.setAttribute('data-color-scheme', newTheme);
        this.updateThemeIcon(newTheme);
    }

    updateThemeIcon(theme) {
        const icon = document.querySelector('.theme-toggle__icon');
        icon.textContent = theme === 'dark' ? '☀️' : '🌙';
    }

    generateId() {
        return Date.now().toString() + Math.random().toString(36).substr(2, 9);
    }

    addTask() {
        const input = document.getElementById('taskInput');
        const priority = document.getElementById('taskPriority').value;
        const category = document.getElementById('taskCategory').value;
        const dueDate = document.getElementById('taskDueDate').value;

        const newTask = {
            id: this.generateId(),
            text: input.value.trim(),
            completed: false,
            priority: priority,
            category: category,
            dueDate: dueDate || null,
            createdAt: new Date().toISOString()
        };

        this.tasks.unshift(newTask);
        
        // Reset form
        input.value = '';
        document.getElementById('taskPriority').value = 'medium';
        document.getElementById('taskCategory').value = 'personal';
        document.getElementById('taskDueDate').value = '';

        this.render();
        this.updateStats();
        input.focus();
    }

    deleteTask(taskId) {
        this.showModal(
            'Delete Task',
            'Are you sure you want to delete this task?',
            () => {
                this.tasks = this.tasks.filter(task => task.id !== taskId);
                this.selectedTasks.delete(taskId);
                this.render();
                this.updateStats();
            }
        );
    }

    toggleComplete(taskId) {
        const task = this.tasks.find(t => t.id === taskId);
        if (task) {
            task.completed = !task.completed;
            this.render();
            this.updateStats();
        }
    }

    editTask(taskId) {
        this.cancelEdit();
        this.editingTask = taskId;
        this.render();
        
        setTimeout(() => {
            const editInput = document.querySelector(`[data-task-id="${taskId}"] .task-edit-input`);
            if (editInput) {
                editInput.focus();
                editInput.select();
            }
        }, 0);
    }

    saveEdit(taskId, newText) {
        const task = this.tasks.find(t => t.id === taskId);
        if (task && newText.trim()) {
            task.text = newText.trim();
            this.editingTask = null;
            this.render();
        } else if (task) {
            // If empty text, just cancel edit
            this.editingTask = null;
            this.render();
        }
    }

    cancelEdit() {
        if (this.editingTask) {
            this.editingTask = null;
            this.render();
        }
    }

    setFilter(filter) {
        this.currentFilter = filter;
        document.querySelectorAll('.filter-btn').forEach(btn => {
            btn.classList.remove('active');
        });
        document.querySelector(`[data-filter="${filter}"]`).classList.add('active');
        this.render();
    }

    getFilteredTasks() {
        let filtered = this.tasks;

        // Apply search filter
        if (this.searchQuery) {
            filtered = filtered.filter(task => 
                task.text.toLowerCase().includes(this.searchQuery) ||
                task.category.toLowerCase().includes(this.searchQuery)
            );
        }

        // Apply status filter
        switch (this.currentFilter) {
            case 'active':
                filtered = filtered.filter(task => !task.completed);
                break;
            case 'completed':
                filtered = filtered.filter(task => task.completed);
                break;
            default:
                break;
        }

        return filtered;
    }

    toggleSelect(taskId) {
        if (this.selectedTasks.has(taskId)) {
            this.selectedTasks.delete(taskId);
        } else {
            this.selectedTasks.add(taskId);
        }
        this.updateBulkActions();
    }

    toggleSelectAll() {
        const filteredTasks = this.getFilteredTasks();
        const allSelected = filteredTasks.every(task => this.selectedTasks.has(task.id));
        
        if (allSelected) {
            filteredTasks.forEach(task => this.selectedTasks.delete(task.id));
        } else {
            filteredTasks.forEach(task => this.selectedTasks.add(task.id));
        }
        
        this.render();
        this.updateBulkActions();
    }

    deleteSelected() {
        if (this.selectedTasks.size === 0) return;
        
        this.showModal(
            'Delete Selected Tasks',
            `Are you sure you want to delete ${this.selectedTasks.size} selected task(s)?`,
            () => {
                this.tasks = this.tasks.filter(task => !this.selectedTasks.has(task.id));
                this.selectedTasks.clear();
                this.render();
                this.updateStats();
                this.updateBulkActions();
            }
        );
    }

    clearCompleted() {
        const completedCount = this.tasks.filter(task => task.completed).length;
        if (completedCount === 0) return;

        this.showModal(
            'Clear Completed Tasks',
            `Are you sure you want to delete ${completedCount} completed task(s)?`,
            () => {
                this.tasks = this.tasks.filter(task => !task.completed);
                this.selectedTasks.clear();
                this.render();
                this.updateStats();
            }
        );
    }

    updateBulkActions() {
        const deleteSelectedBtn = document.getElementById('deleteSelectedBtn');
        const selectAllBtn = document.getElementById('selectAllBtn');
        
        if (this.selectedTasks.size > 0) {
            deleteSelectedBtn.style.display = 'block';
            selectAllBtn.textContent = 'Deselect All';
        } else {
            deleteSelectedBtn.style.display = 'none';
            selectAllBtn.textContent = 'Select All';
        }
    }

    updateStats() {
        const activeTasks = this.tasks.filter(task => !task.completed).length;
        const completedTasks = this.tasks.filter(task => task.completed).length;
        
        document.getElementById('taskCount').textContent = 
            `${activeTasks} task${activeTasks !== 1 ? 's' : ''} remaining`;
        document.getElementById('completedCount').textContent = 
            `${completedTasks} completed`;

        const clearBtn = document.getElementById('clearCompletedBtn');
        clearBtn.style.display = completedTasks > 0 ? 'block' : 'none';
    }

    formatDate(dateString) {
        if (!dateString) return '';
        
        const date = new Date(dateString);
        const today = new Date();
        const diffTime = date.getTime() - today.getTime();
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        
        if (diffDays < 0) {
            return `Overdue`;
        } else if (diffDays === 0) {
            return 'Today';
        } else if (diffDays === 1) {
            return 'Tomorrow';
        } else {
            return date.toLocaleDateString();
        }
    }

    isOverdue(dateString) {
        if (!dateString) return false;
        const date = new Date(dateString);
        const today = new Date();
        return date.getTime() < today.getTime();
    }

    createTaskElement(task) {
        const template = document.getElementById('taskTemplate');
        const taskElement = template.content.cloneNode(true);
        const taskItem = taskElement.querySelector('.task-item');
        
        taskItem.setAttribute('data-task-id', task.id);
        taskItem.draggable = true;

        // Set task content
        const taskText = taskElement.querySelector('.task-text');
        const editInput = taskElement.querySelector('.task-edit-input');
        const selectCheckbox = taskElement.querySelector('.task-select');
        const completeCheckbox = taskElement.querySelector('.task-complete');
        const priorityElement = taskElement.querySelector('.task-priority');
        const categoryElement = taskElement.querySelector('.task-category');
        const dueDateElement = taskElement.querySelector('.task-due-date');

        taskText.textContent = task.text;
        selectCheckbox.checked = this.selectedTasks.has(task.id);
        completeCheckbox.checked = task.completed;

        // Set priority
        priorityElement.textContent = task.priority.charAt(0).toUpperCase() + task.priority.slice(1);
        priorityElement.className = `task-priority ${task.priority}`;

        // Set category
        categoryElement.textContent = task.category.charAt(0).toUpperCase() + task.category.slice(1);

        // Set due date
        if (task.dueDate) {
            const formattedDate = this.formatDate(task.dueDate);
            dueDateElement.textContent = formattedDate;
            if (this.isOverdue(task.dueDate)) {
                dueDateElement.classList.add('overdue');
            }
        } else {
            dueDateElement.style.display = 'none';
        }

        // Handle editing state
        if (this.editingTask === task.id) {
            taskText.style.display = 'none';
            editInput.style.display = 'block';
            editInput.value = task.text; // Set the current task text for editing
        } else {
            taskText.style.display = 'block';
            editInput.style.display = 'none';
        }

        // Add completion state
        if (task.completed) {
            taskItem.classList.add('completed');
        }

        // Event listeners
        selectCheckbox.addEventListener('change', () => {
            this.toggleSelect(task.id);
        });

        completeCheckbox.addEventListener('change', () => {
            this.toggleComplete(task.id);
        });

        taskText.addEventListener('dblclick', () => {
            this.editTask(task.id);
        });

        editInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                this.saveEdit(task.id, editInput.value);
            }
        });

        editInput.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                this.cancelEdit();
            }
        });

        editInput.addEventListener('blur', () => {
            // Only save if we're still editing this task (prevents race conditions)
            if (this.editingTask === task.id) {
                this.saveEdit(task.id, editInput.value);
            }
        });

        // Action buttons
        const editBtn = taskElement.querySelector('.edit-task');
        const deleteBtn = taskElement.querySelector('.delete-task');

        editBtn.addEventListener('click', () => {
            this.editTask(task.id);
        });

        deleteBtn.addEventListener('click', () => {
            this.deleteTask(task.id);
        });

        // Drag and drop
        taskItem.addEventListener('dragstart', (e) => {
            this.draggedTask = task.id;
            taskItem.classList.add('dragging');
            e.dataTransfer.effectAllowed = 'move';
        });

        taskItem.addEventListener('dragend', () => {
            taskItem.classList.remove('dragging');
            this.draggedTask = null;
        });

        taskItem.addEventListener('dragover', (e) => {
            e.preventDefault();
            e.dataTransfer.dropEffect = 'move';
        });

        taskItem.addEventListener('drop', (e) => {
            e.preventDefault();
            if (this.draggedTask && this.draggedTask !== task.id) {
                this.reorderTasks(this.draggedTask, task.id);
            }
        });

        return taskElement;
    }

    reorderTasks(draggedTaskId, targetTaskId) {
        const draggedIndex = this.tasks.findIndex(t => t.id === draggedTaskId);
        const targetIndex = this.tasks.findIndex(t => t.id === targetTaskId);
        
        if (draggedIndex > -1 && targetIndex > -1) {
            const draggedTask = this.tasks.splice(draggedIndex, 1)[0];
            this.tasks.splice(targetIndex, 0, draggedTask);
            this.render();
        }
    }

    render() {
        const taskList = document.getElementById('taskList');
        const emptyState = document.getElementById('emptyState');
        const filteredTasks = this.getFilteredTasks();

        // Clear current tasks
        taskList.innerHTML = '';

        if (filteredTasks.length === 0) {
            emptyState.classList.remove('hidden');
            if (this.searchQuery) {
                emptyState.querySelector('h3').textContent = 'No tasks found';
                emptyState.querySelector('p').textContent = 'Try adjusting your search or filter.';
            } else {
                emptyState.querySelector('h3').textContent = 'No tasks yet';
                emptyState.querySelector('p').textContent = 'Add your first task above to get started!';
            }
        } else {
            emptyState.classList.add('hidden');
            
            filteredTasks.forEach(task => {
                const taskElement = this.createTaskElement(task);
                taskList.appendChild(taskElement);
            });
        }

        this.updateBulkActions();
    }

    showModal(title, message, onConfirm) {
        const modal = document.getElementById('confirmModal');
        const modalTitle = document.getElementById('modalTitle');
        const modalMessage = document.getElementById('modalMessage');
        
        modalTitle.textContent = title;
        modalMessage.textContent = message;
        modal.classList.remove('hidden');
        
        this.modalConfirmCallback = onConfirm;
    }

    hideModal() {
        document.getElementById('confirmModal').classList.add('hidden');
        this.modalConfirmCallback = null;
    }

    confirmAction() {
        if (this.modalConfirmCallback) {
            this.modalConfirmCallback();
        }
        this.hideModal();
    }
}

// Initialize the app when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    new TodoApp();
});