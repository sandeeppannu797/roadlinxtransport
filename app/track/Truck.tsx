import type { StatusStage } from '@/lib/consignmentStatus';

/* A bonneted prime mover and a 13.7 m tri-axle curtainsider, side on and to
 * scale: 50 units to the metre, the ground at y 230. The curtain opens for
 * the stages where the freight isn't on the road (.truck-* in roadlinx.css). */

const range = (from: number, to: number, step: number) =>
  Array.from({ length: Math.floor((to - from) / step) + 1 }, (_, i) => from + i * step);

const C = {
  white: '#F5F7F9', light: '#DFE6EC', mid: '#B4C0CB', steel: '#8593A1', line: '#5B6A79',
  dark: '#26333F', tyre: '#10171E', blue: '#2A5178', glass: '#35506A', orange: '#E97B21',
  inside: '#1C2833', carton: '#B4946A', cartonLine: '#8C6F49', timber: '#9A7B52',
};

function Wheel({ x, steer = false }: { x: number; steer?: boolean }) {
  return (
    <g className="truck-wheel" style={{ transformOrigin: `${x}px 204px` }}>
      <circle cx={x} cy="204" r="26" fill={C.tyre} />
      <circle cx={x} cy="204" r="22.5" fill="none" stroke="#2E3943" strokeWidth="1" />
      <circle cx={x} cy="204" r="16" fill={C.mid} />
      <circle cx={x} cy="204" r="13.6" fill={steer ? C.light : C.steel} />
      {range(0, 324, 36).map((a) => (
        <circle key={a} cx={x} cy="192.6" r="1.7" fill={C.dark} transform={`rotate(${a} ${x} 204)`} />
      ))}
      <circle cx={x} cy="204" r="6" fill={C.light} stroke={C.line} strokeWidth="0.8" />
      <circle cx={x} cy="204" r="2.6" fill={C.steel} />
    </g>
  );
}

/** A wrapped pallet of cartons, strapped to the deck. */
function Pallet({ x, height }: { x: number; height: number }) {
  const top = 160 - height;
  return (
    <g>
      <path d={`M${x} 160h56v2.5h-56zM${x} 164.5h56v2h-56z`} fill={C.timber} />
      <path d={`M${x + 2} 162h6v3h-6zM${x + 25} 162h6v3h-6zM${x + 48} 162h6v3h-6z`} fill={C.timber} />
      <rect x={x + 1} y={top} width="54" height={height} fill={C.carton} />
      <path d={range(top + 16, 158, 16).map((y) => `M${x + 1} ${y}h54`).join('')} stroke={C.cartonLine} strokeWidth="0.8" />
      <path d={range(top, 144, 16).map((y, i) => (i % 2 ? `M${x + 28} ${y}v16` : `M${x + 19} ${y}v16M${x + 37} ${y}v16`)).join('')} stroke={C.cartonLine} strokeWidth="0.8" />
      <path d={`M${x + 28} ${top - 1}V166`} stroke={C.blue} strokeWidth="2" />
      <path d={`M${x + 21} ${top - 2}h14v5h-14z`} fill={C.orange} />
    </g>
  );
}

