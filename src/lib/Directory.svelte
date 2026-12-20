<script lang="ts">
  import { Check, ChevronDown, ChevronRight, X } from '@lucide/svelte';
  import { groups, lessons, type Conversation, type Lab } from './lessons';

  let { lesson, steps, step, progress, seek, closeDrawer }: {
    lesson: Conversation | Lab;
    steps: { title: string; hint?: string }[];
    step: number;
    progress: number;
    seek: (index: number) => void;
    closeDrawer: () => void;
  } = $props();
</script>

<nav class="panel directory" aria-label="知识目录">
  <div class="bar"><h2>知识目录</h2><button class="control mobile" aria-label="收起知识目录" onclick={closeDrawer}><X size={17} /></button></div>
  <div class="topics">
    {#each groups as group}
      <h3>{group}</h3>
      {#each lessons.filter((item) => item.group === group) as item}
        {const active = $derived(item.id === lesson.id)}
        <a class="topic" href={item.path} aria-current={active ? 'page' : undefined} onclick={closeDrawer}>
          <span>{item.name}<small>{item.english}</small></span>
          {#if active}<ChevronDown size={16}/>{:else}<ChevronRight size={16}/>{/if}
        </a>
        {#if active}
          <ol>
            {#each steps as entry, index}
              {const done = $derived(index < step || (index === step && progress === 1))}
              <li class={{ done }}>
                <button aria-current={index === step ? 'step' : undefined} onclick={() => seek(index)}>
                  <span style:--angle={`${progress * 360}deg`}>{#if done}<Check size={13} strokeWidth={3}/>{:else}{index + 1}{/if}</span>
                  <div>{entry.title}{#if entry.hint}<small>{entry.hint}</small>{/if}</div>
                </button>
              </li>
            {/each}
          </ol>
        {/if}
      {/each}
    {/each}
  </div>
</nav>
