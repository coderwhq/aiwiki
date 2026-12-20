<script lang="ts">
  import Devices from './Devices.svelte';
  import { Layers, MessagesSquare } from '@lucide/svelte';
  import { dialogue, playback } from './dialogue';
  import { ease, type SceneProps } from './timeline';

  let { frame, option }: SceneProps = $props();
  let chat = $state(false);
  let story = $derived(dialogue(option));
  let moment = $derived(playback(story, frame));
  const blue = 'var(--blue)';
  const violet = 'var(--violet)';
  const green = 'var(--mint)';
  const amber = 'var(--tip)';
  const overview = [480, 270, 1];
  const closeup = [192, 266, 1.31];
  const context = [708, 258, 1.21];
  const framing = [
    [overview, closeup, [343, 259, 1.26]],
    [[343, 259, 1.26], [480, 153, 1.5], context],
    [context, context, context],
    [context, [648, 282, 1.38], [648, 282, 1.38]],
    [[648, 282, 1.38], overview, overview],
    [overview, closeup, overview]
  ];
  function camera(step: number, progress: number) {
    if (step < 0) return overview;
    const [start, middle, end] = framing[step];
    const enter = ease(progress / (step === 4 ? .115 : .23));
    const exit = ease((progress - .73) / .27);
    return start.map((value, index) => value + (middle[index] - value) * enter + (end[index] - middle[index]) * exit);
  }
  let step = $derived(moment.step);
  let fraction = $derived(moment.fraction);
  let view = $derived(camera(step, moment.reduced && step === 0 ? .5 : fraction));
  let outgoing = $derived(step === 0 && !moment.reduced ? ease((fraction - .63) / .37) : 0);
  let returning = $derived(moment.generated % 1);
  let tokenIndex = $derived(Math.min(story.reply.length - 1, Math.floor(moment.generated)));
  let trace = $derived(step === 2 ? ease((fraction - .2) / .53) : 0);
  let compute = $derived(step === 2 ? trace : step === 3 ? 1 - ease((fraction - .74) / .26) : step === 4 && !moment.reduced ? Math.sin(returning * Math.PI) : 0);
  let final = $derived(step === 5 ? ease(fraction * 4) : 0);
  let visibility = $derived.by(() => {
    const zoom = ease(fraction / .21);
    const restore = ease((fraction - .64) / .32);
    switch (step) {
      case 0: return [1, moment.reduced ? 0 : 1 - zoom + restore, 1 - zoom];
      case 1: return [1 - zoom, 1 - restore, restore];
      case 2: return [0, 0, 1];
      case 3: return [0, 0, 1];
      case 4: return [ease(fraction * 8), ease(fraction * 8), 1];
      case 5: return [1, 1 - zoom + restore, 1 - zoom + restore];
      default: return [1, 1, 1];
    }
  });
  const tokenX = (index: number) => (index - (story.tokens.length - 1) / 2) * 87;
</script>

