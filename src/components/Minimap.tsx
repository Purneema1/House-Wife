import React, { useEffect, useState } from 'react';
import { Compass, MapPin, Maximize2, X } from 'lucide-react';
import * as THREE from 'three';
import {
  CITY_DISTRICTS,
  PHEWA_LAKE,
  ROUNDABOUT_CENTERS,
  WINDING_ROADS,
} from '../game/three/cityWorld';
import { EAST_FOREST_KHOLA_PTS, HARPAN_KHOLA_PTS } from '../game/three/nepalWorld';
import { HOUSE_ROOMS, getHouseBounds } from '../game/three/house';
import { HouseLevel, RoomId } from '../game/types';
import { MinimapChannel, MinimapSnapshot } from './GameScene';

interface MinimapProps {
  level: HouseLevel;
  channel?: MinimapChannel;
  snapshot?: MinimapSnapshot;
  expanded?: boolean;
  onToggleExpanded?: () => void;
  onSelectMapPoint?: (worldX: number, worldZ: number, targetRoom?: RoomId) => void;
}

type ExpandedMapMode = 'valley' | 'neighborhood' | 'rooms';

const SAMPLED_CURVED_ROADS: Array<{ id: string; width: number; pts: [number, number][] }> =
  WINDING_ROADS.map((road) => {
    const curve = new THREE.CatmullRomCurve3(
      road.points.map(([x, z]) => new THREE.Vector3(x, 0, z)),
      Boolean(road.closed),
      'catmullrom',
      0.45
    );
    const segs = Math.max(14, road.points.length * 5);
    const pts: [number, number][] = [];
    for (let i = 0; i <= segs; i++) {
      const p = curve.getPointAt(i / segs);
      pts.push([p.x, p.z]);
    }
    return { id: road.id, width: road.width, pts };
  });

const NEIGHBORHOOD_LANDMARKS: Array<{
  label: string;
  x: number;
  z: number;
  room: RoomId;
  color: string;
}> = [
  { label: 'Home Yard', x: 0, z: 7.4, room: 'outdoor', color: 'bg-amber-500' },
  { label: 'Dream Mart Shop', x: -15.6, z: 9.0, room: 'outdoor', color: 'bg-orange-500' },
  { label: 'Skyline Office', x: 18.5, z: 9.0, room: 'outdoor', color: 'bg-sky-500' },
  { label: 'Pashupati Mandir', x: 28.6, z: 22.8, room: 'outdoor', color: 'bg-rose-600' },
  { label: 'Festival Pavilion', x: 10.0, z: 31.4, room: 'outdoor', color: 'bg-fuchsia-500' },
  { label: 'Suspension Bridge', x: 42.0, z: 22.5, room: 'outdoor', color: 'bg-cyan-500' },
  { label: 'Lalitpur City', x: -124.0, z: 74.0, room: 'outdoor', color: 'bg-amber-600' },
  { label: 'Pokhara Lakeside', x: -158.0, z: -12.0, room: 'outdoor', color: 'bg-sky-500' },
  { label: 'Phewa Lake', x: -200.0, z: 22.8, room: 'outdoor', color: 'bg-cyan-500' },
  { label: 'Surya Nagar City', x: 92.0, z: 74.5, room: 'outdoor', color: 'bg-indigo-500' },
  { label: 'Birat Metro', x: 268.0, z: 22.0, room: 'outdoor', color: 'bg-violet-600' },
  { label: 'East Himal Gazebo', x: 60.5, z: 22.5, room: 'outdoor', color: 'bg-emerald-600' },
  { label: 'Police Office', x: 71.0, z: 7.4, room: 'outdoor', color: 'bg-blue-700' },
  { label: 'West Dhadha Hill', x: -82.0, z: -28.0, room: 'outdoor', color: 'bg-emerald-500' },
  { label: 'East Dhadha Peak', x: 86.0, z: -28.0, room: 'outdoor', color: 'bg-green-600' },
  { label: 'Tribhuvan Airport', x: 136.0, z: 21.0, room: 'outdoor', color: 'bg-sky-600' },
  { label: 'Helipad (H)', x: 140.0, z: 42.8, room: 'outdoor', color: 'bg-rose-600' },
];

const DEFAULT_SNAPSHOT: MinimapSnapshot = {
  purnimaX: 0,
  purnimaZ: 1.4,
  purnimaYaw: Math.PI,
  umeshX: 2.2,
  umeshZ: 0.7,
  umeshVisible: true,
  currentRoom: 'living',
};

const RADAR_SCALE = 1.45;

function getExpandedProjection(level: HouseLevel, mode: ExpandedMapMode) {
  const bounds = getHouseBounds(level);
  const W = 640;
  const H = 380;
  const worldMinX =
    mode === 'rooms'
      ? bounds.minX - 1.2
      : mode === 'neighborhood'
        ? -58
        : Math.min(-360, bounds.minX - 2.0);
  const worldMaxX =
    mode === 'rooms'
      ? bounds.maxX + 1.2
      : mode === 'neighborhood'
        ? 82
        : Math.max(398, bounds.maxX + 4.0);
  const worldMinZ =
    mode === 'rooms'
      ? bounds.minZ - 1.0
      : mode === 'neighborhood'
        ? -14
        : Math.min(-205, bounds.minZ - 1.2);
  const worldMaxZ =
    mode === 'rooms'
      ? bounds.maxZ + 1.4
      : mode === 'neighborhood'
        ? 44
        : Math.max(195, bounds.maxZ + 12.0);

  const spanX = worldMaxX - worldMinX;
  const spanZ = worldMaxZ - worldMinZ;
  const scale = Math.min((W - 24) / spanX, (H - 24) / spanZ);
  const offsetX = (W - spanX * scale) / 2;
  const offsetY = (H - spanZ * scale) / 2;
  const toMapX = (wx: number) => offsetX + (wx - worldMinX) * scale;
  const toMapY = (wz: number) => offsetY + (wz - worldMinZ) * scale;
  return { bounds, W, H, worldMinX, worldMinZ, scale, offsetX, offsetY, toMapX, toMapY };
}

function getMiniRoomProjection(level: HouseLevel) {
  const bounds = getHouseBounds(level);
  const W = 160;
  const H = 116;
  const worldMinX = bounds.minX - 0.9;
  const worldMaxX = bounds.maxX + 0.9;
  const worldMinZ = bounds.minZ - 0.8;
  const worldMaxZ = bounds.maxZ + 1.0;
  const spanX = worldMaxX - worldMinX;
  const spanZ = worldMaxZ - worldMinZ;
  const scale = Math.min((W - 12) / spanX, (H - 12) / spanZ);
  const offsetX = (W - spanX * scale) / 2;
  const offsetY = (H - spanZ * scale) / 2;
  const toMapX = (wx: number) => offsetX + (wx - worldMinX) * scale;
  const toMapY = (wz: number) => offsetY + (wz - worldMinZ) * scale;
  return { bounds, W, H, worldMinX, worldMinZ, scale, offsetX, offsetY, toMapX, toMapY };
}

