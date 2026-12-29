const marks = [
  ['water', 'M5 28C15 30 15 12 28 12C36 12 39 22 33 25C27 29 23 19 30 19C22 17 23 34 39 29 M8 33Q15 39 24 32 M27 34Q34 38 40 33'],
  ['earth', 'M4 32 15 15 20 23 M14 32 27 10 42 33H21L27 23 30 28 M22 19 26 17 29 20 32 18 M7 36H33'],
  ['fire', 'M19 39C6 34 10 22 15 18Q15 23 18 24C17 16 27 13 23 5C37 13 28 24 32 25Q35 24 35 19C41 31 33 38 28 39C34 31 25 27 24 21C24 28 14 31 19 39Z'],
  ['air', 'M5 21H30C42 21 39 7 31 10C27 11 27 16 31 16 M10 16H18C25 16 22 7 17 11 M7 26H34C45 26 41 36 36 33 M12 31H22C30 31 27 41 21 37'],
]

export function Elements() {
  return <div className="elements" aria-hidden="true">
    {marks.map(([name,path]) =>
      <svg key={name} className={name} viewBox="0 0 54 54" fill="none" stroke="currentColor">
        <circle cx="27" cy="27" r="25" opacity=".55" strokeWidth=".9"/>
        <path d={path} transform="translate(4 4)" strokeWidth="1.85" strokeLinejoin="round" strokeLinecap="round"/>
      </svg>)}
  </div>
}
