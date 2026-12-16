import React, { useEffect, useState } from 'react';
import { Compass, MapPin, Maximize2, Minimize2, X } from 'lucide-react';
import * as THREE from 'three';
import {
  CITY_DISTRICTS,
  PHEWA_LAKE,
  ROUNDABOUT_CENTERS,
  WINDING_ROADS,
} from '../game/three/cityWorld';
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
  { label: 'Phewa Lake', x: -143.0, z: 31.5, room: 'outdoor', color: 'bg-cyan-500' },
  { label: 'Surya Nagar City', x: 92.0, z: 74.5, room: 'outdoor', color: 'bg-indigo-500' },
  { label: 'Birat Metro', x: 268.0, z: 22.0, room: 'outdoor', color: 'bg-violet-600' },
  { label: 'East Himal Gazebo', x: 60.5, z: 22.5, room: 'outdoor', color: 'bg-emerald-600' },
  { label: 'Police Office', x: 71.0, z: 7.4, room: 'outdoor', color: 'bg-blue-700' },
  { label: 'West Dhadha Hill', x: -82.0, z: -28.0, room: 'outdoor', color: 'bg-emerald-500' },
  { label: 'East Dhadha Peak', x: 86.0, z: -28.0, room: 'outdoor', color: 'bg-green-600' },
  { label: 'Tribhuvan Airport', x: 136.0, z: 21.0, room: 'outdoor', color: 'bg-sky-600' },
  { label: 'Helipad (H)', x: 148.0, z: 19.4, room: 'outdoor', color: 'bg-rose-600' },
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

function getMapProjection(level: HouseLevel, large: boolean, indoorZoom: boolean) {
  const bounds = getHouseBounds(level);
  const W = large ? 320 : 112;
  const H = large ? 200 : 82;
  const worldMinX = indoorZoom ? bounds.minX - 0.9 : Math.min(-222, bounds.minX - 2.0);
  const worldMaxX = indoorZoom ? bounds.maxX + 0.9 : Math.max(310, bounds.maxX + 4.0);
  const worldMinZ = indoorZoom ? bounds.minZ - 0.8 : Math.min(-126, bounds.minZ - 1.2);
  const worldMaxZ = indoorZoom ? bounds.maxZ + 1.0 : Math.max(122, bounds.maxZ + 12.0);
  const spanX = worldMaxX - worldMinX;
  const spanZ = worldMaxZ - worldMinZ;
  const scale = Math.min((W - 8) / spanX, (H - 8) / spanZ);
  const offsetX = (W - spanX * scale) / 2;
  const offsetY = (H - spanZ * scale) / 2;
  const toMapX = (wx: number) => offsetX + (wx - worldMinX) * scale;
  const toMapY = (wz: number) => offsetY + (wz - worldMinZ) * scale;
  return { bounds, W, H, worldMinX, worldMinZ, scale, offsetX, offsetY, toMapX, toMapY };
}