const MapPillLabel: React.FC<{
  x: number;
  y: number;
  text: string;
  fontSize?: number;
  fill?: string;
  stroke?: string;
  bgOpacity?: number;
}> = ({
  x,
  y,
  text,
  fontSize = 11,
  fill = '#f8fafc',
  stroke = '#64748b',
  bgOpacity = 0.88,
}) => {
  const estW = Math.max(24, text.length * fontSize * 0.62 + 12);
  const estH = fontSize + 7;
  return (
    <g pointerEvents="none">
      <rect
        x={x - estW / 2}
        y={y - estH / 2}
        width={estW}
        height={estH}
        rx={4}
        fill="#020617"
        fillOpacity={bgOpacity}
        stroke={stroke}
        strokeOpacity={0.75}
        strokeWidth={1}
      />
      <text
        x={x}
        y={y + fontSize * 0.34}
        fontSize={fontSize}
        fontWeight="700"
        fontFamily="'Outfit', system-ui, -apple-system, sans-serif"
        textAnchor="middle"
        fill={fill}
        letterSpacing="0.25"
      >
        {text}
      </text>
    </g>
  );
};

const MapHaloText: React.FC<{
  x: number;
  y: number;
  text: string;
  fontSize?: number;
  fill?: string;
  haloWidth?: number;
}> = ({ x, y, text, fontSize = 7.5, fill = '#f8fafc', haloWidth = 2.4 }) => (
  <text
    x={x}
    y={y}
    fontSize={fontSize}
    fontWeight="800"
    fontFamily="'Outfit', system-ui, -apple-system, sans-serif"
    textAnchor="middle"
    fill={fill}
    stroke="#020617"
    strokeWidth={haloWidth}
    strokeLinejoin="round"
    paintOrder="stroke"
    pointerEvents="none"
  >
    {text}
  </text>
);

