<script lang="ts">
  import { pickName } from './conversation';
  import { clamp, type SceneProps } from '../timeline';

  let { frame, option, draw }: SceneProps = $props();
  const colors = ['var(--blue)', 'var(--violet)', 'var(--mint)'];
  let pick = $derived(pickName(option, draw));
  let rolling = $derived(frame.step === 1 ? clamp(frame.fraction / .83) : Number(frame.step > 1));
  let landed = $derived(rolling === 1);
  let target = $derived(option ? (pick.result.from + pick.result.to) / 2 : draw + .5);
  let turn = $derived((option ? 0 : 1080) + target * 3.6);
  let angle = $derived(-24 + (turn + 24) * (1 - (1 - rolling) ** 3));
  let tag = $derived(frame.at(2, 0, .5));
  let sweep = $derived(frame.step === -1 ? 1 : frame.at(0, 0, .82));
  let color = $derived(landed ? colors[pick.selected] : 'var(--muted)');
</script>

<svg class="scene" viewBox="0 0 800 440" role="img" aria-label={`${option ? '取最高分' : '概率转盘'} ${landed ? pick.result.name : '给小猫起个名字'}`}>
  <defs>
    <radialGradient id="wheel"><stop stop-color="var(--active)"/><stop offset="1" stop-color="var(--inset)"/></radialGradient>
  </defs>
  <g transform="translate(218 215)">
    <circle r="179" fill="url(#wheel)" stroke="var(--frame)" stroke-width="1.6"/>
    {#each pick.sectors as sector, index}
      {const amount = $derived(clamp((sweep * 100 - sector.from) / sector.weight))}
      {const middle = $derived((sector.from + sector.to) * Math.PI / 100)}
      {const chosen = $derived(landed && index === pick.selected)}
      <g opacity={landed && !chosen ? .4 : 1}>
        <g transform={`rotate(${sector.from*3.6-90})`} stroke={colors[index]} fill="none" stroke-dasharray={`${sector.weight*amount} 100`}>
          <circle r="86" stroke-width="132" pathLength="100" opacity={chosen ? .36 : .15}/>
          <circle r="151" stroke-width={chosen ? 10 : 5} pathLength="100"/>
        </g>
        <g fill={colors[index]} transform={`translate(${96*Math.sin(middle)} ${-96*Math.cos(middle)})`} opacity={amount}>
          <text y="-5">{sector.name}</text><text y="23">{sector.weight}%</text>
        </g>
      </g>
    {/each}
    {#each Array(100) as _, index}
      <path d={`M0 -169v${index % 5 ? 5 : 10}`} transform={`rotate(${index*3.6})`} stroke={index % 5 ? 'var(--frame)' : 'var(--bright)'} stroke-width="2"/>
    {/each}
    <g transform={`rotate(${angle})`}>
      <path d="M-6 16 0-60 6 16Z M-6-125 0-145 6-125Z" fill="var(--tip)" stroke="var(--inset)" stroke-width="2"/>
      <path d="M-10-185H10L0-161Z" fill="var(--tip)"/>
      <circle cy="-150" r="8" fill="var(--tip)" opacity=".55"/>
    </g>
    <circle r="20" stroke="var(--tip)" stroke-width="3" fill="var(--inset)"/><circle r="7" fill="var(--tip)"/>
  </g>
  <text x="594" y="63" fill="var(--bright)">{frame.step < 1 ? '给小猫起个名字' : option ? '选最大的色块' : landed ? `抽到第 ${draw + 1} 格` : '随机抽取一格'}</text>
  <g transform={`translate(594 ${195 - 10 * Math.sin(tag*Math.PI)})`} stroke-linejoin="round">
    <ellipse cy="110" rx="118" ry="20" fill={color} opacity=".1"/>
    <path d="M-92-27 -89-94 -36-60Q0-70 36-60L89-94 92-27C135 97-135 97-92-27Z" fill="var(--active)" stroke={color} stroke-width="4"/>
    <path d="m-78-72 25 17-27 14zM78-72 53-55 80-41Z" fill={color}/>
    <rect x="-77" y="-37" width="154" height="79" rx="34" fill="var(--inset)"/>
    {#each [-1,1] as side}
      <g transform={`scale(${side} 1)`} fill="none" stroke-linecap="round" stroke-width="5">
        <path d={landed ? 'M26 1q10-18 20 0' : 'M36-12v14'} transform={`translate(${landed ? 0 : -side * 7 * Math.sin(rolling*10)} 0)`} stroke="var(--mint)"/>
        <path d="M90 3l22-4m-21 16 21 4" stroke={color} stroke-width="3"/>
        <path d="M0 12q6 12 14 4" stroke="var(--text)" stroke-width="3"/>
      </g>
    {/each}
    <path d="M-51 57Q0 81 51 57" stroke={color} stroke-width="8" fill="none"/>
    <rect x="-52" y="64" width="104" height="49" rx="12" fill="var(--inset)" stroke={color} stroke-width="2.5"/>
    <text y="97" fill={color} font-size="27">{landed ? pick.result.name : '?'}</text>
  </g>
  <text x="595" y="369" fill={color}>{frame.step === 2 ? pick.reply.slice(0, Math.round(frame.fraction * 1.4 * pick.reply.length)) : landed ? `选中「${pick.result.name}」` : option ? '总选最高分' : '100 格 · 每格 1%'}</text>
</svg>
