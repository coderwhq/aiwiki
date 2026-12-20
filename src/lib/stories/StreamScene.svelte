<script lang="ts">
  import { clamp, type SceneProps } from '../timeline';
  import Pointer from './Pointer.svelte';

  let { option, frame }: SceneProps = $props();
  let live = $derived(option === 0);
  let idle = $derived(frame.step === -1);
  let position = $derived(idle ? 0 : (frame.step + frame.fraction) / 4);
  let head = $derived(131 + 616 * position);
  let approach = $derived(frame.at(0, .48, 1.54));
  let redirect = $derived(frame.at(2, live ? .02 : .38, .9));
  let blue = $derived(frame.at(3, .26, .55));
  let yellow = $derived(live ? 0 : frame.at(1, .65, .9));
  let changed = $derived(frame.at(1, .28, .63));
  let ink = $derived(blue > .5 ? 'var(--blue)' : yellow > .5 ? 'var(--tip)' : 'var(--frame)');
  const lanes = ['画面', '语音', '动作'];
  const colors = ['var(--mint)', 'var(--violet)', 'var(--blue)'];
  const peaks = Array.from({length: 88}, (_, index) => {
    const talking = (index > 1 && index < 19) || (index > 25 && index < 46);
    return talking ? 7 + 31 * Math.abs(Math.sin(index * 4.06) * Math.sin(index * .5)) : 3;
  });
</script>

<svg class="scene" viewBox="0 0 800 440" role="img" aria-label={`${live ? '实时音画' : '逐次截图'}，${changed > .5 ? '改成蓝色' : '涂黄色'}，${blue ? '已涂蓝' : yellow ? '已涂黄' : '尚未填色'}`}>
  <defs><clipPath id="played"><rect x="122" y="185" width={head-122} height="254"/></clipPath></defs>
  <rect x="23" y="18" width="322" height="143" rx="12" fill="var(--inset)" stroke="var(--violet)" stroke-width="2"/>
  <g transform="translate(68 87)" stroke="var(--violet)" stroke-width="3" fill="none" stroke-linecap="round">
    <circle r={25 + (frame.reduced ? 0 : Math.sin(position * 105) * 6)} opacity=".25"/>
    <rect x="-7" y="-17" width="14" height="25" rx="7"/><path d="M-14 0a14 14 0 0 0 28 0M0 14v6m-8 0H8"/>
  </g>
  <g transform={`translate(208 ${-17*changed})`}>
    <text y="73" fill="var(--tip)" opacity={1-.48*changed}>给方块涂黄色</text>
    <path d="M-74 65H74" stroke="var(--tip)" stroke-width="2" pathLength="1" stroke-dasharray={`${changed} 1`}/>
    <text y="122" fill="var(--blue)" opacity={idle ? .55 : changed}>等等，换成蓝色！</text>
  </g>
  <path d="M357 90h34m-9-9 9 9-9 9" fill="none" stroke="var(--frame)" stroke-width="3"/>
  <g transform="translate(402 18)">
    <rect width="375" height="143" rx="12" fill="var(--inset)" stroke="var(--mint)" stroke-width="2"/>
    <rect x="37" y="26" width="90" height="90" rx="8" fill={ink} stroke="var(--bright)" stroke-width="2"/>
    {#if frame.step === 3 && blue < 1}
      <circle cx="82" cy="71" r="25" stroke="var(--bright)" stroke-width="4" fill="none" stroke-dasharray="70 120" transform={`rotate(${frame.reduced ? 0 : frame.fraction*600} 82 71)`}/>
    {/if}
    {#each ['var(--tip)','var(--blue)'] as color, index}
      <g transform={`translate(${203 + index*96} 69)`}>
        <circle r="30" fill={color}/>
        <circle r="39" fill="none" stroke={color} stroke-dasharray="6 5" stroke-width="2" opacity={index ? changed : 1 - changed}/>
        <text fill="var(--page)" y="8">{index ? '蓝' : '黄'}</text>
      </g>
    {/each}
    <Pointer left={137 + (live ? 44 : 66)*approach + (live ? 118 : 96)*redirect} top={126 - approach*(live ? 31 : 57) - (live ? 26 : 0)*redirect + Math.sin(redirect*Math.PI)*24} click={redirect ? frame.at(2,.89,1.15) : yellow}/>
  </g>
  {#each lanes as lane, index}
    <g transform={`translate(0 ${224 + index*77})`}>
      <text x="64" y="8" fill={colors[index]}>{lane}</text>
      <rect x="112" y="-32" width="664" height="64" rx="5" fill="var(--inset)" stroke="var(--line)"/>
    </g>
  {/each}
  {#snippet tracks()}
    {#each Array(12) as _, index}
      {#if live || [0,6,11].includes(index)}
        <g transform={`translate(${131 + index*56} 224)`}>
          <rect x="-19" y="-18" width="38" height="36" rx="3" fill="var(--panel)" stroke="var(--mint)" stroke-width="2"/>
          <rect x="-14" y="-10" width="14" height="20" fill={index >= 10 ? 'var(--blue)' : !live && index >= 6 ? 'var(--tip)' : 'var(--frame)'}/>
          <path d="M2 1l6-7 6 7" stroke="var(--mint)" stroke-width="2" fill="none" transform={`translate(0 ${6*Math.sin(index)})`}/>
        </g>
      {/if}
    {/each}
    {#each peaks as peak, index}
      <rect x={132+index*7} y={301-peak/2} width="4" height={peak} rx="2" fill="var(--violet)"/>
    {/each}
    <path d={live ? 'M131 397H305Q362 397 440 388H747' : 'M131 397H465Q508 397 565 388H747'} fill="none" stroke="var(--blue)" stroke-width="4"/>
  {/snippet}
  <g opacity={idle ? .8 : .23}>{@render tracks()}</g>
  <g clip-path="url(#played)">{@render tracks()}</g>
  {#if !live}
    <text x="304" y="232" fill="var(--muted)" font-size="20">等待下一张截图</text>
  {/if}
  <text x="587" y="311" fill="var(--violet)" font-size="20">{changed > .6 ? '换成蓝色' : '涂黄色'}</text>
  {#each [live ? 289 : 380, 570, live ? 672 : 747] as center, index}
    {const tint = $derived(index ? 'var(--blue)' : 'var(--tip)')}
    <g opacity={idle || head >= center ? 1 : .45} fill={tint}>
      <circle cx={center} cy={index ? 388 : 397} r="7" stroke="var(--page)" stroke-width="2"/>
      <text x={index === 2 ? Math.min(center, 716) : center} y="373" font-size="19">{[live ? '移向黄' : '点黄色', '点蓝色', '看到蓝色'][index]}</text>
    </g>
  {/each}
  {#if !idle}
    <g transform={`translate(${head} 0)`}>
      <path d="M0 184V419" stroke="var(--mint)" stroke-width="9" opacity=".13"/>
      <path d="M0 184V419" stroke="var(--mint)" stroke-width="2.5"/>
      <path d="M-8 176H8L0 187Z" fill="var(--mint)"/>
    </g>
  {/if}
</svg>