const WorldBackdropLayer = React.memo<{
  level: HouseLevel;
  mode: ExpandedMapMode | 'radar';
  scale: number;
  toMapX: (wx: number) => number;
  toMapY: (wz: number) => number;
}>(({ level, mode, scale, toMapX, toMapY }) => {
  const bounds = getHouseBounds(level);
  const isRadar = mode === 'radar';
  const isValley = mode === 'valley';
  const isVillage = mode === 'neighborhood';

  const shopX = toMapX(-18.35);
  const shopY = toMapY(2.05);
  const shopW = Math.max(4, toMapX(-12.85) - shopX);
  const shopH = Math.max(4, toMapY(7.15) - shopY);

  const offX = toMapX(15.3);
  const offY = toMapY(1.6);
  const offW = Math.max(4, toMapX(21.7) - offX);
  const offH = Math.max(4, toMapY(6.8) - offY);

  const riverPathTop = toMapY(-130);
  const riverPathBot = toMapY(130);

  return (
    <g>
      {/* Himalayan mountain ridge silhouette & Walkable Dhadha / Jungle zones */}
      <polygon
        points={`${toMapX(-250)},${toMapY(-48)} ${toMapX(-72)},${toMapY(-58)} ${toMapX(-14)},${toMapY(-50)} ${toMapX(24)},${toMapY(-58)} ${toMapX(74)},${toMapY(-52)} ${toMapX(340)},${toMapY(-56)} ${toMapX(340)},${toMapY(-150)} ${toMapX(-250)},${toMapY(-150)}`}
        fill="#334155"
        fillOpacity="0.65"
      />
      <ellipse
        cx={toMapX(-82)}
        cy={toMapY(-28)}
        rx={Math.max(10, (toMapX(-52) - toMapX(-112)) * 0.5)}
        ry={Math.max(8, (toMapY(-6) - toMapY(-50)) * 0.5)}
        fill="#15803d"
        fillOpacity="0.45"
        stroke="#4ade80"
        strokeWidth="0.9"
      />
      <ellipse
        cx={toMapX(86)}
        cy={toMapY(-28)}
        rx={Math.max(10, (toMapX(116) - toMapX(56)) * 0.5)}
        ry={Math.max(8, (toMapY(-6) - toMapY(-50)) * 0.5)}
        fill="#15803d"
        fillOpacity="0.45"
        stroke="#4ade80"
        strokeWidth="0.9"
      />
      <rect
        x={toMapX(-110)}
        y={toMapY(23)}
        width={Math.max(10, toMapX(-58) - toMapX(-110))}
        height={Math.max(10, toMapY(54) - toMapY(23))}
        rx="5"
        fill="#166534"
        fillOpacity="0.52"
        stroke="#22c55e"
        strokeWidth="0.9"
      />
      <rect
        x={toMapX(58)}
        y={toMapY(25)}
        width={Math.max(10, toMapX(110) - toMapX(58))}
        height={Math.max(10, toMapY(55) - toMapY(25))}
        rx="5"
        fill="#166534"
        fillOpacity="0.52"
        stroke="#22c55e"
        strokeWidth="0.9"
      />

      {/* 4 City District Plazas */}
      {CITY_DISTRICTS.map((cd) => {
        const cx = toMapX(cd.minX);
        const cy = toMapY(cd.minZ);
        const cw = Math.max(8, toMapX(cd.maxX) - cx);
        const ch = Math.max(8, toMapY(cd.maxZ) - cy);
        return (
          <rect
            key={cd.id}
            x={cx}
            y={cy}
            width={cw}
            height={ch}
            rx="4"
            fill="#334155"
            fillOpacity="0.62"
            stroke="#f59e0b"
            strokeOpacity="0.7"
            strokeWidth="1"
          />
        );
      })}

      {/* Phewa Mirror Lake in Pokhara Lakeside */}
      <ellipse
        cx={toMapX(PHEWA_LAKE.cx)}
        cy={toMapY(PHEWA_LAKE.cz)}
        rx={Math.max(6, PHEWA_LAKE.rx * scale)}
        ry={Math.max(5, PHEWA_LAKE.rz * scale)}
        fill="#0284c7"
        fillOpacity="0.88"
        stroke="#7dd3fc"
        strokeWidth="1.2"
      />

      {/* Main East-West Highway (West & East of Khola River Bridge) */}
      <rect
        x={toMapX(-192)}
        y={toMapY(11.1)}
        width={Math.max(4, toMapX(36) - toMapX(-192))}
        height={Math.max(5, toMapY(16.4) - toMapY(11.1))}
        fill="#475569"
      />
      <rect
        x={toMapX(48.5)}
        y={toMapY(11.1)}
        width={Math.max(4, toMapX(274) - toMapX(48.5))}
        height={Math.max(5, toMapY(16.4) - toMapY(11.1))}
        fill="#475569"
      />

      {/* Winding Curved Highways & City Roundabouts */}
      {SAMPLED_CURVED_ROADS.map((road) => {
        const ptsAttr = road.pts
          .map(([rx, rz]) => `${toMapX(rx).toFixed(1)},${toMapY(rz).toFixed(1)}`)
          .join(' ');
        const strokeW = Math.max(isValley ? 4 : 5.5, road.width * scale);
        return (
          <polyline
            key={road.id}
            points={ptsAttr}
            fill="none"
            stroke="#475569"
            strokeWidth={strokeW}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        );
      })}
      {ROUNDABOUT_CENTERS.map((rb) => (
        <g key={rb.id}>
          <circle
            cx={toMapX(rb.x)}
            cy={toMapY(rb.z)}
            r={Math.max(3, rb.outerR * scale)}
            fill="#475569"
          />
          <circle
            cx={toMapX(rb.x)}
            cy={toMapY(rb.z)}
            r={Math.max(1.5, rb.innerR * scale)}
            fill="#22c55e"
            stroke="#cbd5e1"
            strokeWidth="0.8"
          />
        </g>
      ))}

      {/* South Meadow Stroll Trail */}
      <rect
        x={toMapX(-34)}
        y={toMapY(32.5)}
        width={toMapX(64) - toMapX(-34)}
        height={Math.max(2.5, toMapY(34.5) - toMapY(32.5))}
        rx="1.5"
        fill="#a8a29e"
        fillOpacity="0.65"
      />

      {/* Driveway & Front Path */}
      <rect
        x={toMapX(5.1)}
        y={toMapY(3.6)}
        width={Math.max(3, toMapX(9.7) - toMapX(5.1))}
        height={Math.max(4, toMapY(11.3) - toMapY(3.6))}
        rx="1.5"
        fill="#64748b"
        fillOpacity="0.65"
      />
      <rect
        x={toMapX(15.7)}
        y={toMapY(6.8)}
        width={Math.max(3, toMapX(21.3) - toMapX(15.7))}
        height={Math.max(3, toMapY(11.3) - toMapY(6.8))}
        rx="1.5"
        fill="#64748b"
        fillOpacity="0.65"
      />
      <rect
        x={toMapX(-0.9)}
        y={toMapY(bounds.maxZ)}
        width={Math.max(2, toMapX(0.9) - toMapX(-0.9))}
        height={Math.max(3, toMapY(11.3) - toMapY(bounds.maxZ))}
        fill="#94a3b8"
        fillOpacity="0.65"
      />

      {/* Dream Mart Shop */}
      <rect
        x={shopX}
        y={shopY}
        width={shopW}
        height={shopH}
        rx="2"
        fill="#fb923c"
        fillOpacity="0.48"
        stroke="#fdba74"
        strokeWidth="1.2"
      />

      {/* Skyline Office */}
      <rect
        x={offX}
        y={offY}
        width={offW}
        height={offH}
        rx="2"
        fill="#38bdf8"
        fillOpacity="0.48"
        stroke="#7dd3fc"
        strokeWidth="1.2"
      />

      {/* Neighbor Houses */}
      {[
        { name: 'ANU', cx: 0, cz: 22.8, col: '#fb7185' },
        { name: 'SITA', cx: -16.0, cz: 22.8, col: '#60a5fa' },
        { name: 'MAYA', cx: 16.0, cz: 22.8, col: '#34d399' },
        { name: 'PRIYA', cx: -28.6, cz: 3.4, col: '#c084fc' },
        { name: 'RINA', cx: 30.2, cz: 3.4, col: '#fbbf24' },
      ].map((nh) => {
        const nx = toMapX(nh.cx - 5.4);
        const ny = toMapY(nh.cz - 3.9);
        const nw = Math.max(3, toMapX(nh.cx + 5.4) - nx);
        const nht = Math.max(3, toMapY(nh.cz + 3.9) - ny);
        return (
          <rect
            key={nh.name}
            x={nx}
            y={ny}
            width={nw}
            height={nht}
            rx="1.8"
            fill={nh.col}
            fillOpacity="0.38"
            stroke={nh.col}
            strokeWidth="1.1"
          />
        );
      })}

      {/* Festival Pavilion */}
      <circle
        cx={toMapX(10.0)}
        cy={toMapY(31.4)}
        r={Math.max(3.5, 4.2 * scale)}
        fill="#d946ef"
        fillOpacity="0.48"
        stroke="#f5d0fe"
        strokeWidth="1.1"
      />

      {/* West Village Tea Stall Pavilion */}
      <circle
        cx={toMapX(-48.5)}
        cy={toMapY(5.5)}
        r={Math.max(3.5, 4.2 * scale)}
        fill="#f59e0b"
        fillOpacity="0.48"
        stroke="#fde047"
        strokeWidth="1.1"
      />

      {/* Flowing Khola Mountain River + Road Bridges & Jholunge Bridge */}
      <path
        d={`M ${toMapX(43.2)} ${riverPathTop} Q ${toMapX(41.2)} ${toMapY(10)} ${toMapX(42.8)} ${toMapY(20)} T ${toMapX(42.2)} ${riverPathBot}`}
        fill="none"
        stroke="#0ea5e9"
        strokeWidth={Math.max(4, toMapX(45.8) - toMapX(40.0))}
        strokeOpacity="0.82"
      />
      {[-36.0, 13.8, 56.0].map((bz) => (
        <rect
          key={bz}
          x={toMapX(36.0)}
          y={toMapY(bz - 2.7)}
          width={Math.max(4, toMapX(49.0) - toMapX(36.0))}
          height={Math.max(3, toMapY(bz + 2.7) - toMapY(bz - 2.7))}
          fill="#64748b"
          stroke="#cbd5e1"
          strokeWidth="0.9"
        />
      ))}
      <rect
        x={toMapX(35.6)}
        y={toMapY(21.6)}
        width={Math.max(4, toMapX(49.0) - toMapX(35.6))}
        height={Math.max(2.5, toMapY(23.4) - toMapY(21.6))}
        fill="#38bdf8"
        stroke="#facc15"
        strokeWidth="1"
      />

      {/* Pashupati Mandir */}
      <rect
        x={toMapX(24.5)}
        y={toMapY(18.2)}
        width={Math.max(4, toMapX(32.8) - toMapX(24.5))}
        height={Math.max(4, toMapY(27.2) - toMapY(18.2))}
        rx="2"
        fill="#dc2626"
        fillOpacity="0.52"
        stroke="#facc15"
        strokeWidth="1.2"
      />

      {/* East Chautari, Police Office & Viewpoint Gazebo */}
      <circle
        cx={toMapX(56.5)}
        cy={toMapY(6.0)}
        r={Math.max(3.2, 3.8 * scale)}
        fill="#14b8a6"
        fillOpacity="0.48"
        stroke="#5eead4"
        strokeWidth="1.1"
      />
      <rect
        x={toMapX(66.7)}
        y={toMapY(1.2)}
        width={Math.max(5, toMapX(74.5) - toMapX(66.7))}
        height={Math.max(4, toMapY(5.8) - toMapY(1.2))}
        rx="1.5"
        fill="#1d4ed8"
        fillOpacity="0.65"
        stroke="#93c5fd"
        strokeWidth="1.2"
      />
      <rect
        x={toMapX(74.6)}
        y={toMapY(5.6)}
        width={Math.max(2.5, toMapX(78.5) - toMapX(74.6))}
        height={Math.max(2.5, toMapY(9.6) - toMapY(5.6))}
        rx="1"
        fill="#334155"
        fillOpacity="0.72"
        stroke="#ef4444"
        strokeWidth="0.9"
      />
      <circle
        cx={toMapX(60.5)}
        cy={toMapY(22.5)}
        r={Math.max(3.5, 4.2 * scale)}
        fill="#ef4444"
        fillOpacity="0.45"
        stroke="#fde047"
        strokeWidth="1.2"
      />

      {/* Tribhuvan Int'l Airport Apron, Terminal & Runway 02/20 */}
      <rect
        x={toMapX(118)}
        y={toMapY(16.6)}
        width={Math.max(8, toMapX(154) - toMapX(118))}
        height={Math.max(6, toMapY(38.4) - toMapY(16.6))}
        rx="2"
        fill="#475569"
        fillOpacity="0.72"
        stroke="#94a3b8"
        strokeWidth="0.9"
      />
      <rect
        x={toMapX(126)}
        y={toMapY(0)}
        width={Math.max(6, toMapX(146) - toMapX(126))}
        height={Math.max(4, toMapY(7.6) - toMapY(0))}
        rx="1.5"
        fill="#0284c7"
        fillOpacity="0.68"
        stroke="#7dd3fc"
        strokeWidth="1.1"
      />
      <rect
        x={toMapX(122)}
        y={toMapY(23)}
        width={Math.max(18, toMapX(234) - toMapX(122))}
        height={Math.max(6, toMapY(35) - toMapY(23))}
        rx="1.8"
        fill="#0f172a"
        stroke="#e2e8f0"
        strokeWidth="1.1"
      />
      <line
        x1={toMapX(125)}
        y1={toMapY(29)}
        x2={toMapX(231)}
        y2={toMapY(29)}
        stroke="#f8fafc"
        strokeWidth="1.2"
        strokeDasharray="4 3"
      />
      <circle
        cx={toMapX(140)}
        cy={toMapY(42.8)}
        r={Math.max(3, 3.2 * scale)}
        fill="#dc2626"
        fillOpacity="0.88"
        stroke="#facc15"
        strokeWidth="1"
      />

      {/* HARPAN KHOLA & EAST FOREST KHOLA TRIBUTARY STREAMS */}
      {isValley && (
        <>
          <polyline
            points={HARPAN_KHOLA_PTS.map(([x, z]) => `${toMapX(x).toFixed(1)},${toMapY(z).toFixed(1)}`).join(' ')}
            fill="none"
            stroke="#38bdf8"
            strokeWidth={Math.max(2, 3.6 * scale)}
            strokeLinecap="round"
            strokeLinejoin="round"
            opacity="0.72"
          />
          <polyline
            points={EAST_FOREST_KHOLA_PTS.map(([x, z]) => `${toMapX(x).toFixed(1)},${toMapY(z).toFixed(1)}`).join(' ')}
            fill="none"
            stroke="#38bdf8"
            strokeWidth={Math.max(2, 3.2 * scale)}
            strokeLinecap="round"
            strokeLinejoin="round"
            opacity="0.72"
          />
          <MapPillLabel x={toMapX(-167)} y={toMapY(-56)} text="POKHARA LAKESIDE" fontSize={10} fill="#bae6fd" stroke="#38bdf8" />
          <MapPillLabel x={toMapX(-322)} y={toMapY(-50)} text="HARPAN KHOLA" fontSize={8.5} fill="#e0f2fe" stroke="#38bdf8" />
          <MapPillLabel x={toMapX(PHEWA_LAKE.cx)} y={toMapY(PHEWA_LAKE.cz + 18)} text="PHEWA LAKE" fontSize={10.5} fill="#e0f2fe" stroke="#0ea5e9" />
          <MapPillLabel x={toMapX(-126)} y={toMapY(102)} text="LALITPUR CITY" fontSize={10} fill="#fde68a" stroke="#f59e0b" />
          <MapPillLabel x={toMapX(-82)} y={toMapY(-30)} text="WEST DHADHA" fontSize={9.5} fill="#bbf7d0" stroke="#4ade80" />
          <MapPillLabel x={toMapX(-84)} y={toMapY(39)} text="WEST FOREST" fontSize={9.5} fill="#86efac" stroke="#22c55e" />

          <MapPillLabel x={toMapX(4)} y={toMapY(-17)} text="HOME VILLAGE" fontSize={10.5} fill="#fef08a" stroke="#f59e0b" />
          <MapPillLabel x={toMapX(18)} y={toMapY(40)} text="MANDIR & FESTIVAL" fontSize={9.5} fill="#fecdd3" stroke="#fb7185" />
          <MapPillLabel x={toMapX(42.5)} y={toMapY(-72)} text="KHOLA RIVER" fontSize={9.5} fill="#bae6fd" stroke="#38bdf8" />
          <MapPillLabel x={toMapX(68)} y={toMapY(-12)} text="POLICE & CHAUTARI" fontSize={9.5} fill="#bfdbfe" stroke="#60a5fa" />

          <MapPillLabel x={toMapX(86)} y={toMapY(-34)} text="EAST DHADHA" fontSize={9.5} fill="#bbf7d0" stroke="#4ade80" />
          <MapPillLabel x={toMapX(84)} y={toMapY(40)} text="SURYA JUNGLE" fontSize={9.5} fill="#86efac" stroke="#22c55e" />
          <MapPillLabel x={toMapX(91)} y={toMapY(105)} text="SURYA NAGAR" fontSize={10} fill="#c7d2fe" stroke="#6366f1" />

          <MapPillLabel x={toMapX(136)} y={toMapY(-11)} text="TERMINAL" fontSize={9.5} fill="#e0f2fe" stroke="#38bdf8" />
          <MapPillLabel x={toMapX(182)} y={toMapY(44)} text="AIRPORT · 02/20" fontSize={10} fill="#fef08a" stroke="#facc15" />
          <MapPillLabel x={toMapX(275)} y={toMapY(-43)} text="BIRAT METRO" fontSize={10} fill="#e9d5ff" stroke="#a855f7" />
          <MapPillLabel x={toMapX(338)} y={toMapY(-20)} text="FOREST KHOLA" fontSize={8.5} fill="#e0f2fe" stroke="#38bdf8" />
        </>
      )}

      {isVillage && (
        <>
          <MapPillLabel x={toMapX(-48.5)} y={toMapY(13.5)} text="TEA PLAZA" fontSize={10} fill="#fef3c7" stroke="#f59e0b" />
          <MapPillLabel x={toMapX(-28.6)} y={toMapY(-2.5)} text="PRIYA" fontSize={10} fill="#f3e8ff" stroke="#c084fc" />
          <MapPillLabel x={toMapX(-15.6)} y={toMapY(-2.5)} text="SHOP" fontSize={10.5} fill="#ffedd5" stroke="#fb923c" />
          <MapPillLabel x={toMapX(0)} y={toMapY(-7.2)} text="PURNIMA HOME" fontSize={11} fill="#fef08a" stroke="#facc15" />
          <MapPillLabel x={toMapX(18.5)} y={toMapY(-2.5)} text="OFFICE" fontSize={10.5} fill="#e0f2fe" stroke="#38bdf8" />
          <MapPillLabel x={toMapX(30.2)} y={toMapY(-2.5)} text="RINA" fontSize={10} fill="#fef3c7" stroke="#fbbf24" />
          <MapPillLabel x={toMapX(56.5)} y={toMapY(-1.2)} text="CHAUTARI" fontSize={10} fill="#ccfbf1" stroke="#14b8a6" />
          <MapPillLabel x={toMapX(71.0)} y={toMapY(-3.2)} text="POLICE" fontSize={10} fill="#bfdbfe" stroke="#60a5fa" />

          <MapPillLabel x={toMapX(-16.0)} y={toMapY(29.8)} text="SITA" fontSize={10} fill="#dbeafe" stroke="#60a5fa" />
          <MapPillLabel x={toMapX(0)} y={toMapY(29.8)} text="ANU" fontSize={10} fill="#ffe4e6" stroke="#fb7185" />
          <MapPillLabel x={toMapX(10.0)} y={toMapY(37.5)} text="FESTIVAL" fontSize={10} fill="#fae8ff" stroke="#d946ef" />
          <MapPillLabel x={toMapX(16.0)} y={toMapY(29.8)} text="MAYA" fontSize={10} fill="#d1fae5" stroke="#34d399" />
          <MapPillLabel x={toMapX(28.6)} y={toMapY(31.2)} text="MANDIR" fontSize={10.5} fill="#fef08a" stroke="#ef4444" />
          <MapPillLabel x={toMapX(42.3)} y={toMapY(18.2)} text="BRIDGE" fontSize={9.5} fill="#e0f2fe" stroke="#38bdf8" />
          <MapPillLabel x={toMapX(60.5)} y={toMapY(30.8)} text="GAZEBO" fontSize={10} fill="#fef08a" stroke="#ef4444" />
        </>
      )}

      {isRadar && (
        <>
          <MapHaloText x={toMapX(0)} y={toMapY(-6.5)} text="HOME" fontSize={7.8} fill="#fef08a" />
          <MapHaloText x={toMapX(-15.6)} y={toMapY(-1.2)} text="SHOP" fontSize={7.2} fill="#ffedd5" />
          <MapHaloText x={toMapX(18.5)} y={toMapY(-1.2)} text="OFFICE" fontSize={7.2} fill="#e0f2fe" />
          <MapHaloText x={toMapX(-28.6)} y={toMapY(-1.2)} text="PRIYA" fontSize={6.8} fill="#f3e8ff" />
          <MapHaloText x={toMapX(30.2)} y={toMapY(-1.2)} text="RINA" fontSize={6.8} fill="#fef3c7" />
          <MapHaloText x={toMapX(-16.0)} y={toMapY(29.2)} text="SITA" fontSize={6.8} fill="#dbeafe" />
          <MapHaloText x={toMapX(0)} y={toMapY(29.2)} text="ANU" fontSize={6.8} fill="#ffe4e6" />
          <MapHaloText x={toMapX(16.0)} y={toMapY(29.2)} text="MAYA" fontSize={6.8} fill="#d1fae5" />
          <MapHaloText x={toMapX(10.0)} y={toMapY(37.5)} text="FESTIVAL" fontSize={6.8} fill="#fae8ff" />
          <MapHaloText x={toMapX(28.6)} y={toMapY(31.2)} text="MANDIR" fontSize={7.2} fill="#fef08a" />
          <MapHaloText x={toMapX(56.5)} y={toMapY(-1.0)} text="CHAUTARI" fontSize={6.8} fill="#ccfbf1" />
          <MapHaloText x={toMapX(71.0)} y={toMapY(-2.0)} text="POLICE" fontSize={7} fill="#bfdbfe" />
          <MapHaloText x={toMapX(60.5)} y={toMapY(30.5)} text="GAZEBO" fontSize={6.8} fill="#fef08a" />
          <MapHaloText x={toMapX(-48.5)} y={toMapY(13.2)} text="TEA" fontSize={6.8} fill="#fef3c7" />
          <MapHaloText x={toMapX(-124)} y={toMapY(64)} text="LALITPUR" fontSize={8.2} fill="#fde68a" />
          <MapHaloText x={toMapX(PHEWA_LAKE.cx)} y={toMapY(PHEWA_LAKE.cz + 6)} text="PHEWA" fontSize={8.2} fill="#bae6fd" />
          <MapHaloText x={toMapX(-166)} y={toMapY(-12)} text="POKHARA" fontSize={8.2} fill="#e0f2fe" />
          <MapHaloText x={toMapX(92)} y={toMapY(64)} text="SURYA NAGAR" fontSize={8.2} fill="#c7d2fe" />
          <MapHaloText x={toMapX(136)} y={toMapY(4)} text="TERMINAL" fontSize={7.5} fill="#e0f2fe" />
          <MapHaloText x={toMapX(178)} y={toMapY(29)} text="AIRPORT" fontSize={8.2} fill="#fef08a" />
          <MapHaloText x={toMapX(275)} y={toMapY(22)} text="BIRAT METRO" fontSize={8.2} fill="#e9d5ff" />
        </>
      )}
    </g>
  );
});

