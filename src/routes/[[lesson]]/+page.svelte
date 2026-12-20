<script lang="ts">
  import { onMount, tick } from 'svelte';
  import { goto } from '$app/navigation';
  import { Keyboard, Maximize, Menu, Minimize, Moon, PanelLeft, Search, Sun, X } from '@lucide/svelte';
  import { lessons } from '../../lib/lessons';
  import Classroom from '../../lib/Classroom.svelte';
  import StoryPlayer from '../../lib/StoryPlayer.svelte';
  import '@fontsource-variable/noto-sans-mono/standard.css';
  import '../../app.css';
  import type { PageProps } from './$types';

  let { data }: PageProps = $props();
  let lesson = $derived(lessons[data.index]);
  const shortcuts = [
    ['搜索知识点', '⌘ K / Ctrl K'], ['播放或暂停', '空格'], ['上一步 / 下一步', '←  →'],
    ['切换专注视图', 'F'], ['快捷键', '?'], ['退出当前视图', 'Esc']
  ];
  let collapsed = $state(false);
  let drawer = $state(false);
  let focus = $state(false);
  let light = $state(false);
  let dialog: HTMLDialogElement;
  let searchInput = $state<HTMLInputElement>();
  let searching = $state(false);
  let query = $state('');
  let selected = $state(0);
  let results = $derived(lessons.filter((item) =>
    `${item.name} ${item.english} ${item.group} ${item.description}`.toLowerCase().includes(query.trim().toLowerCase())
  ));
  let classroom = $state<Classroom | StoryPlayer>();

  onMount(() => { light = document.documentElement.dataset.theme === 'light'; });

  function toggleTheme() {
    light = !light;
    document.documentElement.dataset.theme = light ? 'light' : 'dark';
    try { localStorage.setItem('ai-explorer:theme', document.documentElement.dataset.theme); } catch {}
  }

  async function openDialog(search: boolean) {
    searching = search;
    query = '';
    selected = 0;
    drawer = false;
    await tick();
    dialog.showModal();
    if (search) searchInput?.focus();
  }

  function keyboard(event: KeyboardEvent) {
    if (event.isComposing || event.altKey) return;
    if (dialog.open) {
      if (!searching || !results.length || event.target !== searchInput) return;
      if (event.key === 'Enter') {
        event.preventDefault();
        dialog.close();
        goto(results[selected].path);
      } else if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
        event.preventDefault();
        selected = (selected + (event.key === 'ArrowDown' ? 1 : -1) + results.length) % results.length;
      }
      return;
    }
    if (event.key === 'Escape') {
      if (drawer) drawer = false;
      else focus = false;
    }
    if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
      event.preventDefault();
      openDialog(true);
      return;
    }
    if (event.metaKey || event.ctrlKey || drawer || (event.target instanceof HTMLElement && event.target.matches('input,select'))) return;
    if (event.key === '?') openDialog(false);
    else if (event.key.toLowerCase() === 'f') focus = !focus;
    else if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
      event.preventDefault();
      classroom?.move(event.key === 'ArrowRight' ? 1 : -1);
    } else if (event.code === 'Space' && !(event.target instanceof HTMLButtonElement && event.target.matches(':focus-visible'))) {
      event.preventDefault();
      classroom?.toggle();
    }
  }
</script>

<svelte:head>
  <title>{lesson.name} · {lesson.english} | AI Explorer</title>
  <meta name="description" content={lesson.description} />
</svelte:head>
<svelte:window onkeydown={keyboard} />

<div class={['shell', { collapsed, drawer, focus }]}>
  <header class="topbar">
    <button class="control mobile" aria-label="打开知识目录" aria-expanded={drawer} onclick={() => drawer = true}><Menu size={19} /></button>
    <a class="brand" href="/" aria-label="AI Explorer"><img src="/mark.svg" alt="" />AI <em>EXPLORER</em></a>
    <div class="course-title">
      <h1>{lesson.name}</h1><span>{lesson.english}</span>
    </div>
    <button class="control search" aria-label="搜索知识点" onclick={() => openDialog(true)}>
      <Search size={16} /><span>搜索知识点</span><kbd>⌘ K</kbd>
    </button>
    <button class="control desktop" aria-label="切换知识目录" title="切换知识目录" aria-pressed={!collapsed} disabled={focus} onclick={() => collapsed = !collapsed}><PanelLeft size={17} /></button>
    <button class="control" aria-label={focus ? '退出专注视图' : '专注视图'} title="专注视图 (F)" aria-pressed={focus} onclick={() => focus = !focus}>
      {#if focus}<Minimize size={17}/>{:else}<Maximize size={17}/>{/if}
    </button>
    <button class="control desktop" aria-label="快捷键" title="快捷键 (?)" onclick={() => openDialog(false)}><Keyboard size={19} /></button>
    <button class="control" aria-label={light ? '切换到深色模式' : '切换到浅色模式'} title="切换主题" onclick={toggleTheme}>
      {#if light}<Moon size={17} />{:else}<Sun size={17} />{/if}
    </button>
  </header>
  {#if drawer}<button class="shade" aria-label="关闭目录" onclick={() => drawer = false}></button>{/if}
  {#key lesson.id}
    {#if 'experiment' in lesson}
      <StoryPlayer bind:this={classroom} {lesson} {focus} closeDrawer={() => drawer = false} />
    {:else}
      <Classroom bind:this={classroom} {lesson} {focus} closeDrawer={() => drawer = false} />
    {/if}
  {/key}
</div>

<dialog bind:this={dialog} aria-label={searching ? '搜索知识点' : '快捷键'}>
  <div class="bar">
    {#if searching}
      <Search size={18} />
      <input type="search" bind:this={searchInput} bind:value={query} oninput={() => selected = 0} aria-label="搜索知识点" placeholder="搜索知识点" />
    {:else}<Keyboard size={20} />快捷键{/if}
    <button class="control" aria-label="关闭" onclick={() => dialog.close()}><X size={16} /></button>
  </div>
  <div class="dialog-content">
    {#if searching}
      {#each results as result, index}
        <a class={{ selected: index === selected }} href={result.path} onclick={() => dialog.close()}>{result.name}<span>{result.english}</span></a>
      {:else}<p>无匹配的知识点</p>{/each}
    {:else}
      {#each shortcuts as shortcut}<div>{shortcut[0]}<kbd>{shortcut[1]}</kbd></div>{/each}
    {/if}
  </div>
</dialog>