function Trailer({ loaded }: { loaded: boolean }) {
  return (
    <g>
      {/* Inside: far curtain, posts and the load */}
      <path d="M16 24h668v144H16z" fill={C.inside} />
      <path d={range(40, 660, 31).map((x) => `M${x} 28v138`).join('')} stroke="#263542" strokeWidth="1" />
      {loaded && [24, 84, 144, 204, 264, 324, 384, 444, 504, 564].map((x, i) => <Pallet key={x} x={x} height={i % 3 === 1 ? 80 : 96} />)}
      <path d="M180 24h5v144h-5zM347 24h5v144h-5zM514 24h5v144h-5z" fill={C.steel} />

      {/* Curtain: straps and buckles every 600 mm */}
      <g className="truck-curtain">
        <path d="M18 24h664v146H18z" fill={C.white} />
        <path d="M18 132h664v38H18z" fill={C.blue} />
        <path d={range(33, 663, 30).map((x) => `M${x} 26v106`).join('')} stroke={C.light} strokeWidth="1.6" />
        <path d={range(33, 663, 30).map((x) => `M${x} 132v41`).join('')} stroke="#1D3C5B" strokeWidth="1.6" />
        <path d={range(33, 663, 30).map((x) => `M${x - 2} 160h4v7h-4z`).join('')} fill={C.mid} />
      </g>
      <image className="truck-logo" href="/assets/img/roadlinx-logo.png" x="262" y="36" width="176" height="88" />

      {/* Frame: roof rail, bulkhead, rear post, side rail */}
      <path d="M10 15h682v9H10z" fill={C.light} />
      <path d="M10 23.5h682" stroke={C.steel} strokeWidth="1" />
      <path d="M680 15h12v163h-12zM10 15h9v163h-9z" fill={C.light} />
      <path d="M680 24v146M19 24v146" stroke={C.steel} strokeWidth="0.8" />
      <path d="M10 170h682v8H10z" fill={C.mid} />
      <path d="M10 177.5h682" stroke={C.line} strokeWidth="1" />
      <path d={range(40, 670, 90).map((x) => `M${x} 172.5h7v3h-7z`).join('')} fill={C.orange} />

      {/* Under the deck: chassis, toolbox, landing legs, mudguards, tail light */}
      <path d="M26 178h560v7H26z" fill={C.dark} />
      <path d="M302 183h104v24H302z" fill={C.mid} />
      <path d="M302 183h104v24H302zM354 183v24M350 194h-5M358 194h5" fill="none" stroke={C.line} strokeWidth="1" />
      <path d="M524 183h7v17h-7zM519 200h17v3h-17zM531 188l22-4" fill={C.steel} stroke={C.steel} strokeWidth="1.5" />
      <path d="M66 190a31 31 0 0 1 24-13M224 177a31 31 0 0 1 24 13" fill="none" stroke={C.steel} strokeWidth="3" />
      <path d="M58 185h4v30h-4z" fill={C.dark} />
      <path d="M10 180h6v9h-6z" fill="#C0392B" />
      <Wheel x={95} /><Wheel x={157} /><Wheel x={219} />
    </g>
  );
}

