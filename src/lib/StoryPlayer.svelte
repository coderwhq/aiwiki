<script lang="ts">
  import { onDestroy, onMount, type Component } from 'svelte';
  import { prefersReducedMotion } from 'svelte/motion';
  import { ChevronLeft, ChevronRight, Pause, Play, RotateCcw, Shuffle } from '@lucide/svelte';
  import { lessons, type StoryId } from './lessons';
  import { frameAt, timeline, type SceneProps, type StoryLesson } from './timeline';
  import Directory from './Directory.svelte';
  import ChatScene from './ChatScene.svelte';
  import ChatDetail from './ChatDetail.svelte';
  import HistoryScene from './stories/HistoryScene.svelte';
  import SamplingScene from './stories/SamplingScene.svelte';
  import DesktopScene from './stories/DesktopScene.svelte';
  import StreamScene from './stories/StreamScene.svelte';
  import ControlScene from './stories/ControlScene.svelte';

  const scenes: Record<StoryId, { Scene: Component<SceneProps>; Detail?: Component<SceneProps> }> = {
    chat: { Scene: ChatScene, Detail: ChatDetail }, history: { Scene: HistoryScene }, sampling: { Scene: SamplingScene },
    skydive: { Scene: DesktopScene }, stream: { Scene: StreamScene }, control: { Scene: ControlScene }
  };
  let { lesson, focus, closeDrawer }: { lesson: StoryLesson & { id: StoryId }; focus: boolean; closeDrawer: () => void } = $props();
  let { Scene, Detail } = $derived(scenes[lesson.id]);
  let following = $derived(lessons[lessons.findIndex(({ id }) => id === lesson.id) + 1]);
  let option = $state(0);
  let draw = $state(0);
  let speed = $state(1);
  let elapsed = $state(0);
  let playing = $state(false);
  let story = $derived(lesson.build(option, draw));
  let track = $derived(timeline(story.steps));
  let moment = $derived(frameAt(track, elapsed, prefersReducedMotion.current));
  let current = $derived(story.steps[moment.step]);
  let message = $derived(current && moment.fraction >= (current.reveal ?? 0) ? current.live?.(moment) ?? current.output : '');
  let finished = $derived(elapsed >= track.duration);
  let frame = 0;
  const clock = (time: number) => `${Math.floor(time / 60000)}:${String(Math.floor(time / 1000) % 60).padStart(2, '0')}`;

  onMount(() => { if (story.redraw !== undefined) draw = Math.floor(Math.random() * 100); });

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
    playUntil(track.duration);
  }

  function scrub(time: number) {
    pause();
    elapsed = time;
  }

  function seek(index: number) {
    closeDrawer();
    if (prefersReducedMotion.current) return scrub(track.ends[index]);
    elapsed = (track.ends[index - 1] ?? 0) + 1;
    playUntil(track.ends[index]);
  }

  export function move(direction: number) {
    if (direction < 0) return scrub(track.stops.findLast((stop) => stop < elapsed) ?? 0);
    const next = track.stops.find((stop) => stop > elapsed);
    if (!next) return;
    if (prefersReducedMotion.current) scrub(next);
    else playUntil(next);
  }

  function experiment(index: number, start = 0) {
    option = index;
    if (story.redraw !== undefined) draw = Math.floor(Math.random() * 100);
    elapsed = (track.ends[start - 1] ?? 0) + 1;
    playUntil(track.duration);
  }
</script>

