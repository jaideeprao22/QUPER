// Vector concept plans. Dimensions here are drawing units for a schematic,
// independent of the quoted interior and terrace areas.
const box = (x, y, w, h, r = 0, fill = "#fafafe") =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}"/>`;
const path = (d, width = 1, ink = "currentColor") => `<path d="${d}" stroke="${ink}" stroke-width="${width}"/>`;
const label = (x, y, text, size = 10, anchor = "middle") =>
  `<text x="${x}" y="${y}" stroke="none" fill="#1f2f5c" font-size="${size}" text-anchor="${anchor}">${text}</text>`;
const group = (x, y, body, turn = 0) => `<g transform="translate(${x} ${y}) rotate(${turn})">${body}</g>`;
const wall = d => path(d, 4.5, "#232f57");
const door = (x, y, angle = 0) => group(x, y, path("M0 0v34M0 34A34 34 0 0 0 34 0"), angle);
const circle = (cx, cy, r, fill = "#fafafe") => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${fill}"/>`;
const oak = "#d9d7ef";

function bedroom(i) {
  const interior = box(2, 61, 96, 91, 0, "#e8e7ee")
    + box(4, 63, 44, 42) + path("M4 63l44 42m-44 0 44-42", .45)
    + box(62, 61, 35, 18) + box(66, 64, 27, 11, 4)
    + box(2, 120, 25, 18, 9)
    + label(61, 128, "Bath") + door(100, 112, 180)
    + wall("M100 59v19m0 34v42H0") + door(106, 59)
    + wall("M0 59H106m34 0h9v295")
    + box(4, 4, 74, 21, 0, oak) + path("M41 4v21M5 4l36 21 37-21", .5)
    + box(15, 160, 17, 17, 1, oak) + box(116, 160, 17, 17, 1, oak)
    + box(36, 159, 76, 84, 3, "#eef0fa") + box(40, 163, 31, 18, 3)
    + box(77, 163, 31, 18, 3) + path("M36 190h76m-76 6h76")
    + box(4, 215, 17, 56, 0, oak) + path("M4 215l17 28-17 28", .5)
    + label(74, 297, `Bedroom ${i + 1}`, 12) + box(108, 319, 29, 28, 10, "#eef0fa")
    + wall("M0 354h15m119 0h15") + path("M15 352h57m-4 4h66M70 351v6");
  return group(i * 149, 0, interior);
}

function commonSpace(beds) {
  const width = 292;
  const kitchen = box(91, 3, 198, 26, 0, oak) + box(104, 6, 36, 20, 3)
    + box(232, 6, 39, 20) + [241, 261].map(x=>circle(x,12,4)+circle(x,21,4)).join("")
    + box(113, 62, 138, 35, 2, oak) + label(182, 83, "Kitchen", 11)
    + [128, 164, 200, 236].map(x=>circle(x,108,8)).join("");
  const entry = wall("M80 0v31m0 40v25H0") + door(17, 0)
    + box(6, 73, 67, 20, 0, oak) + label(40, 57, beds === 4 ? "Private lift" : "Entry")
    + path("M17 -6v-23m-6 7 6-7 6 7", 1.5);
  const table = group(211, 161,
    [16, 46, 76].map(y=>box(-12,y,21,20,5) + box(46,y,21,20,5)).join("")
    + box(18, -13, 20, 21, 5) + box(18, 100, 20, 21, 5)
    + box(0, 0, 55, 108, 6, oak) + label(27, 58, "Dining", 11));
  const lounge = box(19, 153, 126, 157, 0, "#eef0fa")
    + box(6, 146, 36, 143, 6, "#e0d8ca") + [152,196,240].map(y=>box(15,y,26,43,4)).join("")
    + box(6, 145, 109, 36, 5, oak) + box(14,152,47,28,3) + box(62,152,47,28,3)
    + group(104, 262, box(0,0,38,38,9)+box(4,4,28,30,7), -24) + circle(79,221,21)
    + label(77, 332, "Living", 12) + box(161, 183, 15, 67, 0, oak)
    + box(162, 193, 5, 47, 0, "#475787")
    + wall("M0 354h21m104 0h17m126 0h24") + path("M21 352h53m-5 4h56m17-4h65m-6 4h67");
  return group(149*beds, 0, entry + kitchen + table + lounge
    + wall(`M${width} 0v144m0 174v36`) + path("M290 144v87m4-3v90"));
}

export function floorPlan(home) {
  const {beds} = home, span = beds*149 + 292;
  const right = (beds-2) * 36, left = beds === 4 ? 56 : 0;
  const depth = 54 + (beds-2)*12, width = span+right+left+56;
  const terrace = `M0 354h${span}V0h${right}V${354+depth}H-${left}V0H0Z`;
  const compass = group(width-55, 32, label(0,-10,"N",10) + path("M-6 20 0 0 6 20 0 15Z M0 0v15",1.2), beds === 2 ? 28 : -25);
  const drawing = `<path d="${terrace}" fill="url(#deck)"/>`
    + label(span/2, 358 + depth/2, `Terrace · ${home.terrace} m²`, 12)
    + group(span-112, 362, circle(32,depth/2-8,16) + box(0,depth/2-15,12,16,2) + box(52,depth/2-15,12,16,2))
    + wall(`M0 354V0H${beds*149+17}m34 0H${span}`)
    + path(`M0 354H${span}M${span} 0v354`, 1)
    + Array.from({length:beds}, (_,i) => bedroom(i)).join("") + commonSpace(beds);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${depth+460}" viewBox="0 0 ${width} ${depth+460}" role="img" aria-labelledby="title">
<title id="title">QUPER · ${home.name}, ${beds} bedrooms, ${home.area} m²</title>
<defs><pattern id="deck" width="6" height="6" patternUnits="userSpaceOnUse"><rect width="6" height="6" fill="#efeff6"/><path d="M0 0v6" stroke="#b6bad1" stroke-width=".75"/></pattern></defs>
<rect width="100%" height="100%" fill="#fafafe"/>
<g font-family="Arial,sans-serif" letter-spacing=".35" fill="none" stroke="#66719e" color="#66719e" stroke-width=".9">
${label(27,29,"QUPER   /   "+home.name.toUpperCase()+"    ·    "+home.area+" m²",13,"start")}
${compass}
${group(28+left,63,drawing)}
${label(28,depth+444,"Illustrative floor plan · Not to scale",11,"start")}
${label(width-28,depth+444,"Verbier, Switzerland",11,"end")}
</g>
</svg>\n`;
}
