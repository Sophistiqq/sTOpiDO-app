<script lang="ts">
  import {
    Plus,
    Trash2,
    CircleCheckBig,
    Pencil,
    ArrowLeft,
    Sun,
    Moon,
  } from "lucide-svelte";
  import { fade } from "svelte/transition";
  import { flip } from "svelte/animate";
  import { TodoItem, Folder } from "./types.svelte";
  import { showToast } from "./toast-store";

  let {
    folder,
    darkMode,
    onBack,
    onToggleTheme,
    onDeleteFolder,
    onEditFolder
  }: {
    folder: Folder;
    darkMode: boolean;
    onBack: () => void;
    onToggleTheme: () => void;
    onDeleteFolder: () => void;
    onEditFolder: () => void;
  } = $props();

  const priorities = [
    { value: 0, label: "Low", color: "#22c55e" },
    { value: 1, label: "Medium", color: "#f97316" },
    { value: 2, label: "High", color: "#ef4444" },
  ];

  let filter = $state<"all" | "active" | "completed">("all");
  let newTodo = $state("");
  let newTodoPriority = $state(0);
  let newTodoDueDate = $state<Date | null>(null);

  function addTodo(text: string, priority: number, dueDate: Date | null) {
    if (text.trim()) {
      const todo = new TodoItem(text.trim(), priority);
      todo.dueDate = dueDate;
      folder.todos.push(todo);
      newTodo = "";
      newTodoDueDate = null;
      showToast("Task added");
    }
  }

  function deleteTodo(id: number) {
    folder.todos = folder.todos.filter((t) => t.id !== id);
    showToast("Task deleted");
  }

  function toggleTodo(id: number) {
    const todo = folder.todos.find((t) => t.id === id);
    if (todo) {
      todo.toggle();
      showToast(todo.completed ? "Task completed" : "Task uncompleted");
    }
  }

  function handleSaveEdit(todo: TodoItem) {
    if (todo.saveEdit()) {
      showToast("Task updated");
    }
  }

  function clearCompleted() {
    folder.todos = folder.todos.filter((t) => !t.completed);
    showToast("Cleared completed tasks");
  }

  const filteredTodos = $derived.by(() => {
    const sorted = folder.todos.slice().sort((a, b) => {
      if (a.priority !== b.priority) return b.priority - a.priority;
      if (a.dueDate && b.dueDate)
        return a.dueDate.getTime() - b.dueDate.getTime();
      if (a.dueDate) return -1;
      if (b.dueDate) return 1;
      return 0;
    });

    switch (filter) {
      case "active":
        return sorted.filter((t) => !t.completed);
      case "completed":
        return sorted.filter((t) => t.completed);
      default:
        return sorted;
    }
  });

  const stats = $derived({
    total: folder.todos.length,
    completed: folder.todos.filter((t) => t.completed).length,
    get active() {
      return this.total - this.completed;
    },
  });

  const hasCompletedTodos = $derived(folder.todos.some((t) => t.completed));

  function handleSubmit(e: Event) {
    e.preventDefault();
    addTodo(newTodo, newTodoPriority, newTodoDueDate);
  }

  function formatDueDate(date: Date) {
    if (!date) return "";
    return new Intl.DateTimeFormat("en-US", {
      month: "short",
      day: "numeric",
    }).format(date);
  }

  function handleKeydown(e: KeyboardEvent) {
    if (e.key === "Enter") handleSubmit(e);
  }
</script>