const MinimapComponent: React.FC<MinimapProps> = ({
  level,
  channel,
  snapshot: propSnapshot,
  expanded = false,
  onToggleExpanded,
  onSelectMapPoint,
}) => {
  const [indoorZoom, setIndoorZoom] = useState(false);
  const [expandedMode, setExpandedMode] = useState<ExpandedMapMode>('valley');
  const [channelSnap, setChannelSnap] = useState<MinimapSnapshot>(
    () => propSnapshot ?? channel?.getSnapshot() ?? DEFAULT_SNAPSHOT
  );

  useEffect(() => {
    if (!channel) return;
    setChannelSnap(channel.getSnapshot());
    return channel.subscribe(setChannelSnap);
  }, [channel]);

  const snapshot = propSnapshot ?? channelSnap;

  const renderExpandedSvg = () => {
    const { bounds, W, H, worldMinX, worldMinZ, scale, offsetX, offsetY, toMapX, toMapY } =
      getExpandedProjection(level, expandedMode);

    const handleSvgClick = (e: React.MouseEvent<SVGSVGElement>) => {
      if (!onSelectMapPoint) return;
      const rect = e.currentTarget.getBoundingClientRect();
      const svgX = ((e.clientX - rect.left) / Math.max(1, rect.width)) * W;
      const svgY = ((e.clientY - rect.top) / Math.max(1, rect.height)) * H;
      const wx = worldMinX + (svgX - offsetX) / scale;
      const wz = worldMinZ + (svgY - offsetY) / scale;
      const clampedX = Math.max(-345, Math.min(385, wx));
      const clampedZ = Math.max(-195, Math.min(185, wz));

      let targetRoom: RoomId = 'outdoor';
      if (
        clampedX >= bounds.minX &&
        clampedX <= bounds.maxX &&
        clampedZ >= bounds.minZ &&
        clampedZ <= bounds.maxZ
      ) {
        const { bathroom, bedroom, kitchen } = HOUSE_ROOMS;
        if (
          clampedX >= bathroom.minX &&
          clampedX <= bathroom.maxX &&
          clampedZ >= bathroom.minZ &&
          clampedZ <= bathroom.maxZ
        ) {
          targetRoom = 'bathroom';
        } else if (
          clampedX >= bedroom.minX &&
          clampedX <= bedroom.maxX &&
          clampedZ >= bedroom.minZ &&
          clampedZ < bedroom.maxZ
        ) {
          targetRoom = 'bedroom';
        } else if (
          clampedX >= kitchen.minX &&
          clampedX <= kitchen.maxX &&
          clampedZ >= kitchen.minZ &&
          clampedZ <= kitchen.maxZ
        ) {
          targetRoom = 'kitchen';
        } else {
          targetRoom = 'living';
        }
      }
      onSelectMapPoint(clampedX, clampedZ, targetRoom);
    };

    const hx = toMapX(bounds.minX);
    const hy = toMapY(bounds.minZ);
    const hw = toMapX(bounds.maxX) - hx;
    const hh = toMapY(bounds.maxZ) - hy;

    const { bathroom, bedroom, kitchen } = HOUSE_ROOMS;
    const bathX = toMapX(bathroom.minX);
    const bathY = toMapY(bathroom.minZ);
    const bathW = toMapX(bathroom.maxX) - bathX;
    const bathH = toMapY(bathroom.maxZ) - bathY;

    const bedX = toMapX(bedroom.minX);
    const bedY = toMapY(bedroom.minZ);
    const bedW = toMapX(bedroom.maxX) - bedX;
    const bedH = toMapY(bedroom.maxZ) - bedY;

    const kitX = toMapX(kitchen.minX);
    const kitY = toMapY(kitchen.minZ);
    const kitW = toMapX(kitchen.maxX) - kitX;
    const kitH = toMapY(kitchen.maxZ) - kitY;

    const px = Math.max(8, Math.min(W - 8, toMapX(snapshot.purnimaX)));
    const py = Math.max(8, Math.min(H - 8, toMapY(snapshot.purnimaZ)));
    const ux = Math.max(8, Math.min(W - 8, toMapX(snapshot.umeshX)));
    const uy = Math.max(8, Math.min(H - 8, toMapY(snapshot.umeshZ)));

    const dirX = Math.sin(snapshot.purnimaYaw);
    const dirY = Math.cos(snapshot.purnimaYaw);
    const fovAngle = Math.atan2(dirY, dirX);
    const coneLen = 28;
    const coneSpread = 0.55;
    const cx1 = px + Math.cos(fovAngle - coneSpread) * coneLen;
    const cy1 = py + Math.sin(fovAngle - coneSpread) * coneLen;
    const cx2 = px + Math.cos(fovAngle + coneSpread) * coneLen;
    const cy2 = py + Math.sin(fovAngle + coneSpread) * coneLen;

    return (
      <svg
        viewBox={`0 0 ${W} ${H}`}
        onClick={handleSvgClick}
        className="block w-full h-auto max-h-[54dvh] rounded-xl bg-emerald-950/95 cursor-crosshair border border-white/15 shadow-inner"
      >
        {expandedMode !== 'rooms' && (
          <WorldBackdropLayer
            level={level}
            mode={expandedMode}
            scale={scale}
            toMapX={toMapX}
            toMapY={toMapY}
          />
        )}

        {/* House footprint */}
        <rect
          x={hx}
          y={hy}
          width={hw}
          height={hh}
          rx="3"
          fill="#fef3c7"
          fillOpacity="0.25"
          stroke="#fcd34d"
          strokeWidth="1.8"
        />

        {/* Bedroom, Bathroom, Kitchen */}
        <rect
          x={bedX}
          y={bedY}
          width={bedW}
          height={bedH}
          fill={snapshot.currentRoom === 'bedroom' ? '#f472b6' : '#fda4af'}
          fillOpacity={snapshot.currentRoom === 'bedroom' ? 0.44 : 0.2}
          stroke="#fde68a"
          strokeWidth="1.1"
        />
        <rect
          x={bathX}
          y={bathY}
          width={bathW}
          height={bathH}
          fill={snapshot.currentRoom === 'bathroom' ? '#38bdf8' : '#7dd3fc'}
          fillOpacity={snapshot.currentRoom === 'bathroom' ? 0.48 : 0.24}
          stroke="#bae6fd"
          strokeWidth="1.1"
        />
        <rect
          x={kitX}
          y={kitY}
          width={kitW}
          height={kitH}
          fill={snapshot.currentRoom === 'kitchen' ? '#fb923c' : '#fdba74'}
          fillOpacity={snapshot.currentRoom === 'kitchen' ? 0.46 : 0.22}
          stroke="#fed7aa"
          strokeWidth="1.1"
        />

        {/* Room doors */}
        <line
          x1={toMapX(bedroom.maxX)}
          y1={toMapY(bedroom.doorZ - bedroom.doorHalf)}
          x2={toMapX(bedroom.maxX)}
          y2={toMapY(bedroom.doorZ + bedroom.doorHalf)}
          stroke="#4ade80"
          strokeWidth="3"
        />
        <line
          x1={toMapX(bathroom.maxX)}
          y1={toMapY(bathroom.doorZ - bathroom.doorHalf)}
          x2={toMapX(bathroom.maxX)}
          y2={toMapY(bathroom.doorZ + bathroom.doorHalf)}
          stroke="#4ade80"
          strokeWidth="3"
        />
        <line
          x1={toMapX(kitchen.doorX - kitchen.doorHalf)}
          y1={toMapY(kitchen.maxZ)}
          x2={toMapX(kitchen.doorX + kitchen.doorHalf)}
          y2={toMapY(kitchen.maxZ)}
          stroke="#4ade80"
          strokeWidth="3"
        />

        {expandedMode === 'rooms' && (
          <>
            <MapPillLabel x={bedX + bedW / 2} y={bedY + bedH / 2} text="BEDROOM" fontSize={13} fill="#ffe4e6" stroke="#f472b6" />
            <MapPillLabel x={bathX + bathW / 2} y={bathY + bathH / 2} text="BATHROOM" fontSize={13} fill="#e0f2fe" stroke="#38bdf8" />
            <MapPillLabel x={kitX + kitW / 2} y={kitY + kitH / 2} text="KITCHEN" fontSize={13} fill="#ffedd5" stroke="#fb923c" />
            <MapPillLabel x={hx + hw * 0.56} y={hy + hh * 0.68} text="LIVING ROOM" fontSize={13} fill="#fef3c7" stroke="#fcd34d" />
          </>
        )}

        {/* Target beacon */}
        {snapshot.targetX !== undefined && snapshot.targetZ !== undefined && (
          <circle
            cx={Math.max(8, Math.min(W - 8, toMapX(snapshot.targetX)))}
            cy={Math.max(8, Math.min(H - 8, toMapY(snapshot.targetZ)))}
            r={10}
            fill="none"
            stroke="#facc15"
            strokeWidth="2.8"
          />
        )}

        {/* Purnima Facing Vision Cone */}
        <polygon points={`${px},${py} ${cx1},${cy1} ${cx2},${cy2}`} fill="#fda4af" fillOpacity="0.42" />

        {/* Umesh */}
        {snapshot.umeshVisible && (
          <g>
            <circle cx={ux} cy={uy} r={7.5} fill="#38bdf8" stroke="#ffffff" strokeWidth="1.5" />
            {expandedMode !== 'valley' && (
              <MapHaloText x={ux} y={uy - 11} text="UMESH" fontSize={10} fill="#7dd3fc" haloWidth={3} />
            )}
          </g>
        )}

        {/* Live Online Players */}
        {(snapshot.remotePlayers ?? []).map((rp) => {
          const rx = Math.max(8, Math.min(W - 8, toMapX(rp.x)));
          const ry = Math.max(8, Math.min(H - 8, toMapY(rp.z)));
          return (
            <g key={rp.id}>
              <circle cx={rx} cy={ry} r={8} fill="#10b981" stroke="#ffffff" strokeWidth="2" />
              <MapHaloText x={rx} y={ry - 12} text={rp.name.slice(0, 12)} fontSize={9.5} fill="#a7f3d0" haloWidth={3} />
            </g>
          );
        })}

        {/* Purnima */}
        <g>
          <circle cx={px} cy={py} r={9} fill="#fb7185" stroke="#ffffff" strokeWidth="2.4" />
          {expandedMode !== 'valley' && (
            <MapHaloText x={px} y={py - 13} text="PURNIMA" fontSize={10.5} fill="#fecdd3" haloWidth={3} />
          )}
        </g>
      </svg>
    );
  };

  const renderMiniRadarSvg = () => {
    if (indoorZoom) {
      const { bounds, W, H, toMapX, toMapY } = getMiniRoomProjection(level);
      const hx = toMapX(bounds.minX);
      const hy = toMapY(bounds.minZ);
      const hw = toMapX(bounds.maxX) - hx;
      const hh = toMapY(bounds.maxZ) - hy;

      const { bathroom, bedroom, kitchen } = HOUSE_ROOMS;
      const bathX = toMapX(bathroom.minX);
      const bathY = toMapY(bathroom.minZ);
      const bathW = toMapX(bathroom.maxX) - bathX;
      const bathH = toMapY(bathroom.maxZ) - bathY;

      const bedX = toMapX(bedroom.minX);
      const bedY = toMapY(bedroom.minZ);
      const bedW = toMapX(bedroom.maxX) - bedX;
      const bedH = toMapY(bedroom.maxZ) - bedY;

      const kitX = toMapX(kitchen.minX);
      const kitY = toMapY(kitchen.minZ);
      const kitW = toMapX(kitchen.maxX) - kitX;
      const kitH = toMapY(kitchen.maxZ) - kitY;

      const px = Math.max(6, Math.min(W - 6, toMapX(snapshot.purnimaX)));
      const py = Math.max(6, Math.min(H - 6, toMapY(snapshot.purnimaZ)));
      const ux = Math.max(6, Math.min(W - 6, toMapX(snapshot.umeshX)));
      const uy = Math.max(6, Math.min(H - 6, toMapY(snapshot.umeshZ)));

      const dirX = Math.sin(snapshot.purnimaYaw);
      const dirY = Math.cos(snapshot.purnimaYaw);
      const fovAngle = Math.atan2(dirY, dirX);
      const coneLen = 15;
      const coneSpread = 0.55;
      const cx1 = px + Math.cos(fovAngle - coneSpread) * coneLen;
      const cy1 = py + Math.sin(fovAngle - coneSpread) * coneLen;
      const cx2 = px + Math.cos(fovAngle + coneSpread) * coneLen;
      const cy2 = py + Math.sin(fovAngle + coneSpread) * coneLen;

      return (
        <svg
          viewBox={`0 0 ${W} ${H}`}
          className="block w-[84px] h-[60px] sm:w-[116px] sm:h-[84px] rounded-lg sm:rounded-xl bg-emerald-950/95"
        >
          <rect x={hx} y={hy} width={hw} height={hh} rx="3" fill="#fef3c7" fillOpacity="0.24" stroke="#fcd34d" strokeWidth="1.6" />
          <rect x={bedX} y={bedY} width={bedW} height={bedH} fill={snapshot.currentRoom === 'bedroom' ? '#f472b6' : '#fda4af'} fillOpacity={snapshot.currentRoom === 'bedroom' ? 0.44 : 0.2} stroke="#fde68a" strokeWidth="1" />
          <rect x={bathX} y={bathY} width={bathW} height={bathH} fill={snapshot.currentRoom === 'bathroom' ? '#38bdf8' : '#7dd3fc'} fillOpacity={snapshot.currentRoom === 'bathroom' ? 0.48 : 0.24} stroke="#bae6fd" strokeWidth="1" />
          <rect x={kitX} y={kitY} width={kitW} height={kitH} fill={snapshot.currentRoom === 'kitchen' ? '#fb923c' : '#fdba74'} fillOpacity={snapshot.currentRoom === 'kitchen' ? 0.46 : 0.22} stroke="#fed7aa" strokeWidth="1" />

          <MapHaloText x={bedX + bedW / 2} y={bedY + bedH / 2 + 3} text="BED" fontSize={9.5} fill="#ffe4e6" haloWidth={2.5} />
          <MapHaloText x={bathX + bathW / 2} y={bathY + bathH / 2 + 3} text="BATH" fontSize={9.5} fill="#e0f2fe" haloWidth={2.5} />
          <MapHaloText x={kitX + kitW / 2} y={kitY + kitH / 2 + 3} text="KITCH" fontSize={9.5} fill="#ffedd5" haloWidth={2.5} />

          <polygon points={`${px},${py} ${cx1},${cy1} ${cx2},${cy2}`} fill="#fda4af" fillOpacity="0.4" />
          {snapshot.umeshVisible && <circle cx={ux} cy={uy} r={4} fill="#38bdf8" />}
          <circle cx={px} cy={py} r={5} fill="#fb7185" stroke="#ffffff" strokeWidth="1.8" />
        </svg>
      );
    }

    // Player-Centered Neighborhood Radar (160x116 viewBox at RADAR_SCALE = 1.45 px/m)
    const W = 160;
    const H = 116;
    const bounds = getHouseBounds(level);
    const toWorldPxX = (wx: number) => wx * RADAR_SCALE;
    const toWorldPxY = (wz: number) => wz * RADAR_SCALE;
    const tx = W / 2 - snapshot.purnimaX * RADAR_SCALE;
    const ty = H / 2 - snapshot.purnimaZ * RADAR_SCALE;

    const px = snapshot.purnimaX * RADAR_SCALE;
    const py = snapshot.purnimaZ * RADAR_SCALE;
    const ux = snapshot.umeshX * RADAR_SCALE;
    const uy = snapshot.umeshZ * RADAR_SCALE;

    const dirX = Math.sin(snapshot.purnimaYaw);
    const dirY = Math.cos(snapshot.purnimaYaw);
    const fovAngle = Math.atan2(dirY, dirX);
    const coneLen = 16;
    const coneSpread = 0.55;
    const cx1 = px + Math.cos(fovAngle - coneSpread) * coneLen;
    const cy1 = py + Math.sin(fovAngle - coneSpread) * coneLen;
    const cx2 = px + Math.cos(fovAngle + coneSpread) * coneLen;
    const cy2 = py + Math.sin(fovAngle + coneSpread) * coneLen;

    const hx = toWorldPxX(bounds.minX);
    const hy = toWorldPxY(bounds.minZ);
    const hw = toWorldPxX(bounds.maxX) - hx;
    const hh = toWorldPxY(bounds.maxZ) - hy;

    let targetScreenX: number | null = null;
    let targetScreenY: number | null = null;
    if (snapshot.targetX !== undefined && snapshot.targetZ !== undefined) {
      targetScreenX = Math.max(8, Math.min(W - 8, tx + snapshot.targetX * RADAR_SCALE));
      targetScreenY = Math.max(8, Math.min(H - 8, ty + snapshot.targetZ * RADAR_SCALE));
    }

    return (
      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="block w-[84px] h-[60px] sm:w-[116px] sm:h-[84px] rounded-lg sm:rounded-xl bg-emerald-950/95"
      >
        <g transform={`translate(${tx.toFixed(1)}, ${ty.toFixed(1)})`}>
          <WorldBackdropLayer
            level={level}
            mode="radar"
            scale={RADAR_SCALE}
            toMapX={toWorldPxX}
            toMapY={toWorldPxY}
          />
          <rect
            x={hx}
            y={hy}
            width={hw}
            height={hh}
            rx="2"
            fill="#fef3c7"
            fillOpacity="0.28"
            stroke="#fcd34d"
            strokeWidth="1.5"
          />
          <polygon points={`${px},${py} ${cx1},${cy1} ${cx2},${cy2}`} fill="#fda4af" fillOpacity="0.42" />
          {snapshot.umeshVisible && <circle cx={ux} cy={uy} r={3.8} fill="#38bdf8" />}
          {(snapshot.remotePlayers ?? []).map((rp) => (
            <circle
              key={rp.id}
              cx={rp.x * RADAR_SCALE}
              cy={rp.z * RADAR_SCALE}
              r={4.2}
              fill="#10b981"
              stroke="#ffffff"
              strokeWidth="1.4"
            />
          ))}
          <circle cx={px} cy={py} r={4.6} fill="#fb7185" stroke="#ffffff" strokeWidth="1.8" />
        </g>

        {targetScreenX !== null && targetScreenY !== null && (
          <circle
            cx={targetScreenX}
            cy={targetScreenY}
            r={5.5}
            fill="none"
            stroke="#facc15"
            strokeWidth="2.2"
          />
        )}
      </svg>
    );
  };

  const roomLabelMap: Record<string, string> = {
    living: 'Living',
    bathroom: 'Bath',
    kitchen: 'Kitchen',
    bedroom: 'Bedroom',
    outdoor: 'Valley',
  };

  if (expanded) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/85 p-3 sm:p-5">
        <div
          onWheel={(e) => e.stopPropagation()}
          onTouchMove={(e) => e.stopPropagation()}
          className="w-full max-w-3xl max-h-[92dvh] flex flex-col rounded-3xl bg-slate-900 border border-white/20 text-white shadow-2xl overflow-hidden"
        >
          <div className="flex flex-wrap items-center justify-between px-4 sm:px-5 py-3 bg-slate-800/90 border-b border-white/15 shrink-0 gap-2">
            <div className="min-w-0">
              <h2 className="font-display text-base sm:text-lg font-bold text-amber-300 flex items-center gap-2 truncate">
                <Compass className="w-5 h-5 shrink-0" />
                <span>Nepal Valley &amp; Neighborhood Map</span>
              </h2>
              <p className="text-[11px] sm:text-xs text-slate-300 truncate">
                Switch between Full Valley, Village Houses, or Room view — tap anywhere to walk
              </p>
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              <div className="inline-flex rounded-xl bg-slate-950/80 border border-white/15 p-0.5">
                {(
                  [
                    { id: 'valley', label: 'Valley' },
                    { id: 'neighborhood', label: 'Village' },
                    { id: 'rooms', label: 'Rooms' },
                  ] as const
                ).map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setExpandedMode(tab.id)}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition whitespace-nowrap ${
                      expandedMode === tab.id
                        ? 'bg-amber-400 text-slate-950 shadow'
                        : 'text-slate-300 hover:text-white'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={onToggleExpanded}
                aria-label="Close Large Map"
                className="w-9 h-9 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center text-white ml-1"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          <div className="min-h-0 flex-1 overflow-y-auto p-4 sm:p-5 space-y-4">
            {renderExpandedSvg()}

            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-300 px-1">
              <div className="flex items-center gap-3 flex-wrap">
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-3 h-3 rounded-full bg-rose-400 border border-white inline-block" />
                  <span>Purnima (You)</span>
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-sky-400 inline-block" />
                  <span>Umesh</span>
                </span>
                {(snapshot.remotePlayers?.length ?? 0) > 0 && (
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 border border-white inline-block" />
                    <span>Online Players ({snapshot.remotePlayers?.length})</span>
                  </span>
                )}
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full border-2 border-yellow-400 inline-block" />
                  <span>Active Goal</span>
                </span>
              </div>
              <span className="font-mono-num text-[11px] text-amber-200">
                Pos: X {Math.round(snapshot.purnimaX)} · Z {Math.round(snapshot.purnimaZ)}
              </span>
            </div>

            {onSelectMapPoint && (
              <div>
                <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-2">
                  Quick Travel Landmarks (Tap to Walk)
                </div>
                <div className="flex flex-wrap gap-1.5 sm:gap-2">
                  {NEIGHBORHOOD_LANDMARKS.map((lm) => (
                    <button
                      key={lm.label}
                      type="button"
                      onClick={() => onSelectMapPoint(lm.x, lm.z, lm.room)}
                      className="px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-white/15 text-xs font-semibold text-white flex items-center gap-1.5 active:scale-95 transition whitespace-nowrap"
                    >
                      <span className={`w-2 h-2 rounded-full ${lm.color}`} />
                      <MapPin className="w-3 h-3 text-slate-400" />
                      <span>{lm.label}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-xl sm:rounded-2xl bg-slate-900/88 border border-white/20 p-1 sm:p-1.5 shadow-lg pointer-events-auto flex flex-col items-center gap-0.5 sm:gap-1">
      <button
        type="button"
        onClick={() => {
          if (onToggleExpanded) {
            onToggleExpanded();
          } else {
            setIndoorZoom((z) => !z);
          }
        }}
        aria-label="Open Large Interactive Neighborhood Map"
        title="Tap to open large Valley Map"
        className="active:scale-95 transition"
      >
        {renderMiniRadarSvg()}
      </button>
      <div className="flex items-center justify-between w-full px-1 gap-1">
        <button
          type="button"
          onClick={() => setIndoorZoom((z) => !z)}
          className="text-[8px] sm:text-[9px] font-bold tracking-wide text-amber-200 uppercase leading-none hover:text-white"
        >
          {indoorZoom ? 'Rooms' : roomLabelMap[snapshot.currentRoom] ?? 'Home'}
        </button>
        <button
          type="button"
          onClick={() => {
            if (onToggleExpanded) onToggleExpanded();
            else setIndoorZoom((z) => !z);
          }}
          aria-label="Expand Map"
          className="text-slate-200 hover:text-white flex items-center gap-0.5 text-[8px] font-semibold"
        >
          <Maximize2 className="w-2.5 h-2.5" />
          <span className="hidden sm:inline">Big</span>
        </button>
      </div>
    </div>
  );
};

export const Minimap = React.memo(MinimapComponent);
