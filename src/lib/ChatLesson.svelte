<script lang="ts">
  import { onDestroy } from 'svelte';
  import { prefersReducedMotion } from 'svelte/motion';
  import { ChevronLeft, ChevronRight, Layers, MessagesSquare, Pause, Play, RotateCcw, Shuffle } from '@lucide/svelte';
  import type { Conversation } from './lessons';
  import { dialogue, playback } from './dialogue';
  import Directory from './Directory.svelte';
  import ChatScene from './ChatScene.svelte';

  let { lesson, focus, closeDrawer }: { lesson: Conversation; focus: boolean; closeDrawer: () => void } = $props();
  let option = $state(0);
  let draw = $state(62);
  let chat = $state(false);
  let speed = $state(1);
  let elapsed = $state(0);
  let playing = $state(false);
  let story = $derived(dialogue(lesson, option, draw));
  let moment = $derived(playback(story, elapsed, prefersReducedMotion.current));
  let current = $derived(story.steps[moment.step]);
  let finished = $derived(elapsed >= story.duration);
  let sampling = $derived(lesson.id === 'sampling' && option === 0);
  let frame = 0;
  const clock = (time: number) => `0:${String(Math.floor(time / 1000)).padStart(2, '0')}`;

  function pause() {
    cancelAnimationFrame(frame);
    playing = false;
  }

  onDestroy(() => { if (frame) cancelAnimationFrame(frame); });

  function playUntil(end: number) {
    pause();
    let previous = performance.now();
    playing = true;
    function advance(now: number) {
      elapsed = Math.min(end, elapsed + Math.min(100, Math.max(now - previous, 0)) * speed);
      previous = now;
      if (elapsed < end) frame = requestAnimationFrame(advance);
      else playing = false;
    }
    frame = requestAnimationFrame(advance);
  }

  export function toggle() {
    if (playing) return pause();
    if (finished) elapsed = 0;
    if (!elapsed && sampling) draw = Math.floor(Math.random() * 100);
    playUntil(story.duration);
  }

  function scrub(time: number) {
    pause();
    elapsed = time;
  }

  function seek(index: number) {
    closeDrawer();
    if (prefersReducedMotion.current) return scrub(story.ends[index]);
    elapsed = (story.ends[index - 1] ?? 0) + 1;
    playUntil(story.ends[index]);
  }

  export function move(direction: number) {
    if (direction < 0) return scrub(story.stops.findLast((stop) => stop < elapsed) ?? 0);
    const next = story.stops.find((stop) => stop > elapsed);
    if (!next) return;
    if (prefersReducedMotion.current) scrub(next);
    else playUntil(next);
  }

  function experiment(index: number) {
    option = index;
    if (sampling) draw = Math.floor(Math.random() * 100);
    elapsed = lesson.id === 'sampling' ? story.ends[2] + 1 : 0;
    chat = false;
    playUntil(story.duration);
  }
</script>

