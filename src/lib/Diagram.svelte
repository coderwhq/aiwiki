<script lang="ts">
  import { number, percent, type Simulation } from './simulations';
  import Network from './Network.svelte';

  let { demo, step, fraction, matrix }: { demo: Simulation; step: number; fraction: number; matrix: boolean } = $props();
  const colors = ['var(--blue)', 'var(--accent)', 'var(--mint)', 'var(--tip)'];
  const positions = [145, 400, 655];
  const clamp = (value: number) => Math.min(1, Math.max(0, value));
  const progress = $derived(clamp(fraction * 1.15));
  const plotX = (value: number, bound: number) => 400 + value * 297 / bound;
  const plotY = (value: number, bound: number) => 360 - (value / bound) ** 2 * 270;
</script>

{#snippet box(center: number, top: number, width: number, label: string, color: string, intensity = 1)}
  <g transform={`translate(${center} ${top})`} opacity={.5 + intensity * .5}>
    <rect x={-width / 2} y="-27" {width} height="54" fill="var(--panel)" />
    <rect x={-width / 2} y="-27" {width} height="54" fill={color} fill-opacity={.04 + intensity * .12} stroke={color} stroke-width="1.7" />
    <text fill={color} y="7">{label}</text>
  </g>
{/snippet}

{#snippet flow(path: string, amount: number, color: string, width = 2)}
  <path d={path} fill="none" stroke="var(--frame)" stroke-width={width} stroke-dasharray="5 5" opacity=".65" />
  {#if amount > 0}
    <path d={path} fill="none" stroke={color} stroke-width={width} pathLength="100" stroke-dasharray={`${100 * amount} 100`}/>
    {#if amount < 1}
      <path d={path} fill="none" stroke="var(--bright)" stroke-width={width+4} stroke-linecap="round" pathLength="100" stroke-dasharray="1 102" stroke-dashoffset={-100*amount} />
    {/if}
  {/if}
{/snippet}

{#if demo.id === 'network'}
  <Network {demo} {step} {fraction} {matrix}/>
{:else}
  <svg viewBox="0 0 800 420" role="img" aria-label={`${demo.steps[step].title}。${demo.steps[step].output}`}>
    {#if demo.id === 'gradient'}
      {const bound = $derived(Math.max(3.25, ...demo.points.map(Math.abs)))}
      {const previous = $derived(demo.points[Math.max(0, step - 1)])}
      {const current = $derived(previous + (demo.points[step] - previous) * (1 - Math.cos(Math.PI * progress)) / 2)}
      {const horizontal = $derived(plotX(current, bound))}
      {const vertical = $derived(plotY(current, bound))}
      <g class="axes">
        <path d="M50 360 H755 M400 380 V35" />
        <path d="M103 90 H697 M103 292.5 H697" stroke-dasharray="6 6" opacity=".44" />
      </g>
      <g fill="var(--muted)">
        <text x="466" y="44">损失 L(w)</text><text x="743" y="337">参数 w</text>
        {#each [-1, -0.5, 0, 0.5, 1] as scale}<text x={400 + scale * 297} y="392">{Number(number(bound * scale))}</text>{/each}
        <text x="55" y="96">{number(bound ** 2)}</text>
      </g>
      <path d="M103 90 Q400 630 697 90" stroke="var(--accent)" stroke-width="3.5" fill="none"/>
      {#if step === 0}
        {const slope = $derived(120 * current / bound)}
        {@render flow(`M${horizontal-66} ${vertical+slope} l132 ${-2*slope}`, progress, colors[3], 3)}
      {/if}
      {#each demo.points.slice(0, step) as point, index}
        {const next = $derived(index === step - 1 ? current : demo.points[index + 1])}
        <line x1={plotX(point, bound)} y1={plotY(point, bound)} x2={plotX(next, bound)} y2={plotY(next, bound)} stroke="var(--blue)" stroke-width="2" stroke-dasharray="6 5"/>
        <circle cx={plotX(point, bound)} cy={plotY(point, bound)} r="6" fill="var(--blue)"/>
      {/each}
      <g transform={`translate(${horizontal} ${vertical})`} fill="var(--mint)">
        <circle r="11"/><circle r="21" opacity=".19"/>
        <text y="-33">w = {number(current)}</text>
      </g>
    {:else if demo.id === 'tokens'}
      {const scan = $derived(progress * demo.tokens.length)}
      <text x="400" y="37" fill="var(--muted)">{step === 3 ? '还原文本' : '原始文本'}</text>
      <text x="400" y="92" class="sentence" fill="var(--bright)">{step === 3 ? demo.tokens.slice(0, Math.ceil(scan)).join('') : demo.sentence}</text>
      {#if step === 0}<path d={`M${400 - demo.sentence.length * 16} 103h${demo.sentence.length * 32 * progress}`} stroke="var(--blue)" stroke-width="4"/>{/if}
      {#each demo.tokens as token, index}
        {const width = $derived(Math.min(156, 690 / demo.tokens.length))}
        {const center = $derived(400 + (index - (demo.tokens.length - 1) / 2) * width)}
        {const color = $derived(colors[index % 4])}
        {const tokenProgress = $derived(step > 1 ? 1 : step === 1 ? clamp(scan - index) : 0)}
        {const idProgress = $derived(step > 2 ? 1 : step === 2 ? clamp(scan - index) : 0)}
        {#if step === 3}
          {@render flow(`M${center} 313 V180 Q${center} 132 400 111`,clamp(scan-index),color)}
        {:else}
          {@render flow(`M400 111 Q${center} 130 ${center} 191`, tokenProgress, color)}
          {@render flow(`M${center} 245 V313`, idProgress, color)}
        {/if}
        {@render box(center, 218, width - 16, token, color, tokenProgress)}
        {@render box(center, 340, width - 16, `${demo.ids[index]}`, color, idProgress)}
      {/each}
      <text x="400" y="402" fill="var(--muted)">Token ID</text>
    {:else if demo.id === 'embedding'}
      <g class="axes" transform="translate(400,210)">
        {#each [-3, -2, -1, 1, 2, 3] as tick}
          <path d={`M${tick * 50} -180 v360 M-190 ${tick * 50} h380`} opacity=".25" stroke-dasharray="4 4"/>
        {/each}
        <path d="M-290 0 H290 M0 193 V-193"/>
      </g>
      <text x="690" y="238" fill="var(--muted)">维度 1</text><text x="455" y="28" fill="var(--muted)">维度 2</text>
      <text x="383" y="235" fill="var(--muted)">0</text>
      {#each demo.coordinates as coordinate, index}
        {const order = $derived(demo.pair.indexOf(index))}
        {const color = $derived(order < 0 ? 'var(--muted)' : colors[order])}
        {const horizontal = $derived(400 + 50 * coordinate[0])}
        {const vertical = $derived(210 - 50 * coordinate[1])}
        {const offset = $derived(coordinate[0] < 0 ? -40 : 40)}
        <g opacity={order < 0 ? .68 : 1}>
          {#if order >= 0}
            {const length = $derived(Math.hypot(...coordinate))}
            {const scale = $derived(step === 0 ? clamp(progress * 2 - order) : step === 2 ? 1 - progress * (1 - 1 / length) : step === 3 ? 1 / length : 1)}
            <g transform={`translate(400 210) rotate(${Math.atan2(-coordinate[1],coordinate[0])*180/Math.PI})`}>
              <path d={`M0 0 H${length*50}`} stroke={color} stroke-dasharray="4 5" opacity=".6"/>
              <path d={`M0 0 H${scale * length * 50} l-12 -6 m12 6 l-12 6`} stroke={color} stroke-width="3" fill="none"/>
            </g>
            <circle cx={horizontal} cy={vertical} r="15" fill={color} opacity=".2"/>
          {/if}
          <circle cx={horizontal} cy={vertical} r="6" fill={color}/>
          <text x={index === 3 ? horizontal : horizontal + offset} y={index === 3 ? vertical + 33 : vertical + 6} fill={color}>{demo.words[index]}</text>
        </g>
      {/each}
      {const first = $derived(demo.coordinates[demo.pair[0]])}
      {const second = $derived(demo.coordinates[demo.pair[1]])}
      {#if step === 1}
        {const ratio = $derived((first[0] * second[0] + first[1] * second[1]) / (first[0]**2 + first[1]**2))}
        {@render flow(`M${400+50*second[0]} ${210-50*second[1]} L${400+50*ratio*first[0]} ${210-50*ratio*first[1]}`,progress,colors[3])}
      {:else if step === 3}
        {const angle = $derived(demo.angle * progress * Math.sign(first[1]*second[0] - first[0]*second[1]))}
        <path transform={`translate(400 210) rotate(${Math.atan2(-first[1],first[0])*180/Math.PI})`} d={`M37 0 A37 37 0 0 ${angle > 0 ? 1 : 0} ${37*Math.cos(angle)} ${37*Math.sin(angle)}`} fill="none" stroke="var(--tip)" stroke-width="3"/>
        {@render box(655, 355, 158, `θ ≈ ${(Math.abs(angle)*180/Math.PI).toFixed(1)}°`, colors[3])}
      {/if}
    {:else if demo.id === 'attention'}
      {@render box(400, 45, 178, `查询 · ${demo.words[demo.query]}`, colors[0])}
      {#each demo.words as word, index}
        {const center = $derived(positions[index])}
        {const weight = $derived(demo.weights[index])}
        {const amount = $derived(step === 0 ? progress : step === 1 ? clamp(progress*3-index) : 1)}
        {const fill = $derived(step < 2 ? 0 : step === 2 ? progress : 1)}
        {@render flow(`M400 72 Q400 112 ${center} 145`, amount, colors[step === 0 ? 0 : 1], 2 + 14 * weight * fill)}
        {@render box(center, 172, 162, word, colors[1], amount)}
        <text x={center} y="231" fill="var(--text)">{step > 1 ? percent(weight) : `得分 ${demo.scores[index]}`}</text>
        <rect x={center - 82} y="246" width="164" height="9" fill="var(--line)"/>
        <rect x={center - 82} y="246" width={weight * 164 * fill} height="9" fill="var(--mint)"/>
        <text x={center} y="287" fill="var(--muted)">V = {demo.values[index]}</text>
        {#if step === 3}{@render flow(`M${center} 299 Q400 310 400 350`, progress, colors[2], 1 + weight * 8)}{/if}
      {/each}
      {#if step === 3}{@render box(400, 377, 205, `输出 ${number(demo.output)}`, colors[2], progress)}{/if}
    {:else}
      {@render box(400, 49, 310, demo.question, colors[0])}
      {#each demo.sources as source, index}
        {const center = $derived(positions[index])}
        {const matched = $derived(demo.matched && index === demo.query)}
        {const amount = $derived(step === 0 ? progress : step === 1 ? clamp(progress * 3 - index) : Number(matched))}
        {const color = $derived(step < 2 ? colors[0] : matched ? colors[2] : colors[1])}
        {@render flow(`M400 76 Q400 105 ${center} 156`, amount, color)}
        {@render box(center, 183, 228, source, color, amount)}
        <text x={center} y="244" fill={color}>相关度 {number(demo.scores[index])}</text>
        {#if step >= 2 && matched}{@render flow(`M${center} 257 Q400 290 400 328`, step === 2 ? progress : 1, colors[2])}{/if}
      {/each}
      {#if !demo.matched && step === 2}
        {@render flow('M84 271 H716',progress,colors[3],3)}
      {/if}
      {#if step >= 2}
        {@render box(400, 355, 315, step === 3 ? demo.answer.slice(0, Math.ceil(progress * demo.answer.length)) : demo.matched ? '资料已匹配' : '未达到门槛', demo.matched ? colors[2] : colors[3])}
      {/if}
    {/if}
  </svg>
{/if}

<style>
  svg { width: 98%; height: calc(100% - 58px); top: 43px; position: absolute; }
  text { font-size: 20px; font-weight: 575; text-anchor: middle; }
  .axes { stroke: var(--muted); stroke-width: 1.6; fill: none; }
  .sentence { font-size: 32px; }
  @media (max-width: 660px) { text { font-size: 23px; } }
</style>