{#snippet pulse(horizontal: number, vertical: number, color: string, amount: number)}
  <g transform={`translate(${horizontal} ${vertical})`} fill={color}>
    <circle r={8 + amount * 17} opacity={.25 * (1 - amount)}/>
    <circle r="7" opacity=".55"/><circle r="4" stroke="var(--bright)" stroke-width="1.8"/>
  </g>
{/snippet}

{#snippet bubble(horizontal: number, vertical: number, label: string, color: string, width: number, height = 44)}
  <g transform={`translate(${horizontal} ${vertical})`}>
    <rect x={-width/2} y={-height/2 + 4} {width} {height} rx="6" fill="var(--page)" opacity=".6"/>
    <rect x={-width/2} y={-height/2} {width} {height} rx="6" fill="var(--inset)" stroke={color} stroke-width="1.8"/>
    <rect x={-width/2} y={-height/2} {width} {height} rx="6" fill={color} opacity=".12"/>
    <text y="7" fill={color}>{label}</text>
  </g>
{/snippet}

<div class="views">
  <button class="control" aria-pressed={!chat} onclick={() => chat = false}><Layers size={14}/>流程动画</button>
  <button class="control" aria-pressed={chat} onclick={() => chat = true}><MessagesSquare size={14}/>聊天窗口</button>
</div>
{#if chat}
  <div class="messages">
    <div class="outgoing">{moment.typed}<span class={{cursor: step === 0 && moment.typed !== story.question}}></span></div>
    {#if step >= 1}
      <div class="incoming"><img src="/mark.svg" alt="AI"/>{moment.response}<span class={{cursor: step < 5}}></span></div>
    {/if}
  </div>
{:else}
<svg class={['world', {idle: step < 0}]} viewBox="0 0 960 540" role="img" aria-label={`${story.question} ${moment.response}`}>
  <defs>
    <pattern id="ground" width="100" height="50" patternUnits="userSpaceOnUse">
      <path d="M0 0 100 50M0 50 100 0" stroke="var(--grid)" stroke-width="1.3"/>
      <path d="M48 25h4m-2-2v4" stroke="var(--frame)" opacity=".38"/>
    </pattern>
  </defs>
  <g transform={`translate(480 270) scale(${view[2]}) translate(${-view[0]} ${-view[1]})`}>
    <rect x="-900" y="-900" width="2760" height="2340" fill="url(#ground)"/>
    <g fill="url(#aura)">
      <ellipse cx="176" cy="353" rx="206" ry="130" color={blue} opacity={visibility[0] * (step === 0 ? .89 : .48)}/>
      <ellipse cx="480" cy="195" rx="176" ry="118" color={violet} opacity={visibility[1] * (step === 1 ? 1 : .55)}/>
      <ellipse cx="778" cy="307" rx="191" ry="164" color={green} opacity={visibility[2] * (.45 + .55 * compute)}/>
    </g>
    <g fill="none" stroke-linecap="round">
      {#each [['M214 308 401 215',blue], ['M559 215 681 276',violet], ['M691 366H283',green]] as [path,color], index}
        {const active = $derived(index === 0 ? step === 0 : index === 1 ? step === 1 : step === 4)}
        <g opacity={visibility[index] * visibility[(index + 1) % 3]}>
          <path d={path} stroke={color} stroke-width="9" opacity={active ? .16 : .055}/>
          <path d={path} stroke={color} stroke-width="2.4" opacity={active || step === -1 ? .85 : .32} stroke-dasharray="6 8" class="wire"/>
        </g>
      {/each}
      <g stroke-width="3" stroke-linejoin="round">
        <path d="m297 257 12 4-4 11" stroke={blue} opacity={visibility[0]*visibility[1]}/>
        <path d="m618 236 4 11-12 4" stroke={violet} opacity={visibility[1]*visibility[2]}/>
        <path d="m487 359-10 7 10 7" stroke={green} opacity={visibility[2]*visibility[0]}/>
      </g>
    </g>
    <Devices scan={moment.split} {compute} {visibility} typed={moment.typed.length / story.question.length} received={moment.response.length / story.answer.length}/>

    <g fill="var(--bright)" class="labels">
      <text x="174" y="459" opacity={visibility[0]}>你的电脑</text>
      <text x="480" y="286" opacity={visibility[1]}>分词器</text>
      <text x="778" y="459" opacity={visibility[2]}>大语言模型</text>
    </g>
    {#if step < 0}
      <text x="480" y="401" fill={green}>逐段回复</text>
      <text x="306" y="237" transform="rotate(-26.6 306 237)" fill={blue}>发送问题</text>
      <text x="633" y="223" transform="rotate(26.6 633 223)" fill={violet}>文字块</text>
    {/if}

    {#if step < 1 || step >= 4}
      <g opacity={step === 0 ? 1 - outgoing : step === 4 ? ease(fraction * 8) : 1}>
        <path d="M146 143 115 215" stroke={blue} stroke-width="2" stroke-dasharray="4 5"/>
        <g class="question">{@render bubble(177, 120, moment.typed, blue, 272, 52)}</g>
        {#if step === 0 && moment.typed.length < story.question.length}
          <path d={`M${181 + moment.typed.length * 10} 108v24`} stroke={blue} stroke-width="2"/>
        {/if}
        {#if moment.response}
          <g transform={`translate(0 ${-8 * final})`}>
            {@render bubble(284, 191, moment.response, green, Math.max(134, moment.response.length * 22 + 35), 47)}
          </g>
        {/if}
      </g>
    {/if}
    {#if step === 0 && outgoing > 0}
      {const horizontal = $derived(214 + 187 * outgoing)}
      {const vertical = $derived(308 - 93 * outgoing)}
      <g opacity={ease(outgoing * 6)}>
        {@render pulse(horizontal, vertical, blue, outgoing)}
        {@render bubble(horizontal, vertical - 45, story.question, blue, 224, 40)}
      </g>
    {/if}
    {#if step === 1}
      <g opacity={1 - ease(fraction * 6)}>{@render bubble(401, 170, story.question, blue, 224, 40)}</g>
    {/if}

    {#if step === 1 || step === 2}
      {const linking = $derived(step === 2)}
      {const first = $derived(tokenX(story.clues[0]))}
      {const last = $derived(tokenX(story.clues[1]))}
      {#if linking}
        <g transform="translate(716 157)" opacity={ease(fraction * 5)}>
          <path d={`M${first} -22 Q${(first+last)/2} -102 ${last} -22`} fill="none" stroke={amber} pathLength="1" stroke-width="2.5" stroke-dasharray={`${trace} 1`}/>
          {#each [first,last] as start}
            <path d={`M${start} 22 Q${start} 53 62 50`} fill="none" stroke={amber} stroke-width="2" pathLength="1" stroke-dasharray={`${ease(trace*2-1)} 1`}/>
          {/each}
          <g opacity={ease(trace * 3 - 2)}>
            {@render bubble(0, -84, story.focus, amber, 305, 40)}
          </g>
        </g>
      {/if}
      {#each story.tokens as token, index}
        {const separated = $derived(ease(moment.split * story.tokens.length - index))}
        {const flight = $derived(linking ? 1 : ease((fraction - .61 - (story.tokens.length - 1 - index) * .035) / .24))}
        {const spacing = $derived((story.tokens.slice(0,index).join('').length + token.length / 2 - story.question.length / 2) * 20)}
        {const start = $derived(480 + spacing + (tokenX(index) - spacing) * ease(moment.split * 2))}
        {const horizontal = $derived(start + 236 * flight)}
        {const vertical = $derived(59 + 98 * flight - 22 * Math.sin(flight * Math.PI))}
        {const color = $derived(linking && story.clues.includes(index) && trace > 0 ? amber : violet)}
        <g opacity={linking ? 1 : ease(fraction * 5)} transform={`translate(${horizontal} ${vertical})`}>
          <g opacity={separated * ease(moment.split * 3 - .5)}>{@render bubble(0, 0, '', color, 80, 40)}</g>
          <text fill={linking || separated ? color : 'var(--bright)'} y="7">{token}</text>
        </g>
      {/each}
    {/if}

    {#if step === 3}
      <g opacity={ease(fraction * 5)}>
        {@render bubble(770, 136, story.question, blue, 235, 43)}
        <g transform="translate(486 281)">
          <rect x="-148" y="-115" width="296" height="219" rx="7" fill="var(--inset)" stroke="var(--frame)" stroke-width="1.5"/>
          <text x="0" y="-79" fill="var(--bright)">下一块写什么？</text>
          {#each story.choices as choice, index}
            {const amount = $derived(ease((fraction - .12 - index*.11) / .29))}
            {const selected = $derived(index === story.selected && moment.chosen)}
            <g transform={`translate(0 ${-39 + index*53})`} fill={selected ? green : 'var(--text)'}>
              {#if selected}
                <rect x="-139" y="-22" width="278" height="44" rx="3" fill={green} opacity=".13"/>
                <path d={`M139 0Q166 0 187 ${39-index*53}`} stroke={green} stroke-width="2" fill="none" pathLength="1" stroke-dasharray={`${ease((fraction-.74)/.19)} 1`}/>
              {/if}
              <text x="-102" y="7">{choice}</text>
              <rect x="-65" y="-6" width="125" height="12" rx="2" fill="var(--line)"/>
              <rect x="-65" y="-6" width={1.25 * story.chances[index] * amount} height="12" rx="2" fill={selected ? green : blue}/>
              <text x="101" y="7">{Math.round(story.chances[index] * amount)}%</text>
            </g>
          {/each}
        </g>
        {#if moment.chosen}<g opacity={ease((fraction-.74)/.12)}>{@render bubble(778, 325, story.reply[0], green, 100)}</g>{/if}
      </g>
    {/if}

    {#if step === 4 || step === 5}
      {const flying = $derived(step === 4 && !moment.reduced && fraction < 1)}
      <g opacity={1-final}>
        <text x="778" y="71" fill="var(--muted)">第 {tokenIndex + 1} 次预测</text>
        {@render bubble(778, 111, story.question, blue, 262)}
        <g transform="translate(778 167)">
          {#each story.reply.slice(0,tokenIndex + 1) as token, index}
            {const distance = $derived((index - tokenIndex/2) * (story.reply.length > 4 ? 59 : 71))}
            <g transform={`translate(${distance} 0)`}>
              {@render bubble(0, 0, token, index === tokenIndex ? green : 'var(--muted)', story.reply.length > 4 ? Math.max(44,token.length*20+6) : 64, 38)}
            </g>
          {/each}
        </g>
      </g>
      {#if flying}
        {const travel = $derived(ease((returning - .1)/.72))}
        {const horizontal = $derived(691 - 408 * travel)}
        <g opacity={1 - ease((returning-.82)/.16)}>
          {@render pulse(horizontal, 366, green, travel)}
          {@render bubble(horizontal, 324, story.reply[tokenIndex], green, 96)}
        </g>
      {/if}
      {#if step === 5}<g opacity={final}>{@render bubble(778, 132, '结束标记', green, 145)}</g>{/if}
    {/if}
  </g>
</svg>
{/if}

<style>
  .messages { width: min(540px, 88%); font-size: clamp(16px, 1.2vw, 21px); color: var(--bright); }
  .messages > div { width: fit-content; padding: 13px 18px; border-radius: 14px; margin-block: 16px; }
  .outgoing { margin-left: auto; background: var(--active); }
  .incoming { display: flex; align-items: center; }
  .incoming img { width: 27px; margin-right: 12px; }
  .cursor { display: inline-block; width: 2px; height: 1em; background: var(--mint); vertical-align: middle; margin-left: 3px; }
  .world { position: absolute; inset: 0; height: 100%; width: 100%; overflow: visible; font-size: 20px; font-weight: 650; text-anchor: middle; }
  .labels { font-size: 23px; font-weight: 720; }
  @media (max-width: 700px) {
    .messages > div { padding: 6px 10px; margin-block: 6px; }
    .labels, .question { font-size: 27px; }
    .idle text { font-size: 25px; }
  }
  @media (prefers-reduced-motion: no-preference) {
    .idle .wire { animation: travel 1.45s linear infinite; }
  }
  @keyframes travel { to { stroke-dashoffset: -28; } }
</style>
