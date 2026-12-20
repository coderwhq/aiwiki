<svelte:options namespace="svg" />

<script lang="ts">
  let { scan, compute, typed, received, visibility }: {
    scan: number;
    compute: number;
    typed: number;
    received: number;
    visibility: number[];
  } = $props();
  const pins = Array.from({ length: 11 }, (_, index) => index * 8 + 11);
  const nodes = [[-45, 1], [-25, -10], [-19, 14], [1, 0], [22, 12], [25, -13], [45, -1]];
</script>

<defs>
  <linearGradient id="display" x2=".8" y2="1">
    <stop stop-color="#193976"/><stop offset="1" stop-color="#0d1b3d"/>
  </linearGradient>
  <linearGradient id="glass" x2=".85" y2="1">
    <stop stop-color="#5ef9d6" stop-opacity=".65"/><stop offset=".53" stop-color="#0d545f" stop-opacity=".9"/><stop offset="1" stop-color="#22cda8" stop-opacity=".53"/>
  </linearGradient>
  <linearGradient id="crystal" x2=".2" y2="1">
    <stop stop-color="#bfa4ff" stop-opacity=".7"/><stop offset="1" stop-color="#332969" stop-opacity=".9"/>
  </linearGradient>
  <radialGradient id="aura">
    <stop stop-color="currentColor" stop-opacity=".3"/><stop offset="1" stop-color="currentColor" stop-opacity="0"/>
  </radialGradient>
  <pattern id="keyboard" width="13" height="10" patternUnits="userSpaceOnUse">
    <rect width="10.5" height="7.5" rx="1" fill="#182d54" stroke="#78a9f8" stroke-width=".75"/>
  </pattern>
</defs>

