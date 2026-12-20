<script lang="ts">
  import { frameIndex, number, percent, type Simulation } from './simulations';

  let { demo, step, fraction, matrix }: {
    demo: Extract<Simulation, { id: 'network' }>; step: number; fraction: number; matrix: boolean;
  } = $props();
  const names = ['输入层', '隐藏层 1', '隐藏层 2', '输出层'];
  const labels = ['红色度', '圆润度', '光滑度'];
  const colors = ['var(--blue)', 'var(--accent)', 'var(--accent)', 'var(--mint)'];
  const columns = [146, 346, 554, 754];
  const rows = [[121, 248, 375], [87, 194, 301, 408], [87, 194, 301, 408], [173, 323]];
  let active = $derived([0, 1, 1, 2, 3, 3][step]);
  let scan = $derived(fraction * rows[active].length);
  let row = $derived(frameIndex(fraction, rows[active].length));
  let values = $derived([demo.layers[0], step === 1 ? demo.raw : demo.layers[1], demo.layers[2], step === 4 ? demo.scores : demo.layers[3]]);
</script>

<svg viewBox="0 0 900 464" role="img" aria-label={`${demo.steps[step].title}。${demo.steps[step].output}`}>
  {#if matrix}
    {#each demo.weights as weights, layer}
      {const width = $derived(60 * weights[0].length)}
      <g transform={`translate(${150 + 296 * layer} 0)`}>
        <text y="58" class="title" fill={colors[layer+1]}>W{['₁', '₂', '₃'][layer]} · {weights.length} × {weights[0].length}</text>
        {#each weights as entries, index}
          {const selected = $derived(active === layer + 1 && row === index)}
          <g transform={`translate(${-width/2} ${97+index*54})`}>
            {#each entries as weight, column}
              <rect x={column * 60} width="58" height="52" fill={weight >= 0 ? 'var(--blue)' : 'var(--tip)'} fill-opacity={.04 + Math.abs(weight) * .29} />
              {#if step === 0 && layer === 0 && column === row}
                <rect x={column*60} width="58" height="52" stroke="var(--blue)" stroke-width="2" fill="var(--blue)" fill-opacity={.25 * Math.sin((scan - row)*Math.PI)}/>
              {/if}
              <text x={column*60+29} y="32" fill={weight === 0 ? 'var(--muted)' : 'var(--bright)'}>{weight.toFixed(1)}</text>
            {/each}
            {#if selected}
              <rect {width} height="52" fill="none" stroke="var(--blue)" stroke-width="2"/>
              <path d={`M0 51 H${width * (scan-row)}`} stroke="var(--mint)" stroke-width="4"/>
            {/if}
          </g>
        {/each}
        {#if layer === 0}
          <text y="357" fill="var(--text)">b₁</text>
          <text y="389" fill="var(--text)">[{demo.bias.join(', ')}]</text>
        {/if}
      </g>
    {/each}
    <text x="450" y="445" fill="var(--muted)">行对应目标神经元，列对应上一层的输入</text>
  {:else}
    {#each demo.weights as weights, layer}
      {#each weights as entries, destination}
        {#each entries as weight, source}
          {#if weight !== 0}
            {const start = $derived(columns[layer] + 36)}
            {const end = $derived(columns[layer+1] - 36)}
            {const sourceY = $derived(rows[layer][source])}
            {const targetY = $derived(rows[layer+1][destination])}
            {const selected = $derived(active === layer + 1 && row === destination)}
            {const path = $derived(`M${start} ${sourceY} L${end} ${targetY}`)}
            <path d={path} stroke={selected ? 'var(--blue)' : 'var(--frame)'} stroke-width={selected ? 2.3 : 1.4} opacity={selected ? .92 : .65} stroke-dasharray={weight < 0 ? '6 4' : undefined}>
              <title>权重 {weight}</title>
            </path>
            {#if selected && fraction < 1}
              {const progress = $derived((scan - row + source * .12) % 1)}
              <path d={path} pathLength="100" stroke="var(--blue)" stroke-width="4" stroke-linecap="round" stroke-dasharray="9 100" stroke-dashoffset={9 - progress * 100}/>
              <circle cx={start + progress * (end - start)} cy={sourceY + progress * (targetY - sourceY)} r="4.5" fill="var(--bright)" />
            {/if}
          {/if}
        {/each}
      {/each}
    {/each}
    {#each values as layerValues, layer}
      {const color = $derived(colors[layer])}
      <g transform={`translate(${columns[layer]} 0)`} style:color>
        <text class="title" y="23" fill={color}>{names[layer]}</text>
        {#each layerValues as value, index}
          {const selected = $derived(active === layer && index === row)}
          {const pulse = $derived(selected ? Math.sin((scan - row) * Math.PI) : 0)}
          <g transform={`translate(0 ${rows[layer][index]})`}>
            <title>{names[layer]} · {index + 1} · {number(value)}</title>
            {#if selected}
              <path d="M0 -36 62 0 0 36 -62 0Z" stroke="currentColor" stroke-width="2" fill="none" opacity={1 - .65 * pulse} transform={`scale(${1 + pulse * .28})`}/>
            {/if}
            <g transform={`translate(0 ${-pulse*8})`}>
              <path d="M-47 -5 0 20 47 -5 V12 L0 38 -47 12Z" fill="var(--panel)" stroke="currentColor" stroke-width="2"/>
              <path d="M0 20 V38 M-47 4 0 30 47 4" stroke="currentColor" stroke-width="1.5" fill="none"/>
              <path d="M-47 -5 0 20 V38 L-47 12Z" fill="currentColor" opacity=".22"/>
              <path d="M-47 -5 0 -31 47 -5 0 21Z" fill="var(--panel)" stroke="currentColor" stroke-width="2.3"/>
              <path d="M-47 -5 0 -31 47 -5 0 21Z" fill="currentColor" opacity={selected ? .39 : .13}/>
              <text y="1" fill="var(--bright)" class="value">{layer === 3 ? `${step === 4 ? 's' : 'p'}${index ? '₂' : '₁'}` : number(value)}</text>
              {#each [0, 1, 2] as pin}
                <path d={`M${9+6*pin} ${20-3.3*pin}v4`} stroke="currentColor" stroke-width="3"/>
              {/each}
            </g>
            {#if layer === 0}
              <text x="-96" y="-9" fill="var(--text)">{labels[index]}</text>
              <text x="-96" y="16" fill={color}>x{['₁','₂','₃'][index]}</text>
              {#if selected}<path d={`M-126 24h${Math.min(1, (scan-row)*1.5)*60}`} stroke="currentColor" stroke-width="3"/>{/if}
            {:else if layer === 3}
              <text x="96" y="-10" fill="var(--text)">{demo.classes[index]}</text>
              <text x="96" y="16" fill={color}>{step === 4 ? number(value) : percent(value)}</text>
            {/if}
          </g>
        {/each}
      </g>
    {/each}
  {/if}
</svg>

<style>
  svg { position: absolute; width: 98%; height: calc(100% - 60px); top: 49px; overflow: visible; }
  text { text-anchor: middle; font-weight: 580; font-size: 18px; }
  .title { font-size: 19px; font-weight: 700; }
  .value { font-size: 18px; font-weight: 740; font-stretch: 84%; }
  @media (max-width: 660px) {
    .title, text { font-size: 24px; }
    .value { font-size: 21px; }
  }
</style>
