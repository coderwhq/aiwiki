<script lang="ts">
  import { onMount, untrack } from 'svelte';
  import { prefersReducedMotion } from 'svelte/motion';
  import { ChevronDown, ChevronLeft, ChevronRight, Layers, Pause, Play, RotateCcw, SlidersHorizontal, Table2, X } from '@lucide/svelte';
  import { groups, lessons, type Lesson } from './lessons';
  import { frameIndex, simulate } from './simulations';
  import Diagram from './Diagram.svelte';

  let { lesson, focus, closeDrawer }: { lesson: Lesson; focus: boolean; closeDrawer: () => void } = $props();
  const defaults = untrack(() => lesson.controls.map((control) => Number(control.initial)));
  let values = $state([...defaults]);
  let demo = $derived(simulate(lesson.id, values));
  let matrix = $state(false);
  let speed = $state(1);
  let step = $state(0);
  let progress = $state(0);
  let mode = $state<'play' | 'single' | 'pause'>('pause');
  let current = $derived(demo.steps[step]);
  let last = $derived(demo.steps.length - 1);
  let fraction = $derived(prefersReducedMotion.current ? 1 : progress);

  onMount(() => { if (!prefersReducedMotion.current) mode = 'play'; });

  $effect(() => {
    if (mode === 'pause') return;
    let previous = performance.now();
    function advance(now: number) {
      const delta = Math.max(0, Math.min(now - previous, 100));
      previous = now;
      progress = Math.min(1, progress + delta * speed / (mode === 'single' ? 1800 : 5500));
      if (progress === 1) {
        if (mode === 'single') {
          mode = 'pause';
          return;
        }
        step = (step + 1) % demo.steps.length;
        progress = 0;
      }
      frame = requestAnimationFrame(advance);
    }
    let frame = requestAnimationFrame(advance);
    return () => cancelAnimationFrame(frame);
  });

  function seek(index: number) {
    step = index;
    progress = 0;
    mode = prefersReducedMotion.current ? 'pause' : 'single';
    closeDrawer();
  }

  export function move(direction: number) {
    seek(Math.min(last, Math.max(0, step + direction)));
  }

  export function toggle() {
    if (mode === 'pause') {
      if (progress === 1) {
        step = (step + 1) % demo.steps.length;
        progress = 0;
      }
      mode = 'play';
    } else mode = 'pause';
  }
</script>

<main class="workspace">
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
              {#each demo.steps as entry, index}
                <li>
                  <button aria-current={index === step ? 'step' : undefined} onclick={() => seek(index)}>
                    <span>{index + 1}</span>{entry.title}
                  </button>
                </li>
              {/each}
            </ol>
          {/if}
        {/each}
      {/each}
    </div>
  </nav>

  <section class="panel stage" aria-label="计算演示">
    <div class="views">
      {#if demo.id === 'network'}
        <button class="control" aria-pressed={!matrix} onclick={() => matrix = false}><Layers size={14}/>{demo.diagram}</button>
        <button class="control" aria-pressed={matrix} onclick={() => matrix = true}><Table2 size={14}/>权重矩阵</button>
      {:else}<h2>{demo.diagram}</h2>{/if}
    </div>
    {#if demo.id === 'network' && !matrix}
      <div class="legend"><span>正权重</span><span>负权重</span></div>
    {/if}
    <Diagram {demo} {step} {fraction} {matrix} />
    {#if focus}<div class="caption">{current.text}</div>{/if}
  </section>

  <section class="panel inspector" aria-label="步骤详情">
    <div class="bar"><h2><span class="desktop">步骤详情</span><span class="mobile">{lesson.name}</span></h2><span>{step + 1} / {demo.steps.length}</span></div>
    <div class="explain">
      <h3>{current.title}</h3>
      <p>{current.text}</p>
      <code>{current.details[frameIndex(fraction, current.details.length)]}</code>
    </div>
    <div class="parameters">
      <div class="bar">
        <SlidersHorizontal size={16}/><h2>输入参数</h2>
        <button class="control" aria-label="重置参数" title="重置参数" onclick={() => values = [...defaults]}><RotateCcw size={14}/></button>
      </div>
      {#each lesson.controls as control, index}
        {#if 'options' in control}
          <label>{control.label}
            <select aria-label={control.label} bind:value={values[index]}>
              {#each control.options as option, position}<option value={position}>{option}</option>{/each}
            </select>
          </label>
        {:else}
          <label>{control.label}<output>{values[index].toFixed(2)}</output>
            <input type="range" aria-label={control.label} min={control.min} max={control.max} step={control.step} bind:value={values[index]} style:--fill={`${(values[index] - control.min) / (control.max - control.min) * 100}%`}/>
          </label>
        {/if}
      {/each}
    </div>
  </section>

  <section class="panel trace" aria-label="计算过程">
    <div class="bar">
      <h2>计算过程</h2>
      <div class="transport">
        <select aria-label="播放速度" bind:value={speed}>
          {#each [0.5, 1, 1.5, 2] as option}<option value={option}>{option}×</option>{/each}
        </select>
        <button class="control" title="上一步 (←)" aria-label="上一步" disabled={step === 0} onclick={() => move(-1)}><ChevronLeft size={17}/></button>
        <button class="control play" aria-label={mode === 'pause' ? '播放' : '暂停'} title="播放或暂停 (空格)" onclick={toggle}>
          {#if mode === 'pause'}<Play size={14} fill="currentColor"/>播放{:else}<Pause size={14} fill="currentColor"/>暂停{/if}
        </button>
        <button class="control" title="下一步 (→)" aria-label="下一步" disabled={step === last} onclick={() => move(1)}>单步<ChevronRight size={15}/></button>
        <button class="control" aria-label="重置播放" title="回到第一步" onclick={() => { mode = 'pause'; step = 0; progress = 0; }}><RotateCcw size={14}/><span>重置</span></button>
      </div>
    </div>
    <div class="trace-list">
      <div class="trace-row headings"><span>序号</span><span>步骤</span><span>输入</span><span>运算</span><span>输出</span></div>
      {#each demo.steps as entry, index}
        <button class="trace-row" aria-current={step === index ? 'step' : undefined} onclick={() => seek(index)}>
          <span>{String(index + 1).padStart(2, '0')}</span><span>{entry.title}</span><span>{entry.input}</span><span>{entry.operation}</span><span>{entry.output}</span>
        </button>
      {/each}
    </div>
  </section>
</main>
