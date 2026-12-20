<script lang="ts">
  let { left, top, click = 0, color = 'var(--mint)' }: { left: number; top: number; click?: number; color?: string } = $props();
</script>

<g transform={`translate(${left} ${top})`}>
  {#if click > 0 && click < 1}
    <circle r={7 + click * 35} stroke={color} stroke-width="3" fill="none" opacity={1 - click}/>
    <circle r={click * 19} fill={color} opacity={.45 * (1 - click)}/>
  {/if}
  <path d="M0 0 5 31 12 23 19 36 26 32 19 19 30 18Z" fill={color} stroke="var(--page)" stroke-width="2.5" stroke-linejoin="round" transform={`scale(${1 - Math.sin(click * Math.PI) * .22})`}/>
</g>