<main class="workspace conversation">
  <Directory {lesson} steps={story.steps} step={moment.step} progress={moment.progress} {seek} {closeDrawer}/>

  <section class="panel stage" aria-label="对话演示">
    <div class="views">
      <button class="control" aria-pressed={!chat} onclick={() => chat = false}><Layers size={14}/>流程动画</button>
      <button class="control" aria-pressed={chat} onclick={() => chat = true}><MessagesSquare size={14}/>聊天窗口</button>
    </div>
    {#if chat}
      <div class="messages">
        {#if story.history}<div class="outgoing">{story.history}</div>{/if}
        <div class="outgoing">{moment.typed}<span class={{cursor: moment.step === 0 && moment.typed !== story.question}}></span></div>
        {#if moment.step >= 1}
          <div class="incoming"><img src="/mark.svg" alt="AI"/>{moment.response}<span class={{cursor: moment.step < 5}}></span></div>
        {/if}
      </div>
    {:else}
      <ChatScene {story} {moment} />
    {/if}
    {#if !elapsed || finished}
      <button class="control play launch" onclick={toggle}>
        {#if finished}<RotateCcw size={16}/>再看一遍{:else}<Play size={16} fill="currentColor"/>播放演示{/if}
      </button>
    {:else if focus}<div class="caption">{current.text}</div>{/if}
  </section>

  <section class="panel inspector" aria-label="步骤详情">
    <div class="bar"><h2>{current ? '步骤讲解' : '本课问题'}</h2>{#if current}<span>{moment.step + 1} / {story.steps.length}</span>{/if}</div>
    <div class="explain">
      <h3>{current?.title ?? story.lead}</h3>
      <p>{current?.text ?? story.intro}</p>
      <div class="example">
        {#if moment.step < 1}
          {#if story.history}<small>{story.history}{story.included ? '' : '（不发送）'}</small>{/if}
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
      </div>
      {#if finished}<p>{story.next}</p>{/if}
    </div>
    <div class="experiment">
      <h3>{lesson.experiment}</h3>
      <div>
        {#each lesson.options as label, index}
          <button class="control" aria-pressed={option === index} onclick={() => experiment(index)}>{label}</button>
        {/each}
      </div>
      {#if sampling}<button class="control redraw" onclick={() => experiment(0)}><Shuffle size={14}/>再抽一次</button>{/if}
      <small>分词、概率和回答均为教学示例。</small>
    </div>
  </section>

  <section class="panel trace" aria-label="消息流">
    <div class="bar">
      <h2>消息流</h2>
      <div class="transport">
        <select aria-label="播放速度" bind:value={speed}>
          {#each [0.5, 1, 1.5, 2] as option}<option value={option}>{option}×</option>{/each}
        </select>
        <button class="control" title="上一步 (←)" aria-label="上一步" disabled={!elapsed} onclick={() => move(-1)}><ChevronLeft size={17}/></button>
        <button class="control play" aria-label={playing ? '暂停' : finished ? '重播' : '播放'} title="播放或暂停 (空格)" onclick={toggle}>
          {#if playing}<Pause size={14} fill="currentColor"/>暂停{:else if finished}<RotateCcw size={14}/>重播{:else}<Play size={14} fill="currentColor"/>播放{/if}
        </button>
        <button class="control" title="单步播放 (→)" aria-label="下一步" disabled={finished} onclick={() => move(1)}>单步<ChevronRight size={15}/></button>
        <button class="control" title="回到开头" aria-label="重置播放" onclick={() => scrub(0)}><RotateCcw size={14}/><span>重置</span></button>
      </div>
      <div class="timeline">
        <input type="range" aria-label="播放进度" min="0" max={story.duration} step="1" value={elapsed} aria-valuetext={`${clock(elapsed)} ${current?.title ?? '概览'}`} oninput={(event) => scrub(event.currentTarget.valueAsNumber)} style:--fill={`${elapsed / story.duration * 100}%`}/>
        {#each story.ends.slice(0,-1) as end}<i style:left={`${end / story.duration * 100}%`}></i>{/each}
      </div>
      <span class="time">{clock(elapsed)} / {clock(story.duration)}</span>
    </div>
    <div class="trace-list">
      <div class="trace-row headings"><span>时间</span><span>步骤</span><span>位置</span><span>动作</span><span>消息内容</span></div>
      {#each story.steps as entry, index}
        {const active = $derived(index === moment.step)}
        <button class={['trace-row', {future: index > moment.step && elapsed > 0}]} aria-current={active ? 'step' : undefined} onclick={() => seek(index)}>
          <span>{clock(story.ends[index - 1] ?? 0)}</span><span>{entry.title}</span><span>{entry.place}</span><span>{entry.action}</span>
          <span>{active ? moment.message : !elapsed || index < moment.step ? entry.output : ''}</span>
        </button>
      {/each}
    </div>
  </section>
</main>

<style>
  .stage { background-image: none; }
  .launch { position: absolute; bottom: 6%; height: 37px; min-width: 128px; font-size: 14px; border-radius: 4px; box-shadow: 0 0 26px #1e69ed33; }
  .messages { width: min(540px, 88%); font-size: clamp(16px, 1.2vw, 21px); color: var(--bright); }
  .messages > div { width: fit-content; padding: 13px 18px; border-radius: 14px; margin-block: 16px; }
  .outgoing { margin-left: auto; background: var(--active); }
  .incoming { display: flex; align-items: center; }
  .incoming img { width: 27px; margin-right: 12px; }
  .cursor { display: inline-block; width: 2px; height: 1em; background: var(--mint); vertical-align: middle; margin-left: 3px; }
  .example { border-left: 3px solid var(--blue); background: var(--inset); color: var(--blue); padding: 10px 12px; }
  .example small { display: block; margin-bottom: 4px; }
  .example span:not(.cursor) { display: inline-block; margin-right: 4px; color: var(--muted); }
  .example span.revealed { color: var(--violet); box-shadow: 0 1px; }
  .example .selected, .selected output { color: var(--mint); }
  .example .next { border-top: 1px solid var(--line); margin-top: 8px; padding-top: 8px; color: var(--text); }
  .next output { color: var(--mint); }
  .experiment { margin-top: auto; border-top: 1px solid var(--line); padding: var(--pad); }
  .experiment h3 { font-size: 15px; }
  .experiment > div { display: flex; gap: 5px; margin: 11px 0; }
  .experiment .control { padding-inline: 4px; flex: 1; }
  .experiment [aria-pressed=true] { background: var(--active); color: var(--blue); border-color: var(--blue); }
  .redraw { width: 100%; margin-bottom: 10px; }
  small { font-size: 12px; color: var(--muted); }
  .transport { order: 3; }
  .timeline { position: relative; flex: 1; margin-inline: 15px 5px; }
  .timeline input { margin: 0; }
  .timeline i { pointer-events: none; height: 9px; width: 2px; position: absolute; top: 4px; background: var(--frame); }
  .time { margin-right: 12px; font-variant-numeric: tabular-nums; }
  .trace-row.future { color: var(--muted); }
  .trace-row:not([aria-current]) span:last-child { color: inherit; }
  button.trace-row span:nth-child(2)::before { content: ''; display: inline-block; width: 7px; height: 7px; margin: 0 8px 1px 0; border-radius: 50%; background: var(--blue); }
  button.trace-row:nth-child(3) span:nth-child(2)::before { background: var(--violet); }
  button.trace-row:is(:nth-child(4),:nth-child(5)) span:nth-child(2)::before { background: var(--tip); }
  button.trace-row:nth-last-child(-n+2) span:nth-child(2)::before { background: var(--mint); }
  @media (min-width: 801px) {
    .trace-row { grid-template-columns: 8% 15% 22% 19% 36%; }
  }
  @media (max-width: 800px) {
    .launch { bottom: 3%; height: 32px; min-width: 116px; font-size: 13px; }
    .messages > div { padding: 6px 10px; margin-block: 6px; }
    .time { margin-right: 3px; }
    .example { padding: 6px 10px; }
    .experiment > div { margin: 7px 0; }
    .trace-row { grid-template-columns: 43px minmax(101px, 1fr) 1.5fr; }
    .trace-row span { padding-inline: 4px; }
  }
</style>