{#snippet base(width: number, depth: number, top: string, side: string)}
  <g transform={`scale(${width / 100})`} stroke-width="1.9" stroke="currentColor">
    <path d={`M-100 0v${depth}l100 50 100-50v-${depth}`} fill={side}/>
    <path d={`M0 50v${depth}l100-50v-${depth}Z`} fill="#091529" fill-opacity=".6"/>
    <path d="M-100 0 0-50 100 0 0 50Z" fill={top}/>
    <path d="M-88 0 0-44 88 0 0 44Z" fill="none" opacity=".45" stroke-width="1"/>
  </g>
{/snippet}

<g transform="translate(174 344)" opacity={visibility[0]} stroke="#77aaff" stroke-linejoin="round" stroke-width="2.2">
  <path d="M-128 31 35-51 150 4-14 88Z" fill="#050d21" opacity=".4" stroke="none"/>
  <path d="M-112 16v9l95 48 145-73v-8" fill="#153975"/>
  <path d="M-17 64v9L128 0v-8" fill="#0d2146"/>
  <path d="M-112 16 32-56 128-8-17 64Z" fill="#1e3d76"/>
  <g transform="matrix(1 -.5 1 .5 -97 17)" stroke-width="1.6">
    <rect width="131" height="51" rx="3" fill="#101d36"/>
    <rect width="130" height="40" fill="url(#keyboard)" stroke="none"/>
    <rect x="29" y="41" width="71" height="7" rx="1" fill="#0d1d42" stroke-width=".8"/>
    <path d="M3 45H23M106 45H126"/>
    <rect x="40" y="57" width="51" height="24" rx="2" fill="#10244a"/>
  </g>
  <path d="M-112 16l-6-4V-102L26-174l6 4" fill="#254b8c"/>
  <g transform="matrix(1 -.5 0 1 -112 -98)">
    <rect width="144" height="114" rx="3" fill="#0a1432"/>
    <rect x="7" y="7" width="130" height="98" rx="1" fill="url(#display)" stroke-width="1.2"/>
    <path d="M7 21h130" stroke-width="1"/>
    <g stroke="none">
      {#each ['#ff91ab','#ffcd77','#53efcd'] as color, index}
        <circle cx={16 + 8 * index} cy="14" r="2.2" fill={color}/>
      {/each}
      <rect x="47" y="29" width="80" height="21" rx="4" fill="#316dde"/>
      <path d={`M55 37h${typed * 61}M55 43h${typed * 38}`} stroke="#cde8ff" stroke-width="2.6" stroke-linecap="round"/>
      <circle cx="22" cy="66" r="7" fill="#5cf9d1"/>
      <path d="M22 61v10m-5-5h10" stroke="#12335e"/>
      <rect x="35" y="56" width="79" height="23" rx="4" fill="#264d7a"/>
      {#if received}
        <path d={`M43 64h${Math.min(60,received * 100)}M43 71h${Math.max(0,received - .6) * 96}`} stroke="#60ffd3" stroke-width="3" stroke-linecap="round"/>
      {:else}
        {#each [43,51,59] as horizontal}<circle cx={horizontal} cy="67" r="2.2" fill="#90d9ff"/>{/each}
      {/if}
      <rect x="15" y="87" width="113" height="11" rx="3" fill="#112851" stroke="#456da7" stroke-width=".9"/>
      <path d="m116 90 7 3-7 3Z" fill="#84c4ff"/>
    </g>
  </g>
  <path d="m-6 63 15-7.5" stroke="#96d7ff" stroke-linecap="round"/>
</g>

<g transform="translate(480 188)" opacity={visibility[1]} color="#ac97ff" stroke-linejoin="round">
  <path d="M-105 31 0-23 105 31 0 85Z" fill="#050d21" opacity=".4"/>
  <g transform="translate(0 12)">{@render base(91, 14, '#211f50', '#443182')}</g>
  {@render base(91, 7, '#302761', '#9e7aff')}
  <path d="M-68 1 0-33 68 1 0 35Z" fill="#130f35" stroke="currentColor"/>
  {#each ['文', '字', '？'] as glyph, index}
    {const amount = $derived(Math.max(0, 1 - Math.abs(scan * 3 - index - .5) * 1.25))}
    <g transform={`translate(${(index - 1) * 36} ${(index - 1) * 18 - 13 * amount})`} stroke="#c1afff" stroke-linejoin="round">
      <path d="M-19-34v-7l40-20 6 3v43L-13 6l-6-3Z" fill="#6549ad" stroke-width="1.5"/>
      <g transform="matrix(1 -.5 0 1 -13 -38)">
        <rect width="40" height="44" rx="2" fill="url(#crystal)" stroke-width="1.6"/>
        <text x="20" y="30" font-size="22" fill="white" stroke="none">{glyph}</text>
        <rect width="40" height="44" fill="#f3f0ff" opacity={amount * .35} stroke="none"/>
      </g>
      <path d="m-19-41 6 3" fill="none"/>
    </g>
  {/each}
  {#each [0,1,2] as index}<path d={`M${-75+index*11} ${54+index*5.5-26}l7 3.5`} stroke="#e3d7ff" stroke-width="3"/>{/each}
  {#if scan > 0 && scan < 1}
    <path d="M-64-25 0-57 64-25 0 7Z" transform={`translate(0 ${-23 + 52 * scan})`} stroke="#efe6ff" stroke-width="2" fill="#b8adff" fill-opacity=".24"/>
  {/if}
</g>

<g transform="translate(778 332)" opacity={visibility[2]} color="#50e4cf" stroke-linejoin="round">
  <path d="M-132 40 0-26 132 40 0 106Z" fill="#050c16" opacity=".5"/>
  {#each [-1,1] as side}
    <g transform={`scale(${side} 1)`}>
      {#each pins as pin}
        <path d={`M${pin} ${73-pin*.5}l13 6.5v7`} stroke="#499aab" stroke-width="3" fill="none"/>
        <path d={`M${pin} ${73-pin*.5}l13 6.5`} stroke="#95ffed" stroke-width="1.4"/>
      {/each}
    </g>
  {/each}
  {@render base(116, 13, '#0e3747', '#14646e')}
  <g transform="translate(0 -15)">{@render base(96, 12, '#123954', '#0f515c')}</g>
  <g transform="translate(0 -22)">{@render base(87, 7, '#113248', '#41d9bf')}</g>
  {#each [-1,1] as side}
    <path d={`M${side*74} -19v-69M${side*55} -10v-74M${side*37} 1v-78`} stroke="#50f5d3" stroke-width="1.4" opacity={.3 + compute * .5} stroke-dasharray="3 4"/>
  {/each}
  {#each [0, 1, 2] as index}
    <g transform={`translate(0 ${-39 - index*26 - compute*(index+1)*5})`}>
      {@render base(83, 6, 'url(#glass)', '#238a8a')}
      {#if index === 2}
        <text transform="matrix(1 .5 -1 .5 0 7)" font-size="29" letter-spacing="1" font-weight="900" fill="#e9fffa">LLM</text>
      {:else}
        <path d="M-45 1-25-10-19 14-45 1 1 0-25-10M-19 14 1 0 25-13 45-1 22 12 1 0M22 12 25-13" stroke="#8cffe9" stroke-width="1.5" fill="none"/>
        {#each nodes as node}<circle cx={node[0]} cy={node[1]} r={3 + compute} fill="#c5fff8"/>{/each}
      {/if}
    </g>
  {/each}
  <path d="M-97 55l40 20M64 72l32-16" stroke="#95ffed" stroke-width="2.6" transform="translate(0 -25)"/>
</g>
