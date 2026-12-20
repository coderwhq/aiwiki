<script lang="ts">
  import { answerFor, historyLines } from './conversation';
  import { ease, type SceneProps } from '../timeline';

  let { frame, option }: SceneProps = $props();
  let included = $derived(option === 0);
  let answer = $derived(answerFor(option));
  let link = $derived(frame.at(2, .06, .7));
  let reply = $derived(frame.at(3, 0, .65));
  let scan = $derived(frame.at(1, .05, .9));
  let idle = $derived(frame.step === -1);
</script>

<svg class="scene" viewBox="0 0 800 440" role="img" aria-label={`聊天记录共两条，本次发出${included ? '两' : '一'}条。${reply ? answer : ''}`}>
  <defs>
    <linearGradient id="scan"><stop stop-color="var(--blue)" stop-opacity="0"/><stop offset="1" stop-color="var(--blue)" stop-opacity=".5"/></linearGradient>
  </defs>
  {#each [32, 462] as left, side}
    {const color = $derived(side ? 'var(--mint)' : 'var(--blue)')}
    <g transform={`translate(${left} 58)`}>
      <rect width="306" height="248" rx="12" stroke={color} stroke-opacity=".7" fill="var(--inset)" stroke-width="2"/>
      <path d="M0 60H306" stroke={color} opacity=".35"/>
      {#if side}
        <g transform="translate(33 31)" stroke={color} fill="none" stroke-width="2.5">
          <path d="M-18 0Q0-23 18 0Q0 23-18 0Z"/><circle r="5" fill={color}/>
        </g>
      {:else}
        <path d="M23 19h23v19H33l-10 7zM29 26h11m-11 6h6" fill="none" stroke={color} stroke-width="2.5" stroke-linejoin="round"/>
      {/if}
      <text x="60" y="39" text-anchor="start" fill={color}>{side ? '模型能看到的' : '你的聊天记录'}</text>
      <text x="270" y="39" fill={color}>{side ? (idle ? '?' : Number(scan > .48 && included) + Number(scan > .94)) : 2}</text>
    </g>
  {/each}
  {#each historyLines as line, index}
    {const top = $derived(166 + index * 84)}
    {const sent = $derived(included || index === 1)}
    {const check = $derived(frame.at(0, .1 + index * .36, .42 + index * .36))}
    {const fly = $derived(sent ? frame.at(1, .02 + index * .32, .61 + index * .32) : 0)}
    <g transform={`translate(0 ${top})`}>
      <g opacity={sent ? 1 : 1 - check * .54}>
        <rect x="48" y="-31" width="274" height="62" rx="8" fill="var(--active)" stroke="var(--frame)"/>
        <rect x="64" y="-12" width="24" height="24" rx="5" stroke="var(--blue)" fill="var(--inset)" stroke-width="2"/>
        <path d={sent ? 'M69 0l5 6 10-12' : 'M70-6l12 12m0-12L70 6'} pathLength="1" stroke-dasharray={`${check} 1`} fill="none" opacity={check} stroke={sent ? 'var(--mint)' : 'var(--tip)'} stroke-width="3.5" stroke-linecap="round"/>
        <text x="205" y="8">{line}</text>
      </g>
      <path d="M340 0h112m-11-9 11 9-11 9" fill="none" stroke="var(--frame)" stroke-dasharray="6 5" stroke-width="2"/>
      {#if !sent}
        <g opacity={check}><circle cx="400" r="17" fill="var(--inset)" stroke="var(--tip)" stroke-width="2"/><path d="M391 0h18" stroke="var(--tip)" stroke-width="3"/></g>
      {/if}
      <rect x="478" y="-31" width="274" height="62" rx="8" fill="none" stroke="var(--frame)" stroke-width="1.5" stroke-dasharray="6 5"/>
      {#if fly > 0}
        <g transform={`translate(${205 + fly * 410} ${Math.sin(fly*Math.PI) * (index ? 22 : -22)})`} opacity={ease(fly*8)}>
          <rect x="-137" y="-31" width="274" height="62" rx="8" fill="var(--inset)" stroke="var(--mint)" stroke-width="2"/>
          <rect x="-137" y="-31" width="274" height="62" rx="8" fill="var(--mint)" opacity=".1"/>
          <text y="8" fill="var(--mint)">{line}</text>
        </g>
      {:else if idle || !sent}
        <text x="615" y="8" fill="var(--muted)">{idle ? '···' : '未发送'}</text>
      {/if}
    </g>
  {/each}
  {#if scan > 0 && scan < 1}
    <rect x={373+scan*366} y="121" width="36" height="182" fill="url(#scan)" opacity={Math.sin(scan*Math.PI)}/>
  {/if}
  <g stroke="var(--tip)" fill="none" stroke-width="3" opacity={ease(link * 12)}>
    <path d={included ? 'M571 234V183H679' : 'M571 234V202H488'} pathLength="1" stroke-dasharray={`${link} 1`}/>
    <circle cx="571" cy="250" r="16"/>
    {#if included}<path d="M626 183h47" stroke-width="5" opacity={link}/>
    {:else}<text x="470" y="210" fill="var(--tip)" stroke="none" opacity={link}>?</text>{/if}
  </g>
  <g transform={`translate(${615-430*reply} 354)`}>
    <rect x="-138" y="-29" width="276" height="58" rx="28" fill="var(--inset)" stroke={reply ? 'var(--mint)' : 'var(--frame)'} stroke-width="2"/>
    <text y="8" fill={reply ? 'var(--mint)' : 'var(--bright)'}>{reply ? answer.slice(0, Math.round(frame.fraction * 1.5 * answer.length)) : link > .6 ? (included ? '它 → 小猫 → 汤圆' : '它 → 缺少线索') : '它指的是谁？'}</text>
  </g>
</svg>