<main class="workspace conversation">
  <Directory {lesson} steps={story.steps} step={moment.step} progress={moment.progress} {seek} {closeDrawer}/>

  <section class="panel stage" aria-label={lesson.name}>
    <Scene frame={moment} {option} {draw} choose={experiment} />
    {#if !elapsed || finished}
      <button class="control play launch" onclick={toggle}>
        {#if finished}<RotateCcw size={16}/>再看一遍{:else}<Play size={16} fill="currentColor"/>播放演示{/if}
      </button>
    {:else if focus}<div class="caption">{current.text}</div>{/if}
  </section>

  <section class="panel inspector" aria-label="步骤详情">
    <div class="bar"><h2>{current ? '步骤讲解' : '本课问题'}</h2>{#if current}<span>{moment.step + 1} / {story.steps.length}</span>{:else}<span class="mobile">{lesson.english}</span>{/if}</div>
    <div class="explain">
      <h3>{current?.title ?? story.lead}</h3>
      <p>{current?.text ?? story.intro}</p>
      <div class="example">
        {#if Detail}
          <Detail frame={moment} {option} {draw} choose={experiment} />
        {:else}
          {message || current?.hint || story.example}
        {/if}
      </div>
      {#if finished && story.next}<p>{story.next}</p>{/if}
      {#if finished && following?.group === lesson.group}
        <a class="following" href={following.path}>下一课 · {following.name} <ChevronRight size={14}/></a>
      {/if}
    </div>
    <div class="experiment">
      {#if !lesson.controlsInScene}
        <h3>{lesson.experiment}</h3>
        <div>
          {#each lesson.options as label, index}
            <button class="control" aria-pressed={option === index} onclick={() => experiment(index)}>{label}</button>
          {/each}
        </div>
      {/if}
      {#if story.redraw !== undefined}<button class="control redraw" onclick={() => experiment(option, story.redraw)}><Shuffle size={14}/>再抽一次</button>{/if}
      <small>{lesson.note}</small>
      {#if lesson.sources}
        <footer>
          {#each lesson.sources.links as link}<a href={link.url} rel="noreferrer" target="_blank">{link.label} ↗</a>{/each}
          <time datetime={lesson.sources.checked} title="资料核对日期">{lesson.sources.checked}</time>
        </footer>
      {/if}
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
        <input type="range" aria-label="播放进度" min="0" max={track.duration} step="1" value={elapsed} aria-valuetext={`${clock(elapsed)} ${current?.title ?? '概览'}`} oninput={(event) => scrub(event.currentTarget.valueAsNumber)} style:--fill={`${elapsed / track.duration * 100}%`}/>
        {#each track.ends.slice(0,-1) as end}<i style:left={`${end / track.duration * 100}%`}></i>{/each}
      </div>
      <span class="time">{clock(elapsed)} / {clock(track.duration)}</span>
    </div>
    <div class="trace-list">
      <div class="trace-row headings"><span>时间</span><span>步骤</span><span>位置</span><span>动作</span><span>消息内容</span></div>
      {#each story.steps as entry, index}
        {const active = $derived(index === moment.step)}
        <button class={['trace-row', {future: index > moment.step && elapsed > 0}]} aria-current={active ? 'step' : undefined} onclick={() => seek(index)}>
          <span>{clock(track.ends[index - 1] ?? 0)}</span><span>{entry.title}</span><span>{entry.place}</span><span>{entry.action}</span>
          <span>{active ? message : index < moment.step ? entry.output : !elapsed ? entry.hint : ''}</span>
        </button>
      {/each}
    </div>
  </section>
</main>

<style>
  .stage { background-image: none; }
  .stage:has(:global(.scene)) { background-image: radial-gradient(ellipse, var(--active), transparent 75%), radial-gradient(var(--grid) 1.5px,transparent 1.5px); background-size: auto, 21px 21px; }
  .stage :global(.scene) { position: absolute; width: 100%; height: calc(100% - 70px); top: 26px; fill: var(--text); font-size: 22px; font-weight: 660; text-anchor: middle; }
  .stage:has(:global(.scene)) .launch { bottom: 3%; }
  .launch { position: absolute; bottom: 6%; height: 37px; min-width: 128px; font-size: 14px; border-radius: 4px; box-shadow: 0 0 26px #1e69ed33; }
  .example { border-left: 3px solid var(--blue); background: var(--inset); color: var(--blue); padding: 10px 12px; white-space: pre-line; }
  .following, footer { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; margin-top: 10px; color: var(--blue); font-size: 12px; }
  a:hover { text-decoration: underline; }
  time { color: var(--muted); margin-left: auto; }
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
    .time { margin-right: 3px; }
    .example { padding: 6px 10px; }
    .experiment > div { margin: 7px 0; }
    .trace-row { grid-template-columns: 43px minmax(101px, 1fr) 1.5fr; }
    .trace-row span { padding-inline: 4px; }
  }
</style>
