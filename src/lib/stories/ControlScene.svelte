<script lang="ts">
  import { Hand, MessageCircle, Square } from '@lucide/svelte';
  import { control, interventions } from './skydive';
  import type { SceneProps } from '../timeline';
  import Pointer from './Pointer.svelte';

  let { frame, option, choose }: SceneProps = $props();
  const icons = [MessageCircle, Hand, Square];
  const colors = ['var(--blue)', 'var(--tip)', 'var(--violet)'];
  let decision = $derived(interventions[option]);
  let typed = $derived(frame.step < 0 ? 1 : frame.at(0,.06,.78));
  let approach = $derived(frame.at(0,.72,1.35));
  let intervention = $derived(frame.at(2,0,.32));
  let change = $derived(frame.at(2,.36,.83));
  let editing = $derived(option === 1 && change > .5);
  let modified = $derived(option === 0 && change > .5);
  let text = $derived(`今天 ${modified ? '16' : '15'}:00 开会。`);
  let tint = $derived(intervention ? colors[option] : 'var(--mint)');
  let left = $derived(359 + approach*252 - (option === 2 ? 0 : change*292));
  let top = $derived(211 + approach*81 - (option === 2 ? 0 : change*88));
</script>

<div class="choices" role="group" aria-label={control.experiment}>
  {#each control.options as label, index}
    {const Icon = $derived(icons[index])}
    <button class="control" aria-label={`现在${label}`} aria-pressed={index === option} style:--tint={colors[index]} onclick={() => choose(index, 2)}>
      <Icon size={14}/>{label}
    </button>
  {/each}
</div>
<svg class="scene" viewBox="0 0 800 440" role="img" aria-label={`给小林的草稿，${text} ${frame.step >= 2 ? decision.result : '未发送'}`}>
  <g transform={`translate(400 210) scale(${1 + frame.at(1,.08,.55)*.055 - change*.055}) translate(-400 -210)`}>
    <rect x="106" y="47" width="588" height="296" rx="16" fill="var(--inset)" stroke={tint} stroke-width="2"/>
    <circle cx="161" cy="93" r="26" fill="var(--active)"/>
    <text x="161" y="101" fill="var(--blue)">林</text>
    <text x="233" y="101" fill="var(--bright)">小林</text>
    <text x="603" y="101" fill="var(--muted)">草稿</text>
    <path d="M106 136h588" stroke="var(--frame)"/>
    <rect x="137" y="163" width="526" height="78" rx="8" fill="var(--panel)" stroke={editing ? tint : 'var(--frame)'} stroke-width="2"/>
    <g opacity={frame.at(1,.13,.51) * (1 - change)}>
      <rect x="262" y="176" width="139" height="52" rx="4" fill="var(--tip)" opacity=".15"/>
      <path d="M260 225 Q337 231 400 225" stroke="var(--tip)" stroke-width="3" fill="none"/>
    </g>
    {#if modified}<rect x="262" y="176" width="139" height="52" rx="4" fill="var(--mint)" opacity=".2"/>{/if}
    <text x="182" y="214" font-size="31" text-anchor="start" fill="var(--bright)" textLength={Math.max(1,353* Math.round(text.length*typed)/text.length)} lengthAdjust="spacingAndGlyphs">{text.slice(0, Math.round(text.length*typed))}</text>
    {#if frame.step === 0 || editing}
      <path d={`M${editing ? 310 : 185 + 353*typed} 183v38`} stroke={tint} stroke-width="3"/>
    {/if}
    <g opacity={option === 2 ? 1 - .7*change : 1}>
      <rect x="542" y="266" width="121" height="52" rx="7" fill="var(--primary)"/>
      <text x="602" y="300" fill="white">发送</text>
    </g>
    {#if frame.step === 1}
      <rect x="534" y="258" width="137" height="68" rx="10" stroke="var(--tip)" stroke-width="3" stroke-dasharray={`${1 - frame.progress} 1`} pathLength="1" fill="none"/>
    {/if}
    <g fill={tint} opacity={frame.at(1,0,.27)}>
      <text x="155" y="299" text-anchor="start">{frame.step < 2 ? '请复核时间' : frame.step === 2 ? decision.instruction : decision.result}</text>
    </g>
    <g opacity={option === 2 ? 1-change : 1}>
      <Pointer {left} {top} color={tint} click={option === 2 ? 0 : frame.at(2,.8,1)}/>
    </g>
    {#if intervention > 0 && option === 2}
      <g opacity={intervention} transform={`translate(603 292) scale(${intervention})`}>
        <circle r="37" stroke={tint} stroke-width="3" fill="var(--inset)"/><rect x="-13" y="-13" width="26" height="26" rx="3" fill={tint}/>
      </g>
    {/if}
  </g>
  <g transform="translate(400 398)">
    {#if editing}
      {#each Array(11) as _, index}
        <rect x={index*36-196} y="-19" width="30" height="30" rx="5" stroke={tint} fill={index === 5 ? tint : 'var(--inset)'}/>
      {/each}
    {:else}
      <text y="6" fill={tint}>{frame.step < 2 ? '会议改到 16:00，怎么处理？' : option === 2 ? '操作已取消 · 消息未发送' : '按新要求修改时间'}</text>
    {/if}
  </g>
</svg>

<style>
  .choices { position: absolute; top: 10px; display: flex; gap: 7px; z-index: 1; }
  button[aria-pressed=true], button:hover { color: var(--tint); border-color: var(--tint); }
</style>
