<script lang="ts">
  import type { ActionConfirm } from "@json-render/core";

  let {
    confirm,
    onconfirm,
    oncancel,
  }: {
    /** The confirmation config */
    confirm: ActionConfirm;
    /** Called when confirmed */
    onconfirm: () => void;
    /** Called when cancelled */
    oncancel: () => void;
  } = $props();

  let isDanger = $derived(confirm.variant === "danger");
</script>

<!-- svelte-ignore a11y_click_events_have_key_events a11y_no_static_element_interactions a11y_no_noninteractive_element_interactions a11y_interactive_supports_focus -->
<div
  role="dialog"
  aria-modal="true"
  aria-label={confirm.title}
  tabindex="-1"
  style="position: fixed; inset: 0; background-color: rgba(0, 0, 0, 0.5); display: flex; align-items: center; justify-content: center; z-index: 50;"
  onclick={oncancel}
  onkeydown={(e) => { if (e.key === 'Escape') oncancel(); }}
>
  <!-- svelte-ignore a11y_click_events_have_key_events a11y_no_static_element_interactions a11y_no_noninteractive_element_interactions a11y_interactive_supports_focus -->
  <div
    role="presentation"
    style="background-color: white; border-radius: 8px; padding: 24px; max-width: 400px; width: 100%; box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.1);"
    onclick={(e) => e.stopPropagation()}
  >
    <h3 style="margin: 0 0 8px 0; font-size: 18px; font-weight: 600;">
      {confirm.title}
    </h3>
    <p style="margin: 0 0 24px 0; color: #6b7280;">
      {confirm.message}
    </p>
    <div style="display: flex; gap: 12px; justify-content: flex-end;">
      <button
        onclick={oncancel}
        style="padding: 8px 16px; border-radius: 6px; border: 1px solid #d1d5db; background-color: white; cursor: pointer;"
      >
        {confirm.cancelLabel ?? "Cancel"}
      </button>
      <button
        onclick={onconfirm}
        style="padding: 8px 16px; border-radius: 6px; border: none; background-color: {isDanger ? '#dc2626' : '#3b82f6'}; color: white; cursor: pointer;"
      >
        {confirm.confirmLabel ?? "Confirm"}
      </button>
    </div>
  </div>
</div>
