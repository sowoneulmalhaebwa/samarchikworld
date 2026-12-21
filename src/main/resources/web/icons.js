const shapes = {
home:'M3 10 12 3 21 10V20H15V14H9V20H3Z',
calendar:'M5 5H19Q21 5 21 7V19Q21 21 19 21H5Q3 21 3 19V7Q3 5 5 5ZM7 3V7M17 3V7M3 10H21M8 14H9M14 14H15M8 17H9',
exchange:'M2 8H20L16 4M22 16H4L8 20',
campus:'M2 9 12 3 22 9ZM5 12V18M10 12V18M14 12V18M19 12V18M2 21H22',
moon:'M21 14A9 9 0 0 1 10 3 9.3 9.3 0 1 0 21 14Z',
sun:'M7 12a5 5 0 1 0 10 0a5 5 0 1 0-10 0M12 2V4M12 20V22M2 12H4M20 12H22M5 5L6.5 6.5M17.5 17.5L19 19M19 5L17.5 6.5M6.5 17.5L5 19',
bell:'M5 10A7 7 0 0 1 19 10Q19 15 21 17H3Q5 15 5 10ZM10 20Q12 23 14 20',
down:'M6 9 12 15 18 9',next:'M9 6 15 12 9 18',arrow:'M4 12H20M14 6 20 12 14 18',
plus:'M4 12H20M12 4V20',close:'M5 5 19 19M5 19 19 5',
cap:'M2 9 12 4 22 9 12 14ZM6 11V17Q12 21 18 17V11M22 9V16',
chat:'M21 11.5A9 8.5 0 0 1 8 19L3 21 4.5 16A9 8.5 0 1 1 21 11.5ZM8 12H8.1M12 12H12.1M16 12H16.1',
people:'M4 8A4 4 0 1 0 12 8A4 4 0 1 0 4 8M1 20Q1 14 8 14Q15 14 15 20M16 4Q22 8 16 12M18 15Q22 16 22 20',
clock:'M3 12A9 9 0 1 0 21 12A9 9 0 1 0 3 12M12 7V12L15 14',
spark:'M10 4Q11 12 18 13Q11 14 10 22Q9 14 2 13Q9 12 10 4ZM19 2V8M16 5H22',
goal:'M3 12A9 9 0 1 0 21 12A9 9 0 1 0 3 12M7 12A5 5 0 1 0 17 12A5 5 0 1 0 7 12M12 12H12.1',
send:'M2 10 22 2 14 22 11 13ZM11 13 22 2',check:'M4 13 9 18 20 6',
globe:'M2 12A10 10 0 1 0 22 12A10 10 0 1 0 2 12M2 12H22M12 2Q3 12 12 22Q21 12 12 2Z',
link:'M6 18 19 5M8 5H19V16',
};
function icon(key,size=20) {
  return `<svg aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="${shapes[key]}"/></svg>`
}
const brand = `<svg width="43" height="43" viewBox="0 0 44 44" fill="none" stroke="currentColor" stroke-width="2.1" aria-hidden="true">
<g transform="rotate(-28 22 22)"><circle cx="22" cy="22" r="15" fill="var(--mint)"/><ellipse cx="22" cy="22" rx="7" ry="15"/><path d="M9 14Q22 20 35 14M9 30Q22 24 35 30M7 19C-11 21 17 33 43 21M37 19L43 21L39 26" stroke-linejoin="round"/></g><path d="M36 1L37.5 5.5L42 7L37.5 8.5L36 13L34.5 8.5L30 7L34.5 5.5Z" fill="#edac39" stroke="none"/></svg>Samarchik World`
