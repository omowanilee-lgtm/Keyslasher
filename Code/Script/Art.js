export const heroes = ["Kuro", "Ember", "Mint", "Nova"];
const colors = ["#ffc243", "#ff7061", "#5ce8cb", "#bba2ff"];
export function sprite(i) {
  const ink = "#100f27",
    accent = colors[i];
  const ears = [
    "M8 16V4L20 14H30L42 4V20",
    "M7 20L3 1L20 14H30L46 1L42 21",
    "M12 16V1H19V15H29V1H36V16",
    "M6 22V10H14V6H20V2H28V6H34V10H42V22",
  ][i];
  return `<svg viewBox="0 0 52 56" aria-hidden="true" shape-rendering="crispEdges">
<path fill="${ink}" d="M7 16H11V12H37V16H42V31H38V35H33V40H39V49H36V55H25V50H21V55H9V49H6V41H12V34H7Z"/>
<path fill="#48416e" stroke="${ink}" stroke-width="2" d="${ears}Z"/>
<path fill="#302d53" d="M10 16H39V28H10ZM15 36H32V46H15Z"/>
<path fill="#645988" d="M11 16H22V18H14V22H11Z"/>
<path fill="${ink}" d="M14 21H42V29H14Z"/>
<path fill="${accent}" d="M19 22H23V27H19ZM34 22H38V27H34ZM11 31H39V35H32V37H14V35H11ZM12 32H5V29H0V36H5V39H12ZM20 41H26V44H20Z"/>
<path fill="white" d="M19 22H21V24H19ZM34 22H36V24H34ZM45 37V24H50V35H48V37Z"/>
<path fill="${accent}" d="M40 36H51V39H40Z"/><path fill="${ink}" d="M44 39H47V48H44Z"/>
</svg>`;
}