<div class="app">
  <div class="header card">
    <button class="back-btn" onclick={onBack}>
      <ArrowLeft size={20} />
    </button>
    <div class="header-main">
      {#if folder.editing}
        <input
          class="folder-edit-input"
          bind:value={folder.editText}
          onkeydown={(e) => {
            if (e.key === 'Enter') onEditFolder();
            if (e.key === 'Escape') folder.cancelEdit();
          }}
          onblur={onEditFolder}
        />
      {:else}
        <h1>{folder.name}</h1>
      {/if}
      <div class="stats">
        {stats.active} active • {stats.completed} completed
      </div>
    </div>
    <div class="header-actions">
      <button class="icon-btn" onclick={() => folder.startEdit()}>
        <Pencil size={18} />
      </button>
      <button class="icon-btn" onclick={onDeleteFolder}>
        <Trash2 size={18} />
      </button>
      <button class="theme-toggle" onclick={onToggleTheme}>
        {#if darkMode}
          <Sun size={20} />
        {:else}
          <Moon size={20} />
        {/if}
      </button>
    </div>
  </div>

  <div class="card">
    <form class="input-form" onsubmit={handleSubmit}>
      <div class="input-container">
        <input
          class="input-field"
          type="text"
          placeholder="Add a new task..."
          bind:value={newTodo}
          onkeydown={handleKeydown}
        />
        <button type="submit" class="add-btn">
          <Plus size={20} />
        </button>
      </div>
      <div class="input-options">
        <div class="priority-selector">
          <span>Priority:</span>
          {#each priorities as priority (priority.value)}
            <button
              type="button"
              class="priority-btn"
              class:active={newTodoPriority === priority.value}
              onclick={() => (newTodoPriority = priority.value)}
              style="--priority-color: {priority.color};"
            >
              {priority.label}
            </button>
          {/each}
        </div>
        <input type="date" class="date-input" bind:value={newTodoDueDate} />
      </div>
    </form>
  </div>

  <div class="filters">
    <button
      class="filter-btn"
      class:active={filter === "all"}
      onclick={() => (filter = "all")}
    >
      All
    </button>
    <button
      class="filter-btn"
      class:active={filter === "active"}
      onclick={() => (filter = "active")}
    >
      Active
    </button>
    <button
      class="filter-btn"
      class:active={filter === "completed"}
      onclick={() => (filter = "completed")}
    >
      Completed
    </button>
  </div>

  <div class="card">
    <div class="todos-container">
      {#if filteredTodos.length === 0}
        <div class="empty-state">
          <div class="empty-icon">
            <CircleCheckBig size={48} />
          </div>
          <p>
            {#if filter === "completed"}No completed tasks{:else if filter === "active"}No
              active tasks{:else}No tasks yet{/if}
          </p>
          {#if folder.todos.length === 0}
            <p>Add your first task above!</p>
          {/if}
        </div>
      {:else}
        {#each filteredTodos as todo (todo.id)}
          <div class="todo-item" transition:fade|local animate:flip>
            <button
              class="priority-dot"
              onclick={todo.cyclePriority}
              style="--priority-color: {priorities[todo.priority].color};"
              aria-label="Cycle priority"
            ></button>
            <input
              type="checkbox"
              class="todo-checkbox"
              checked={todo.completed}
              onchange={() => toggleTodo(todo.id)}
            />

            <div class="todo-details">
              {#if todo.editing}
                <input
                  class="edit-input"
                  bind:value={todo.editText}
                  onkeydown={(e) => {
                    if (e.key === "Enter") handleSaveEdit(todo);
                    if (e.key === "Escape") todo.cancelEdit();
                  }}
                  onblur={() => handleSaveEdit(todo)}
                />
              {:else}
                <span class="todo-text" class:completed={todo.completed}>
                  {todo.text}
                </span>
              {/if}
              {#if todo.dueDate}
                <span class="due-date">{formatDueDate(todo.dueDate)}</span>
              {/if}
            </div>

            <button class="icon-btn edit-btn" onclick={() => todo.startEdit()}>
              <Pencil size={16} />
            </button>

            <button
              class="icon-btn delete-btn"
              onclick={() => deleteTodo(todo.id)}
            >
              <Trash2 size={16} />
            </button>
          </div>
        {/each}
      {/if}
    </div>
    {#if hasCompletedTodos}
      <div class="clear-completed">
        <button class="clear-btn" onclick={clearCompleted}>
          Clear Completed
        </button>
      </div>
    {/if}
  </div>
</div>

<style>
  .app {
    display: grid;
    gap: 1.5rem;
  }

  .card {
    background: var(--card-bg);
    border-radius: 1rem;
    border: 1px solid var(--border);
    overflow: hidden;
  }

  .header {
    padding: 1rem 1.25rem;
    display: flex;
    align-items: center;
    gap: 0.75rem;
  }

  .back-btn,
  .theme-toggle {
    background: transparent;
    border: none;
    cursor: pointer;
    color: var(--text-secondary);
    padding: 0.5rem;
    border-radius: 99px;
    transition: all 0.2s;
    display: flex;
    align-items: center;
  }

  .back-btn:hover,
  .theme-toggle:hover {
    color: var(--text);
    background: color-mix(in srgb, var(--border) 50%, transparent);
  }

  .header-main {
    flex: 1;
  }

  .header-main h1 {
    font-size: 1.25rem;
    font-weight: 600;
  }

  .stats {
    font-size: 0.875rem;
    color: var(--text-secondary);
  }

  .input-form {
    display: grid;
  }

  .input-container {
    display: flex;
    gap: 0.75rem;
    align-items: center;
    padding: 1rem 1.25rem;
  }

  .input-field {
    flex: 1;
    padding: 0.75rem 1rem;
    border: 1px solid var(--border);
    border-radius: 0.75rem;
    font-size: 1rem;
    transition: all 0.2s;
    background: var(--background);
    color: inherit;
  }

  .input-field:focus {
    outline: none;
    border-color: var(--primary);
    box-shadow: 0 0 0 3px color-mix(in srgb, var(--primary) 25%, transparent);
  }

  .add-btn {
    padding: 0.75rem;
    background: var(--primary);
    color: white;
    border: none;
    border-radius: 0.75rem;
    cursor: pointer;
    transition: all 0.2s;
    display: flex;
    align-items: center;
    justify-content: center;
  }

  .add-btn:hover {
    background: var(--primary-hover);
  }

  .input-options {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 0.75rem 1rem;
    border-top: 1px solid var(--border);
  }

  .priority-selector {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    font-size: 0.875rem;
    color: var(--text-secondary);
  }

  .priority-selector span {
    margin-right: 0.25rem;
  }

  .priority-btn {
    padding: 0.25rem 0.75rem;
    border: 1px solid transparent;
    border-radius: 99px;
    background: transparent;
    color: var(--text-secondary);
    cursor: pointer;
    transition: all 0.2s;
    font-size: 0.8rem;
    font-weight: 500;
  }
  .priority-btn:hover {
    background: color-mix(in srgb, var(--border) 50%, transparent);
  }

  .priority-btn.active {
    color: white;
    background: var(--priority-color);
    border-color: transparent;
  }

  .date-input {
    font-family: inherit;
    font-size: 0.8rem;
    padding: 0.25rem 0.5rem;
    border: 1px solid var(--border);
    border-radius: 0.5rem;
    background: transparent;
    color: var(--text-secondary);
  }

  .filters {
    display: flex;
    padding: 0.25rem;
    gap: 0.25rem;
    border-radius: 0.75rem;
    background: color-mix(in srgb, var(--border) 50%, transparent);
  }

  .filter-btn {
    flex: 1;
    padding: 0.5rem 1rem;
    border: none;
    border-radius: 0.625rem;
    background: transparent;
    color: var(--text-secondary);
    cursor: pointer;
    transition: all 0.2s;
    font-size: 0.875rem;
    font-weight: 500;
  }
  .filter-btn:hover {
    color: var(--text);
  }

  .filter-btn.active {
    background: var(--primary);
    color: white;
    font-weight: 600;
    box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
  }

  .todos-container {
    max-height: 45vh;
    overflow-y: auto;
  }

  .todo-item {
    display: flex;
    align-items: center;
    padding: 0.75rem 1.25rem;
    border-bottom: 1px solid var(--border);
    transition: background 0.2s;
    gap: 0.75rem;
  }
  .todo-item:last-child {
    border-bottom: none;
  }

  .todo-item:hover {
    background: color-mix(in srgb, var(--border) 30%, transparent);
  }

  .priority-dot {
    width: 10px;
    height: 10px;
    border-radius: 99px;
    background: var(--priority-color);
    cursor: pointer;
    transition: all 0.2s;
    border: none;
    flex-shrink: 0;
  }
  .priority-dot:hover {
    transform: scale(1.2);
  }

  .todo-checkbox {
    width: 18px;
    height: 18px;
    cursor: pointer;
    accent-color: var(--primary);
    flex-shrink: 0;
  }

  .todo-details {
    flex: 1;
    display: flex;
    flex-direction: column;
  }

  .todo-text {
    font-size: 0.95rem;
    transition: all 0.2s;
  }

  .todo-text.completed {
    text-decoration: line-through;
    color: var(--text-secondary);
  }

  .due-date {
    font-size: 0.8rem;
    color: var(--text-secondary);
    margin-top: 0.125rem;
  }

  .icon-btn {
    padding: 0.5rem;
    background: transparent;
    border: none;
    cursor: pointer;
    border-radius: 99px;
    transition: all 0.2s;
    display: flex;
    align-items: center;
    justify-content: center;
  }
  .icon-btn:hover {
    background: color-mix(in srgb, var(--border) 50%, transparent);
  }

  .delete-btn {
    color: var(--danger);
  }
  .delete-btn:hover {
    color: white;
    background: var(--danger);
  }

  .edit-btn {
    color: var(--text-secondary);
  }
  .edit-btn:hover {
    color: var(--primary);
  }

  .empty-state {
    text-align: center;
    padding: 3rem 1.5rem;
    color: var(--text-secondary);
  }

  .empty-icon {
    margin-bottom: 1rem;
    color: color-mix(in srgb, var(--border) 50%, transparent);
  }

  .clear-completed {
    padding: 1rem;
    border-top: 1px solid var(--border);
    text-align: center;
  }

  .clear-btn {
    padding: 0.5rem 1rem;
    background: transparent;
    color: var(--danger);
    border: 1px solid var(--danger);
    border-radius: 0.5rem;
    cursor: pointer;
    font-weight: 500;
    transition: all 0.2s;
  }

  .clear-btn:hover {
    background: var(--danger);
    color: white;
  }

  .edit-input {
    flex: 1;
    padding: 0.25rem;
    font-size: 0.95rem;
    border: 1px solid var(--primary);
    border-radius: 0.25rem;
    background: var(--background);
    color: inherit;
  }
  .edit-input:focus {
    outline: none;
  }

  .header-actions {
    display: flex;
    gap: 0.25rem;
  }

  .folder-edit-input {
    font-size: 1.25rem;
    font-weight: 600;
    border: none;
    background: var(--background);
    color: inherit;
    padding: 0.25rem 0.5rem;
    border-radius: 0.5rem;
    width: 100%;
  }
  .folder-edit-input:focus {
    outline: 2px solid var(--primary);
  }
</style>