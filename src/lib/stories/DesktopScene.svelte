<script lang="ts">
  import { sales, salesTask } from './skydive';
  import type { SceneProps } from '../timeline';
  import Pointer from './Pointer.svelte';

  let { frame, option }: SceneProps = $props();
  let task = $derived(salesTask(option));
  let question = $derived(frame.step < 0 ? task.question : task.question.slice(0, Math.ceil(frame.at(0, 0, .65) * task.question.length)));
  let writing = $derived(frame.step === 1 ? Math.min(1, frame.fraction * 1.25) : Number(frame.step > 1));
  let advice = $derived(task.advice.slice(0, Math.ceil(writing * task.advice.length)));
  let scan = $derived(frame.at(2, .03, .72));
  let located = $derived(frame.at(2, .72, .97));
  let select = $derived(frame.at(3, 0, .36));
  let paint = $derived(frame.at(3, .48, .81));
  let filled = $derived(frame.at(3, .84, .96));
  let checked = $derived(frame.at(4, .08, .67));
  let cellTop = $derived(234 + task.row * 44);
  let pointerLeft = $derived(502 + select * 196 - paint * 12 + 31 * Math.sin(paint * Math.PI));
  let pointerTop = $derived(353 + (cellTop - 353) * select + (136 - cellTop) * paint);
  let chatFocus = $derived(frame.at(1, .02, .28) - frame.at(1, .76, 1));
  let tableFocus = $derived(frame.at(2, 0, .24) - frame.at(4, .52, .9));
</script>

<svg class="scene" viewBox="0 0 800 440" role="img" aria-label={`${task.question}。${advice}${filled ? `${task.cell} 已标黄` : ''}`}>
  <g>
    <path d="M400 62V78H193V98M400 78H607V98" stroke="var(--frame)" stroke-width="2" fill="none" opacity={1-chatFocus-tableFocus}/>
    <rect x="235" y="6" width="330" height="56" rx="28" fill="var(--active)" stroke="var(--blue)" stroke-width="2"/>
    <text x="400" y="42" fill="var(--bright)" font-size="24">{question}</text>
    {#each [193,607] as centerX}
      <circle cx={400 + (centerX-400)*frame.at(0,.6,.95)} cy={78+20*frame.at(0,.78,1)} r="5" fill="var(--blue)" opacity={frame.step === 0 ? 1 : 0}/>
    {/each}
    <g opacity={Math.max(0, 1 - tableFocus * 2)} transform={`translate(${193 + 207*chatFocus} 248) scale(${1 + .16*chatFocus - .3*tableFocus}) translate(-193 -248)`}>
      <rect x="20" y="98" width="346" height="299" rx="12" fill="var(--inset)" stroke="var(--blue)" stroke-width="2"/>
      <path d="M20 155H366" stroke="var(--frame)"/>
      <path d="M47 114h30v21H60l-9 7v-7h-4z" stroke="var(--blue)" stroke-width="2.5" fill="none"/>
      <text x="210" y="135" fill="var(--blue)">文字聊天 · 无工具</text>
      <g opacity={frame.step < 1 ? 1 : 0}>
        <rect x="52" y="198" width="282" height="71" rx="12" fill="var(--active)"/>
        <text x="193" y="241">{question}</text>
        <text x="193" y="347" fill="var(--muted)">只收到这句话</text>
      </g>
      <g opacity={frame.at(1,0,.14)}>
        <rect x="42" y="189" width="302" height="112" rx="12" fill="var(--active)"/>
        <text x="64" y="231" text-anchor="start" fill="var(--bright)">{advice.slice(0, 11)}</text>
        <text x="64" y="271" text-anchor="start" fill="var(--bright)">{advice.slice(11)}</text>
        <text x="193" y="356" fill="var(--blue)" opacity={frame.at(1,.75,.98)}>给出建议，表格没变</text>
      </g>
    </g>
    <g opacity={Math.max(0, 1 - chatFocus * 2)} transform={`translate(${607 - 207*tableFocus} 248) scale(${1 + .16*tableFocus - .3*chatFocus}) translate(-607 -248)`}>
      <rect x="434" y="98" width="346" height="299" rx="12" fill="var(--inset)" stroke="var(--mint)" stroke-width="2"/>
      <path d="M434 160H780M434 212H780M434 256H780M434 300H780M434 344H780M480 160V388M612 160V388" stroke="var(--frame)" fill="none"/>
      <text x="542" y="137" fill="var(--mint)">Skydive</text>
      <rect x="637" y="110" width="126" height="39" rx="6" fill="var(--line)"/>
      <rect x="651" y="119" width="22" height="21" rx="3" fill="#ffcd42"/>
      <text x="717" y="137">填充</text>
      <text x="457" y="194" fill="var(--muted)">1</text><text x="546" y="194">商品</text><text x="696" y="194">销量</text>
      <rect x="613" y={cellTop-21} width="166" height="42" fill="#ffcd42" opacity={filled}/>
      {#each sales as row, index}
        <g transform={`translate(0 ${234+index*44})`}>
          <text x="457" y="8" fill="var(--muted)">{index+2}</text>
          <text x="546" y="8">{row.product}</text>
          <text x="696" y="8" fill={index === task.row && filled > .5 ? '#182338' : 'var(--bright)'}>{row.count}</text>
        </g>
      {/each}
      {#if scan > 0 && scan < 1}
        <g transform={`translate(0 ${211+scan*177})`}>
          <rect x="612" y="-20" width="167" height="35" fill="var(--mint)" opacity=".16"/>
          <path d="M612 0H779" stroke="var(--mint)" stroke-width="3"/>
        </g>
      {/if}
      <g opacity={located}>
        <rect x="612" y={cellTop-22} width="167" height="44" stroke={select === 1 ? 'var(--blue)' : 'var(--mint)'} stroke-width="3.5" fill="none" stroke-dasharray={select === 1 ? 'none' : '7 4'}/>
        <rect x="775" y={cellTop+18} width="8" height="8" fill="var(--blue)" opacity={select}/>
        <path d={`M745 ${cellTop}l7 7 14-16`} pathLength="1" stroke-dasharray={`${checked} 1`} stroke="#125936" fill="none" stroke-width="4" stroke-linecap="round"/>
      </g>
      {#if frame.step === 3 && select > 0 && paint < 1}
        <path d={`M502 353L698 ${cellTop}Q760 188 686 136`} stroke="var(--mint)" fill="none" opacity=".5" stroke-dasharray="5 5" stroke-width="2"/>
      {/if}
      <Pointer left={pointerLeft} top={pointerTop} click={paint > 0 ? frame.at(3, .8, .99) : frame.at(3, .36, .49)}/>
    </g>
  </g>
</svg>