function PrimeMover() {
  return (
    <g>
      {/* Chassis, tanks, steps */}
      <path d="M572 184h350v9H572z" fill={C.dark} />
      <path d="M584 180h92l8 4H576z" fill={C.steel} />
      <rect x="728" y="176" width="92" height="30" rx="13" fill={C.light} />
      <path d="M728 188h92" stroke="#fff" strokeWidth="3" />
      <path d="M746 176v30M800 176v30" stroke={C.steel} strokeWidth="3" />
      <path d="M728 189a13 13 0 0 1 13-13h66a13 13 0 0 1 13 13v4a13 13 0 0 1-13 13h-66a13 13 0 0 1-13-13z" fill="none" stroke={C.line} strokeWidth="0.8" />

      {/* Roof fairing, sleeper and cab */}
      <path d="M716 72V34c0-4 3-7 7-7h14c26 2 47 17 62 41l3 4z" fill={C.white} />
      <path d="M716 72V34c0-4 3-7 7-7h14c26 2 47 17 62 41l3 4z" fill="none" stroke={C.steel} strokeWidth="0.8" />
      <path d="M714 70h86c7 0 11 2 14 8l19 42v56H714z" fill={C.white} />
      <path d="M714 142h119v34H714z" fill={C.blue} />
      <path d="M714 141.5h119" stroke={C.orange} strokeWidth="2.5" />
      <path d="M714 70h86c7 0 11 2 14 8l19 42v56H714z" fill="none" stroke={C.steel} strokeWidth="0.8" />
      {/* Sleeper locker, door, glass, handles */}
      <path d="M722 148h34v22h-34zM764 78v98M764 78h36c5 0 8 2 10 6l15 36v56" fill="none" stroke={C.line} strokeWidth="1" />
      <path d="M771 86h27c4 0 6 1 8 5l12 29h-47z" fill={C.glass} />
      <path d="M776 116l12-26h9l-12 26z" fill="#4A6985" />
      <path d="M814 80l19 40h-6l-17-38z" fill={C.dark} />
      <path d="M724 86h26v18h-26z" fill={C.glass} />
      <path d="M770 131h11" stroke={C.line} strokeWidth="2.4" strokeLinecap="round" />
      <path d="M760 98v50" stroke={C.steel} strokeWidth="2" strokeLinecap="round" />
      {/* Sun visor, clearance lights, horn */}
      <path d="M806 72l20 7-2 5-16-5z" fill={C.blue} />
      <path d="M742 25h5v3h-5zM764 33h5v3h-5z" fill={C.orange} />
      {/* Exhaust stack */}
      <path d="M702 34c0-7 2-12 7-15v159h-7z" fill={C.light} />
      <path d="M701 70h9v62h-9z" fill={C.mid} />
      <path d="M702.5 76v50M705.5 76v50M708.5 76v50" stroke={C.line} strokeWidth="0.8" />
      {/* Bonnet, guard, grille */}
      <path d="M833 120l84 8c14 2 22 9 24 22l3 46h-13a36 36 0 0 0-70 0h-28z" fill={C.white} />
      <path d="M833 158h28c7-9 19-15 35-15 20 0 34 9 41 24l6 0 1 29h-13a36 36 0 0 0-70 0h-28z" fill={C.blue} />
      <path d="M833 120l84 8c14 2 22 9 24 22l3 46" fill="none" stroke={C.steel} strokeWidth="0.8" />
      <path d="M843 131l62 5M843 137l62 5M843 143l40 3" stroke={C.mid} strokeWidth="1.4" />
      <path d="M833 120v76" stroke={C.line} strokeWidth="1" />
      <path d="M838 126h10v3h-10z" fill={C.steel} />
      <path d="M936 136c4 4 6 9 6 14l3 44h-6l-3-46z" fill={C.light} />
      <path d="M918 158h16l2 13h-15c-3 0-4-2-4-5z" fill="#EAF1F6" stroke={C.line} strokeWidth="0.8" />
      <path d="M912 160h4v9h-4z" fill={C.orange} />
      {/* Bumper and bullbar */}
      <path d="M930 196h22v14c0 3-2 5-5 5h-15z" fill={C.mid} />
      <path d="M953 214V140c0-4-2-7-5-9M960 212v-66" fill="none" stroke={C.light} strokeWidth="3.6" strokeLinecap="round" />
      <path d="M944 150h16M945 166h15M946 182h14M940 206h21" stroke={C.light} strokeWidth="3" strokeLinecap="round" />
      {/* Mirror and aerial */}
      <path d="M822 92l10-4M822 118l10 2" stroke={C.line} strokeWidth="1.6" />
      <rect x="829" y="86" width="7" height="35" rx="2.5" fill={C.dark} />
      <path d="M845 120V62" stroke={C.steel} strokeWidth="0.9" />
      {/* Drive guards and wheels */}
      <path d="M572 192a34 34 0 0 1 30-20h64a34 34 0 0 1 34 20" fill="none" stroke={C.steel} strokeWidth="3" />
      <Wheel x={603} /><Wheel x={668} /><Wheel x={896} steer />
    </g>
  );
}

/** Decorative: the status is always given in text beside it. */
export function Truck({ stage }: { stage: StatusStage | null | undefined }) {
  const open = stage === 'booked' || stage === 'depot' || stage === 'done';
  const moving = stage === 'transit' || stage === 'delivery';

  return (
    <svg className={`truck${open ? ' is-open' : ''}${moving ? ' is-moving' : ''}`} viewBox="0 0 972 231" aria-hidden="true">
      <PrimeMover />
      <Trailer loaded={stage === 'depot'} />
    </svg>
  );
}