const MapStaticBackdrop = React.memo<{
  level: HouseLevel;
  large: boolean;
  indoorZoom: boolean;
}>(({ level, large, indoorZoom }) => {
  const { bounds, W, H, scale, toMapX, toMapY } = getMapProjection(level, large, indoorZoom);
  const fs = large ? 7.5 : 3.2;

  const shopX = toMapX(-18.35);
  const shopY = toMapY(2.05);
  const shopW = toMapX(-12.85) - shopX;
  const shopH = toMapY(7.15) - shopY;

  const offX = toMapX(15.3);
  const offY = toMapY(1.6);
  const offW = toMapX(21.7) - offX;
  const offH = toMapY(6.8) - offY;

  if (indoorZoom) return null;

  return (
    <g>
      {!indoorZoom && (
        <>
            {/* Himalayan mountain ridge silhouette & Walkable Dhadha / Jungle zones */}
            <polygon
              points={`0,${toMapY(-48)} ${toMapX(-72)},${toMapY(-58)} ${toMapX(-14)},${toMapY(-50)} ${toMapX(24)},${toMapY(-58)} ${toMapX(74)},${toMapY(-52)} ${W},${toMapY(-56)} ${W},0 0,0`}
              fill="#334155"
              fillOpacity="0.65"
            />
            <ellipse
              cx={toMapX(-82)}
              cy={toMapY(-28)}
              rx={Math.max(8, (toMapX(-52) - toMapX(-112)) * 0.5)}
              ry={Math.max(6, (toMapY(-6) - toMapY(-50)) * 0.5)}
              fill="#15803d"
              fillOpacity="0.45"
              stroke="#4ade80"
              strokeWidth="0.6"
            />
            <ellipse
              cx={toMapX(86)}
              cy={toMapY(-28)}
              rx={Math.max(8, (toMapX(116) - toMapX(56)) * 0.5)}
              ry={Math.max(6, (toMapY(-6) - toMapY(-50)) * 0.5)}
              fill="#15803d"
              fillOpacity="0.45"
              stroke="#4ade80"
              strokeWidth="0.6"
            />
            <rect
              x={toMapX(-110)}
              y={toMapY(23)}
              width={Math.max(8, toMapX(-58) - toMapX(-110))}
              height={Math.max(8, toMapY(54) - toMapY(23))}
              rx="4"
              fill="#166534"
              fillOpacity="0.52"
              stroke="#22c55e"
              strokeWidth="0.6"
            />
            <rect
              x={toMapX(58)}
              y={toMapY(25)}
              width={Math.max(8, toMapX(110) - toMapX(58))}
              height={Math.max(8, toMapY(55) - toMapY(25))}
              rx="4"
              fill="#166534"
              fillOpacity="0.52"
              stroke="#22c55e"
              strokeWidth="0.6"
            />
            {/* 4 City District Plazas (Lalitpur, Pokhara Lakeside, Surya Nagar & Birat Metro) */}
            {CITY_DISTRICTS.map((cd) => {
              const cx = toMapX(cd.minX);
              const cy = toMapY(cd.minZ);
              const cw = Math.max(6, toMapX(cd.maxX) - cx);
              const ch = Math.max(6, toMapY(cd.maxZ) - cy);
              return (
                <g key={cd.id}>
                  <rect
                    x={cx}
                    y={cy}
                    width={cw}
                    height={ch}
                    rx="3"
                    fill="#334155"
                    fillOpacity="0.62"
                    stroke="#f59e0b"
                    strokeOpacity="0.7"
                    strokeWidth="0.7"
                  />
                  {large && (
                    <text
                      x={cx + cw * 0.5}
                      y={cy + 9}
                      fontSize={fs * 0.85}
                      fontWeight="bold"
                      textAnchor="middle"
                      fill="#fde68a"
                    >
                      {cd.name.toUpperCase()}
                    </text>
                  )}
                </g>
              );
            })}

            {/* Phewa Mirror Lake in Pokhara Lakeside */}
            <ellipse
              cx={toMapX(PHEWA_LAKE.cx)}
              cy={toMapY(PHEWA_LAKE.cz)}
              rx={Math.max(4, PHEWA_LAKE.rx * scale)}
              ry={Math.max(3, PHEWA_LAKE.rz * scale)}
              fill="#0284c7"
              fillOpacity="0.88"
              stroke="#7dd3fc"
              strokeWidth="0.8"
            />

            {/* Main East-West Highway (West & East of Khola River Bridge) */}
            <rect
              x={toMapX(-192)}
              y={toMapY(11.1)}
              width={Math.max(3, toMapX(36) - toMapX(-192))}
              height={Math.max(4, toMapY(16.4) - toMapY(11.1))}
              fill="#475569"
            />
            <rect
              x={toMapX(48.5)}
              y={toMapY(11.1)}
              width={Math.max(3, toMapX(274) - toMapX(48.5))}
              height={Math.max(4, toMapY(16.4) - toMapY(11.1))}
              fill="#475569"
            />

            {/* Winding Curved Highways ("Gumauro Bato") & City Roundabouts (Chowks) */}
            {SAMPLED_CURVED_ROADS.map((road) => {
              const ptsAttr = road.pts
                .map(([rx, rz]) => `${toMapX(rx).toFixed(1)},${toMapY(rz).toFixed(1)}`)
                .join(' ');
              const strokeW = Math.max(large ? 3.2 : 1.6, road.width * scale);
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
                  r={Math.max(2.5, rb.outerR * scale)}
                  fill="#475569"
                />
                <circle
                  cx={toMapX(rb.x)}
                  cy={toMapY(rb.z)}
                  r={Math.max(1.2, rb.innerR * scale)}
                  fill="#22c55e"
                  stroke="#cbd5e1"
                  strokeWidth="0.5"
                />
              </g>
            ))}
            {/* South Meadow Stroll Trail */}
            <rect
              x={toMapX(-34)}
              y={toMapY(32.5)}
              width={toMapX(64) - toMapX(-34)}
              height={Math.max(2, toMapY(34.5) - toMapY(32.5))}
              rx="1"
              fill="#a8a29e"
              fillOpacity="0.65"
            />
            {/* Driveway & Front Path */}
            <rect
              x={toMapX(5.1)}
              y={toMapY(3.6)}
              width={Math.max(3, toMapX(9.7) - toMapX(5.1))}
              height={Math.max(4, toMapY(11.3) - toMapY(3.6))}
              rx="1.2"
              fill="#64748b"
              fillOpacity="0.65"
            />
            <rect
              x={toMapX(15.7)}
              y={toMapY(6.8)}
              width={Math.max(3, toMapX(21.3) - toMapX(15.7))}
              height={Math.max(3, toMapY(11.3) - toMapY(6.8))}
              rx="1"
              fill="#64748b"
              fillOpacity="0.65"
            />
            <rect
              x={toMapX(-0.9)}
              y={toMapY(bounds.maxZ)}
              width={Math.max(2, toMapX(0.9) - toMapX(-0.9))}
              height={Math.max(3, toMapY(11.3) - toMapY(bounds.maxZ))}
              fill="#94a3b8"
              fillOpacity="0.6"
            />

            {/* Dream Mart Shop */}
            <rect
              x={shopX}
              y={shopY}
              width={shopW}
              height={shopH}
              rx="1.2"
              fill="#fb923c"
              fillOpacity="0.4"
              stroke="#fdba74"
              strokeWidth="0.9"
            />
            <text
              x={shopX + shopW / 2}
              y={shopY + shopH / 2 + fs * 0.35}
              fontSize={fs}
              fontWeight="bold"
              textAnchor="middle"
              fill="#ffedd5"
            >
              SHOP
            </text>

            {/* Skyline Office */}
            <rect
              x={offX}
              y={offY}
              width={offW}
              height={offH}
              rx="1.2"
              fill="#38bdf8"
              fillOpacity="0.4"
              stroke="#7dd3fc"
              strokeWidth="0.9"
            />
            <text
              x={offX + offW / 2}
              y={offY + offH / 2 + fs * 0.35}
              fontSize={fs}
              fontWeight="bold"
              textAnchor="middle"
              fill="#e0f2fe"
            >
              OFFICE
            </text>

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
              const nw = Math.max(2, toMapX(nh.cx + 5.4) - nx);
              const nht = Math.max(2, toMapY(nh.cz + 3.9) - ny);
              return (
                <g key={nh.name}>
                  <rect
                    x={nx}
                    y={ny}
                    width={nw}
                    height={nht}
                    rx="1"
                    fill={nh.col}
                    fillOpacity="0.32"
                    stroke={nh.col}
                    strokeWidth="0.7"
                  />
                  <text
                    x={nx + nw / 2}
                    y={ny + nht / 2 + fs * 0.3}
                    fontSize={fs * 0.85}
                    fontWeight="bold"
                    textAnchor="middle"
                    fill="#f8fafc"
                  >
                    {nh.name}
                  </text>
                </g>
              );
            })}

            {/* West Village Tea Stall Pavilion */}
            <circle
              cx={toMapX(-48.5)}
              cy={toMapY(5.5)}
              r={large ? 8 : 3.2}
              fill="#f59e0b"
              fillOpacity="0.45"
              stroke="#fde047"
              strokeWidth="0.8"
            />
            {large && (
              <text
                x={toMapX(-48.5)}
                y={toMapY(5.5) + 14}
                fontSize={fs * 0.85}
                fontWeight="bold"
                textAnchor="middle"
                fill="#fef3c7"
              >
                TEA PLAZA
              </text>
            )}

            {/* Flowing Khola Mountain River + North/Main/South Road Bridges & Jholunge Bridge */}
            <path
              d={`M ${toMapX(43.2)} ${0} Q ${toMapX(41.2)} ${toMapY(10)} ${toMapX(42.8)} ${toMapY(20)} T ${toMapX(42.2)} ${H}`}
              fill="none"
              stroke="#0ea5e9"
              strokeWidth={Math.max(3, toMapX(45.8) - toMapX(40.0))}
              strokeOpacity="0.82"
            />
            {[-36.0, 13.8, 56.0].map((bz) => (
              <rect
                key={bz}
                x={toMapX(36.0)}
                y={toMapY(bz - 2.7)}
                width={Math.max(3, toMapX(49.0) - toMapX(36.0))}
                height={Math.max(2.5, toMapY(bz + 2.7) - toMapY(bz - 2.7))}
                fill="#64748b"
                stroke="#cbd5e1"
                strokeWidth="0.7"
              />
            ))}
            <rect
              x={toMapX(35.6)}
              y={toMapY(21.6)}
              width={Math.max(3, toMapX(49.0) - toMapX(35.6))}
              height={Math.max(2, toMapY(23.4) - toMapY(21.6))}
              fill="#38bdf8"
              stroke="#facc15"
              strokeWidth="0.7"
            />

            {/* Pashupati Mandir */}
            <rect
              x={toMapX(24.5)}
              y={toMapY(18.2)}
              width={Math.max(4, toMapX(32.8) - toMapX(24.5))}
              height={Math.max(4, toMapY(27.2) - toMapY(18.2))}
              rx="1.2"
              fill="#dc2626"
              fillOpacity="0.45"
              stroke="#facc15"
              strokeWidth="0.9"
            />
            <text
              x={toMapX(28.65)}
              y={toMapY(22.9) + fs * 0.35}
              fontSize={fs * 0.85}
              fontWeight="bold"
              textAnchor="middle"
              fill="#fef08a"
            >
              MANDIR
            </text>

            {/* East Chautari, Police Office & Viewpoint Gazebo */}
            <circle
              cx={toMapX(56.5)}
              cy={toMapY(6.0)}
              r={large ? 7 : 2.8}
              fill="#14b8a6"
              fillOpacity="0.45"
              stroke="#5eead4"
              strokeWidth="0.8"
            />
            <rect
              x={toMapX(66.7)}
              y={toMapY(1.2)}
              width={Math.max(4, toMapX(74.5) - toMapX(66.7))}
              height={Math.max(3, toMapY(5.8) - toMapY(1.2))}
              rx="1"
              fill="#1d4ed8"
              fillOpacity="0.62"
              stroke="#93c5fd"
              strokeWidth="0.9"
            />
            <rect
              x={toMapX(74.6)}
              y={toMapY(5.6)}
              width={Math.max(2, toMapX(78.5) - toMapX(74.6))}
              height={Math.max(2, toMapY(9.6) - toMapY(5.6))}
              rx="0.8"
              fill="#334155"
              fillOpacity="0.7"
              stroke="#ef4444"
              strokeWidth="0.7"
            />
            <circle
              cx={toMapX(60.5)}
              cy={toMapY(22.5)}
              r={large ? 8.5 : 3.2}
              fill="#ef4444"
              fillOpacity="0.4"
              stroke="#fde047"
              strokeWidth="0.9"
            />

            {/* Tribhuvan Int'l Airport Apron, Terminal & Runway 02/20 */}
            <rect
              x={toMapX(118)}
              y={toMapY(16.6)}
              width={Math.max(6, toMapX(154) - toMapX(118))}
              height={Math.max(4, toMapY(38.4) - toMapY(16.6))}
              rx="1.5"
              fill="#475569"
              fillOpacity="0.72"
              stroke="#94a3b8"
              strokeWidth="0.6"
            />
            <rect
              x={toMapX(126)}
              y={toMapY(0)}
              width={Math.max(4, toMapX(146) - toMapX(126))}
              height={Math.max(3, toMapY(7.6) - toMapY(0))}
              rx="1.2"
              fill="#0284c7"
              fillOpacity="0.65"
              stroke="#7dd3fc"
              strokeWidth="0.9"
            />
            <rect
              x={toMapX(122)}
              y={toMapY(23)}
              width={Math.max(14, toMapX(234) - toMapX(122))}
              height={Math.max(4, toMapY(35) - toMapY(23))}
              rx="1.2"
              fill="#0f172a"
              stroke="#e2e8f0"
              strokeWidth="0.8"
            />
            <line
              x1={toMapX(125)}
              y1={toMapY(29)}
              x2={toMapX(231)}
              y2={toMapY(29)}
              stroke="#f8fafc"
              strokeWidth="0.9"
              strokeDasharray="3 2"
            />
            <circle
              cx={toMapX(148)}
              cy={toMapY(19.4)}
              r={large ? 5 : 2.2}
              fill="#dc2626"
              fillOpacity="0.82"
              stroke="#facc15"
              strokeWidth="0.8"
            />
            {large && (
              <text
                x={toMapX(148)}
                y={toMapY(19.4) + 2.4}
                fontSize={fs * 0.72}
                fontWeight="bold"
                textAnchor="middle"
                fill="#fef08a"
              >
                H
              </text>
            )}
            {large && (
              <>
                <text
                  x={toMapX(56.5)}
                  y={toMapY(6.0) - 10}
                  fontSize={fs * 0.85}
                  fontWeight="bold"
                  textAnchor="middle"
                  fill="#ccfbf1"
                >
                  CHAUTARI
                </text>
                <text
                  x={toMapX(71.0)}
                  y={toMapY(3.6) - 6}
                  fontSize={fs * 0.85}
                  fontWeight="bold"
                  textAnchor="middle"
                  fill="#bfdbfe"
                >
                  POLICE
                </text>
                <text
                  x={toMapX(60.5)}
                  y={toMapY(22.5) + 15}
                  fontSize={fs * 0.85}
                  fontWeight="bold"
                  textAnchor="middle"
                  fill="#fef08a"
                >
                  HIMAL GAZEBO
                </text>
                <text
                  x={toMapX(14)}
                  y={toMapY(33.8) + 11}
                  fontSize={fs * 0.85}
                  fontWeight="bold"
                  textAnchor="middle"
                  fill="#d9f99d"
                >
                  SOUTH MEADOW PARK
                </text>
                <text
                  x={toMapX(-82)}
                  y={toMapY(-28)}
                  fontSize={fs * 0.8}
                  fontWeight="bold"
                  textAnchor="middle"
                  fill="#bbf7d0"
                >
                  WEST DHADHA
                </text>
                <text
                  x={toMapX(86)}
                  y={toMapY(-28)}
                  fontSize={fs * 0.8}
                  fontWeight="bold"
                  textAnchor="middle"
                  fill="#bbf7d0"
                >
                  EAST DHADHA
                </text>
                <text
                  x={toMapX(-84)}
                  y={toMapY(39)}
                  fontSize={fs * 0.8}
                  fontWeight="bold"
                  textAnchor="middle"
                  fill="#86efac"
                >
                  WEST FOREST
                </text>
                <text
                  x={toMapX(84)}
                  y={toMapY(40)}
                  fontSize={fs * 0.8}
                  fontWeight="bold"
                  textAnchor="middle"
                  fill="#86efac"
                >
                  SURYA JUNGLE
                </text>
                <text
                  x={toMapX(136)}
                  y={toMapY(4.2) + fs * 0.3}
                  fontSize={fs * 0.8}
                  fontWeight="bold"
                  textAnchor="middle"
                  fill="#e0f2fe"
                >
                  TERMINAL
                </text>
                <text
                  x={toMapX(178)}
                  y={toMapY(29) - 8}
                  fontSize={fs * 0.85}
                  fontWeight="bold"
                  textAnchor="middle"
                  fill="#fef08a"
                >
                  AIRPORT · 02/20
                </text>
              </>
            )}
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
  const [channelSnap, setChannelSnap] = useState<MinimapSnapshot>(
    () => propSnapshot ?? channel?.getSnapshot() ?? DEFAULT_SNAPSHOT
  );

  useEffect(() => {
    if (!channel) return;
    setChannelSnap(channel.getSnapshot());
    return channel.subscribe(setChannelSnap);
  }, [channel]);

  const snapshot = propSnapshot ?? channelSnap;

  const renderMapSvg = (large: boolean) => {
    const { bounds, W, H, worldMinX, worldMinZ, scale, offsetX, offsetY, toMapX, toMapY } =
      getMapProjection(level, large, indoorZoom);

    const handleSvgClick = (e: React.MouseEvent<SVGSVGElement>) => {
      if (!large || !onSelectMapPoint) return;
      const rect = e.currentTarget.getBoundingClientRect();
      const svgX = ((e.clientX - rect.left) / Math.max(1, rect.width)) * W;
      const svgY = ((e.clientY - rect.top) / Math.max(1, rect.height)) * H;
      const wx = worldMinX + (svgX - offsetX) / scale;
      const wz = worldMinZ + (svgY - offsetY) / scale;
      const clampedX = Math.max(-220, Math.min(308, wx));
      const clampedZ = Math.max(-125, Math.min(120, wz));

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

    const px = Math.max(4, Math.min(W - 4, toMapX(snapshot.purnimaX)));
    const py = Math.max(4, Math.min(H - 4, toMapY(snapshot.purnimaZ)));
    const ux = Math.max(4, Math.min(W - 4, toMapX(snapshot.umeshX)));
    const uy = Math.max(4, Math.min(H - 4, toMapY(snapshot.umeshZ)));

    const dirX = Math.sin(snapshot.purnimaYaw);
    const dirY = Math.cos(snapshot.purnimaYaw);
    const fovAngle = Math.atan2(dirY, dirX);
    const coneLen = large ? 18 : 10;
    const coneSpread = 0.55;
    const cx1 = px + Math.cos(fovAngle - coneSpread) * coneLen;
    const cy1 = py + Math.sin(fovAngle - coneSpread) * coneLen;
    const cx2 = px + Math.cos(fovAngle + coneSpread) * coneLen;
    const cy2 = py + Math.sin(fovAngle + coneSpread) * coneLen;

    return (
      <svg
        viewBox={`0 0 ${W} ${H}`}
        onClick={handleSvgClick}
        className={`block rounded-xl bg-emerald-950/95 ${
          large
            ? 'w-full h-auto max-h-[52dvh] cursor-crosshair border border-white/15 shadow-inner'
            : 'w-[76px] h-[56px] sm:w-[108px] sm:h-[80px] rounded-lg sm:rounded-xl'
        }`}
      >
        <MapStaticBackdrop level={level} large={large} indoorZoom={indoorZoom} />

        {/* House footprint */}
        <rect
          x={hx}
          y={hy}
          width={hw}
          height={hh}
          rx="2"
          fill="#fef3c7"
          fillOpacity="0.25"
          stroke="#fcd34d"
          strokeWidth="1.2"
        />

        {/* Bedroom, Bathroom, Kitchen */}
        <rect
          x={bedX}
          y={bedY}
          width={bedW}
          height={bedH}
          fill={snapshot.currentRoom === 'bedroom' ? '#f472b6' : '#fda4af'}
          fillOpacity={snapshot.currentRoom === 'bedroom' ? 0.44 : 0.18}
          stroke="#fde68a"
          strokeWidth="0.7"
        />
        <rect
          x={bathX}
          y={bathY}
          width={bathW}
          height={bathH}
          fill={snapshot.currentRoom === 'bathroom' ? '#38bdf8' : '#7dd3fc'}
          fillOpacity={snapshot.currentRoom === 'bathroom' ? 0.48 : 0.22}
          stroke="#bae6fd"
          strokeWidth="0.7"
        />
        <rect
          x={kitX}
          y={kitY}
          width={kitW}
          height={kitH}
          fill={snapshot.currentRoom === 'kitchen' ? '#fb923c' : '#fdba74'}
          fillOpacity={snapshot.currentRoom === 'kitchen' ? 0.46 : 0.2}
          stroke="#fed7aa"
          strokeWidth="0.7"
        />

        {(indoorZoom || large) && (
          <>
            <line
              x1={toMapX(bedroom.maxX)}
              y1={toMapY(bedroom.doorZ - bedroom.doorHalf)}
              x2={toMapX(bedroom.maxX)}
              y2={toMapY(bedroom.doorZ + bedroom.doorHalf)}
              stroke="#4ade80"
              strokeWidth="1.8"
            />
            <line
              x1={toMapX(bathroom.maxX)}
              y1={toMapY(bathroom.doorZ - bathroom.doorHalf)}
              x2={toMapX(bathroom.maxX)}
              y2={toMapY(bathroom.doorZ + bathroom.doorHalf)}
              stroke="#4ade80"
              strokeWidth="1.8"
            />
            <line
              x1={toMapX(kitchen.doorX - kitchen.doorHalf)}
              y1={toMapY(kitchen.maxZ)}
              x2={toMapX(kitchen.doorX + kitchen.doorHalf)}
              y2={toMapY(kitchen.maxZ)}
              stroke="#4ade80"
              strokeWidth="1.8"
            />
          </>
        )}

        {indoorZoom && (
          <>
            <text x={bedX + bedW / 2} y={bedY + bedH / 2 + 2} fontSize="6" fontWeight="bold" textAnchor="middle" fill="#ffe4e6">BED</text>
            <text x={bathX + bathW / 2} y={bathY + bathH / 2 + 2} fontSize="6" fontWeight="bold" textAnchor="middle" fill="#e0f2fe">BATH</text>
            <text x={kitX + kitW / 2} y={kitY + kitH / 2 + 2} fontSize="6" fontWeight="bold" textAnchor="middle" fill="#ffedd5">KITCH</text>
          </>
        )}

        {/* Target beacon */}
        {snapshot.targetX !== undefined && snapshot.targetZ !== undefined && (
          <circle
            cx={Math.max(4, Math.min(W - 4, toMapX(snapshot.targetX)))}
            cy={Math.max(4, Math.min(H - 4, toMapY(snapshot.targetZ)))}
            r={large ? 6 : 4}
            fill="none"
            stroke="#facc15"
            strokeWidth="1.8"
          />
        )}

        {/* Purnima Facing Vision Cone */}
        <polygon points={`${px},${py} ${cx1},${cy1} ${cx2},${cy2}`} fill="#fda4af" fillOpacity="0.4" />

        {/* Umesh */}
        {snapshot.umeshVisible && <circle cx={ux} cy={uy} r={large ? 4.8 : 2.8} fill="#38bdf8" />}
        {/* Purnima */}
        <circle cx={px} cy={py} r={large ? 5.8 : 3.4} fill="#fb7185" stroke="#ffffff" strokeWidth="1.5" />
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
          className="w-full max-w-3xl max-h-[90dvh] flex flex-col rounded-3xl bg-slate-900 border border-white/20 text-white shadow-2xl overflow-hidden"
        >
          <div className="flex items-center justify-between px-4 sm:px-5 py-3.5 bg-slate-800/90 border-b border-white/15 shrink-0 gap-2">
            <div className="min-w-0">
              <h2 className="font-display text-base sm:text-lg font-bold text-amber-300 flex items-center gap-2 truncate">
                <Compass className="w-5 h-5 shrink-0" />
                <span>Nepal Valley &amp; Neighborhood Map</span>
              </h2>
              <p className="text-[11px] sm:text-xs text-slate-300 truncate">
                Tap anywhere on the map or choose a landmark to auto-walk there
              </p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setIndoorZoom((z) => !z)}
                className="px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-bold flex items-center gap-1.5 whitespace-nowrap"
              >
                {indoorZoom ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
                <span>{indoorZoom ? 'Full Valley' : 'House Rooms'}</span>
              </button>
              <button
                type="button"
                onClick={onToggleExpanded}
                aria-label="Close Large Map"
                className="w-9 h-9 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          <div className="min-h-0 flex-1 overflow-y-auto p-4 sm:p-5 space-y-4">
            {renderMapSvg(true)}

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
        {renderMapSvg(false)}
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
