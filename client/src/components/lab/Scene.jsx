import {
  Apple,
  Bike,
  BriefcaseBusiness,
  Coffee,
  Footprints,
  ShoppingBasket,
  TrainFront,
  Utensils,
} from 'lucide-react';

const cues = [
  [Footprints, Bike, 'Jemand ist am Abend im Park unterwegs.'],
  [Bike, Footprints, 'Ein Fahrrad steht vor einem Haus.'],
  [ShoppingBasket, Apple, 'Ein Korb mit Obst vor dem Laden.'],
  [TrainFront, BriefcaseBusiness, 'Ein Zug vor den Häusern der Stadt.'],
  [Footprints, BriefcaseBusiness, 'Ein Wanderweg in den Bergen.'],
  [Coffee, Utensils, 'Kaffee und Besteck auf dem Tisch vor einem Café.'],
];
export default function Scene({ index }) {
  const [Main, Detail, description] = cues[index];
  const sunset = index === 0;
  const shop = index === 2 || index === 5;
  return (
    <svg role="img" aria-label={description} viewBox="0 0 640 185" className="w-full rounded-2xl">
      <rect width="640" height="185" fill={sunset ? '#f3a880' : '#b9e0ec'} />
      <circle cx="500" cy={sunset ? 90 : 49} r="34" fill="#ffebad" />
      <path
        d="M50 45h145a18 18 0 0 0-25-15 36 36 0 0 0-65 2q-34-8-55 13M318 67h95q-9-15-28-12a22 22 0 0 0-42 2q-19-3-25 10"
        fill="#ffffff"
        opacity=".78"
      />
      <path d="M0 118 122 53l76 48L318 17l127 98 88-40 107 49v61H0Z" fill="#739aa1" />
      <path d="m270 51 48-34 49 38-34-12-11 12-18-13Z" fill="#f4f4e9" />
      <path d="M0 103Q182 145 344 103T640 110V185H0Z" fill="#82a987" />
      <path d="M310 104q130 34-32 81h213q16-60-181-81" fill="#f5d9a8" />
      {[52, 105, 580, 620].map((x, i) => (
        <g key={x} transform={'translate(' + x + ' ' + (i % 2 ? 110 : 126) + ')'}>
          <path d="M0 22v-55" stroke="#825642" strokeWidth="8" />
          <path d="M-26 1 0-66 26 1Z" fill={i % 2 ? '#235553' : '#337467'} />
        </g>
      ))}
      {index !== 4 && (
        <g transform="translate(405 45)">
          <path d="M0 35h129v63H0z" fill="#fff2d4" />
          <path d="M-12 35 15 0H115L142 35Z" fill="#ae4e34" />
          <rect x="16" y="52" width="48" height="32" rx="2" fill="#42727c" />
          <path d="M87 98V52h25v46" fill="#995641" />
          {shop &&
            Array.from({ length: 8 }, (_, i) => (
              <rect
                key={i}
                x={i * 17 - 4}
                y="35"
                width="17"
                height="15"
                rx="4"
                fill={i % 2 ? '#f4e8c7' : '#d65735'}
              />
            ))}
        </g>
      )}
      <ellipse cx="205" cy="164" rx="99" ry="9" fill="#284d47" opacity=".23" />
      {index === 5 && <rect x="87" y="151" width="232" height="14" rx="7" fill="#87503a" />}
      <Main x="127" y="55" width="104" height="104" color="#1d3942" strokeWidth="1.35" fill="#f7c974" />
      <Detail x="226" y="99" width="56" height="56" color="#1d3942" fill="#e87956" />
    </svg>
  );
}
