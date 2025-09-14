<script lang="ts">
  import FolderList from "./lib/FolderList.svelte";
  import TodoList from "./lib/TodoList.svelte";
  import { Folder, TodoItem } from "./lib/types.svelte";
  import { toastMessage } from "./lib/toast-store";
  import Toast from "./lib/Toast.svelte";

  const STORAGE_KEY = "stupid-todo-app";

  function loadState() {
    if (typeof window === 'undefined') {
        return { initialFolders: [new Folder("Personal"), new Folder("Work")], initialDarkMode: false };
    }
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      const data = JSON.parse(stored);
      const folders = data.folders.map((folderData: any) => {
        const folder = new Folder(folderData.name);
        folder.id = folderData.id;
        folder.todos = folderData.todos.map((todoData: any) => {
          const todo = new TodoItem(todoData.text, todoData.priority, todoData.id);
          todo.completed = todoData.completed;
          todo.createdAt = new Date(todoData.createdAt);
          if (todoData.dueDate) {
            todo.dueDate = new Date(todoData.dueDate);
          }
          return todo;
        });
        return folder;
      });
      return { initialFolders: folders, initialDarkMode: data.darkMode };
    }
    return { initialFolders: [new Folder("Personal"), new Folder("Work")], initialDarkMode: false };
  }

  let { initialFolders, initialDarkMode } = loadState();
  let folders = $state(initialFolders);
  let selectedFolder = $state<Folder | null>(null);
  let darkMode = $state(initialDarkMode);

  $effect(() => {
    if (typeof window !== 'undefined') {
      const data = {
        folders: folders.map(folder => ({
          id: folder.id,
          name: folder.name,
          todos: folder.todos.map(todo => ({
            id: todo.id,
            text: todo.text,
            completed: todo.completed,
            createdAt: todo.createdAt,
            editing: todo.editing,
            editText: todo.editText,
            priority: todo.priority,
            dueDate: todo.dueDate
          }))
        })),
        darkMode
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    }
  });

  $effect(() => {
    if (typeof window !== 'undefined') {
      document.body.dataset.theme = darkMode ? "dark" : "light";
    }
  });

  function toggleTheme() {
    darkMode = !darkMode;
  }

  function selectFolder(folder: Folder) {
    selectedFolder = folder;
  }

  function unselectFolder() {
    selectedFolder = null;
  }

  function addFolder(name: string) {
    if (name.trim()) {
      folders.push(new Folder(name.trim()));
    }
  }

  function deleteFolder(folder: Folder) {
    folders = folders.filter(f => f.id !== folder.id);
    if (selectedFolder === folder) {
      selectedFolder = null;
    }
  }

  function editFolder(folder: Folder) {
    folder.saveEdit();
  }
</script>

<main>
  {#if selectedFolder}
    <TodoList
      folder={selectedFolder}
      {darkMode}
      onBack={unselectFolder}
      onToggleTheme={toggleTheme}
      onDeleteFolder={() => deleteFolder(selectedFolder)}
      onEditFolder={() => editFolder(selectedFolder)}
    />
  {:else}
    <FolderList
      {folders}
      {darkMode}
      onSelect={selectFolder}
      onAdd={addFolder}
      onToggleTheme={toggleTheme}
    />
  {/if}
</main>

<Toast message={$toastMessage} />


<style>
  main {
    max-width: 500px;
    margin: 2rem auto;
  }
</style>