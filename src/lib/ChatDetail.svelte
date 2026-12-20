<script lang="ts">
  import { dialogue, playback } from './dialogue';
  import type { SceneProps } from './timeline';

  let { option, frame }: SceneProps = $props();
  let story = $derived(dialogue(option));
  let moment = $derived(playback(story, frame));
</script>

{#if moment.step < 1}
  <strong>{story.question}</strong>
{:else if moment.step === 1}
  {#each story.tokens as token, index}<span class={{revealed: index < moment.split * story.tokens.length}}>{token}</span>{/each}
{:else if moment.step === 2}
  {story.focus}
{:else if moment.step === 3}
  {#each story.choices as choice, index}
    <div class={{selected: moment.chosen && index === story.selected}}>{choice} <output>{story.chances[index]}%</output></div>
  {/each}
{:else if moment.step === 4}
  <small>已发到聊天窗口</small>{moment.response}<span class="cursor"></span>
  <div class="next">下一块 <output>{moment.next ?? '结束标记'}</output></div>
{:else}
  <small>{story.question}</small>{story.answer}
{/if}

<style>
  .cursor { display: inline-block; width: 2px; height: 1em; background: var(--mint); vertical-align: middle; margin-left: 3px; }
  small { display: block; margin-bottom: 4px; color: var(--muted); }
  span:not(.cursor) { display: inline-block; margin-right: 4px; color: var(--muted); }
  span.revealed { color: var(--violet); box-shadow: 0 1px; }
  .selected, .selected output, .next output { color: var(--mint); }
  .next { border-top: 1px solid var(--line); margin-top: 8px; padding-top: 8px; color: var(--text); }
</style>
