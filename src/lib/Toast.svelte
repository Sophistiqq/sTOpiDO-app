<script lang="ts">
  let { message } = $props();
  let visible = $state(false);

  $effect(() => {
    if (message) {
      visible = true;
      const timer = setTimeout(() => (visible = false), 2500);
      return () => clearTimeout(timer);
    }
  });
</script>

{#if visible}
  <div class="toast">{message}</div>
{/if}

<style>
  .toast {
    position: fixed;
    bottom: 2rem;
    left: 50%;
    transform: translateX(-50%);
    background: var(--card-bg);
    color: var(--text);
    padding: 0.75rem 1.5rem;
    border-radius: 0.75rem;
    border: 1px solid var(--border);
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
    font-size: 0.95rem;
    font-weight: 500;
    animation:
      fadein 0.3s cubic-bezier(0.21, 1.02, 0.73, 1),
      fadeout 0.3s cubic-bezier(0.21, 1.02, 0.73, 1) 2.2s;
    z-index: 9999;
  }

  @keyframes fadein {
    from {
      opacity: 0;
      transform: translate(-50%, 10px);
    }
    to {
      opacity: 1;
      transform: translate(-50%, 0);
    }
  }
  @keyframes fadeout {
    to {
      opacity: 0;
      transform: translate(-50%, 10px);
    }
  }
</style>
