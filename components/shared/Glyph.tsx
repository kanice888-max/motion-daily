const paths = {
  up:"m6 15 6-6 6 6", down:"m6 9 6 6 6-6", check:"m4 12 5 5L20 6",
  copy:"M9 9h11v12H9z M15 6V3H4v12h2",
  show:"M2 12Q12 -3 22 12Q12 27 2 12Z M15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0",
  hide:"M3 3l18 18M9 5q7-2 13 7l-3 4M5 7l-3 5q6 9 14 6",
  upload:"M12 16V3m-5 5 5-5 5 5M4 15v5h16v-5",
  grip:"M9 6h.1m6 0h.1M9 12h.1m6 0h.1M9 18h.1m6 0h.1",
  time:"M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M12 7v5l3 2",
  close:"M6 6l12 12M6 18 18 6",
}
export function Glyph({name,size=19}:{name:keyof typeof paths;size?:number}){
  return <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" fill="none"
    stroke="currentColor" strokeWidth={name==="grip"?3:1.8} strokeLinecap="round" strokeLinejoin="round">
    <path d={paths[name]}/>
  </svg>
}
