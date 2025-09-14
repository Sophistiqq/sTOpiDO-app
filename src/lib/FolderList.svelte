<script lang="ts">
  import type { Folder } from "./types.svelte";
  import { Plus, Folder as FolderIcon, Sun, Moon } from "lucide-svelte";
  import { flip } from "svelte/animate";
  import { showToast } from "./toast-store";

  let {
    folders,
    darkMode,
    onAdd,
    onSelect,
    onToggleTheme,
  }: {
    folders: Folder[];
    darkMode: boolean;
    onAdd: (name: string) => void;
    onSelect: (folder: Folder) => void;
    onToggleTheme: () => void;
  } = $props();

  let newFolderName = $state("");

  function addFolder() {
    onAdd(newFolderName);
    newFolderName = "";
    showToast("Folder added");
  }

  function handleSubmit(e: Event) {
    e.preventDefault();
    addFolder();
  }
</script>

<div class="folders-app">
  <div class="header card">
    <div class="header-main">
      <h1>My Folders</h1>
    </div>
    <button class="theme-toggle" onclick={onToggleTheme}>
      {#if darkMode}
        <Sun size={20} />
      {:else}
        <Moon size={20} />
      {/if}
    </button>
  </div>

  <div class="card">
    <form class="input-form" onsubmit={handleSubmit}>
      <div class="input-container">
        <input
          class="input-field"
          type="text"
          placeholder="Add a new folder..."
          bind:value={newFolderName}
        />
        <button type="submit" class="add-btn">
          <Plus size={20} />
        </button>
      </div>
    </form>
  </div>

  <div class="folders-container card">
    {#each folders as folder (folder.id)}
      <button class="folder-item" onclick={() => onSelect(folder)} animate:flip>
        <FolderIcon size={20} />
        <span>{folder.name}</span>
      </button>
    {/each}
  </div>
</div>

<style>
  .folders-app {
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
    padding: 1.5rem;
    display: flex;
    justify-content: space-between;
    align-items: center;
  }

  .header h1 {
    font-size: 1.5rem;
    font-weight: 700;
  }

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

  .theme-toggle:hover {
    color: var(--text);
    background: color-mix(in srgb, var(--border) 50%, transparent);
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

  .folders-container {
    padding: 0.5rem;
  }

  .folder-item {
    display: flex;
    align-items: center;
    gap: 0.75rem;
    width: 100%;
    padding: 1rem;
    border: none;
    background: transparent;
    color: inherit;
    font-size: 1rem;
    text-align: left;
    cursor: pointer;
    border-radius: 0.75rem;
    transition: background 0.2s;
  }

  .folder-item:hover {
    background: color-mix(in srgb, var(--border) 30%, transparent);
  }
</style>
