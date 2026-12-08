import React, { useState } from 'react';
import { Maximize2, Minimize2 } from 'lucide-react';
import { HOUSE_ROOMS, getHouseBounds } from '../game/three/house';
import { HouseLevel } from '../game/types';
import { MinimapSnapshot } from './GameScene';

interface MinimapProps {
  level: HouseLevel;
  snapshot: MinimapSnapshot;
}

export const Minimap: React.FC<MinimapProps> = ({ level, snapshot }) => {
  const [indoorZoom, setIndoorZoom] = useState(false);
  const bounds = getHouseBounds(level);

  // Uniform aspect-preserving projection into 104x82 SVG viewBox
  const W = 104;
  const H = 82;

  const worldMinX = indoorZoom ? bounds.minX - 0.9 : Math.min(-35.5, bounds.minX - 2.0);
  const worldMaxX = indoorZoom ? bounds.maxX + 0.9 : Math.max(49.5, bounds.maxX + 4.0);
  const worldMinZ = indoorZoom ? bounds.minZ - 0.8 : Math.min(-7.5, bounds.minZ - 1.2);
  const worldMaxZ = indoorZoom ? bounds.maxZ + 1.0 : Math.max(28.5, bounds.maxZ + 12.0);

  const spanX = worldMaxX - worldMinX;
  const spanZ = worldMaxZ - worldMinZ;
  const scale = Math.min((W - 6) / spanX, (H - 6) / spanZ);
  const offsetX = (W - spanX * scale) / 2;
  const offsetY = (H - spanZ * scale) / 2;

  const toMapX = (wx: number) => offsetX + (wx - worldMinX) * scale;
  const toMapY = (wz: number) => offsetY + (wz - worldMinZ) * scale;

  const hx = toMapX(bounds.minX);
  const hy = toMapY(bounds.minZ);
  const hw = toMapX(bounds.maxX) - hx;
  const hh = toMapY(bounds.maxZ) - hy;

  const shopX = toMapX(-18.35);
  const shopY = toMapY(2.05);
  const shopW = toMapX(-12.85) - shopX;
  const shopH = toMapY(7.15) - shopY;

  const offX = toMapX(15.3);
  const offY = toMapY(1.6);
  const offW = toMapX(21.7) - offX;
  const offH = toMapY(6.8) - offY;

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

  // Purnima facing angle on top-down X/Z map (yaw=0 -> +Z down, yaw=PI -> -Z up)
  const dirX = Math.sin(snapshot.purnimaYaw);
  const dirY = Math.cos(snapshot.purnimaYaw);
  const fovAngle = Math.atan2(dirY, dirX);
  const coneLen = 11;
  const coneSpread = 0.55;
  const cx1 = px + Math.cos(fovAngle - coneSpread) * coneLen;
  const cy1 = py + Math.sin(fovAngle - coneSpread) * coneLen;
  const cx2 = px + Math.cos(fovAngle + coneSpread) * coneLen;
  const cy2 = py + Math.sin(fovAngle + coneSpread) * coneLen;

  const roomLabelMap: Record<string, string> = {
    living: 'Living',
    bathroom: 'Bath',
    kitchen: 'Kitchen',
    bedroom: 'Bedroom',
    outdoor: 'Yard',
  };

  return (
    <button
      type="button"
      onClick={() => setIndoorZoom((z) => !z)}
      aria-label={indoorZoom ? 'Zoom Out Minimap' : 'Zoom Into Rooms on Minimap'}
      title="Tap map to toggle Indoor / Property view"
      className="rounded-xl sm:rounded-2xl bg-slate-900/88 border border-white/20 p-1 sm:p-1.5 shadow-lg pointer-events-auto flex flex-col items-center gap-0.5 sm:gap-1 active:scale-95 transition"
    >
      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="block w-[74px] h-[58px] sm:w-[104px] sm:h-[82px] rounded-lg sm:rounded-xl bg-emerald-950/90"
      >
        {/* Driveway, Street, Neighborhood Shop & Office (in property view) */}
        {!indoorZoom && (
          <>
            <rect
              x={0}
              y={toMapY(11.2)}
              width={W}
              height={Math.max(5, toMapY(16.2) - toMapY(11.2))}
              fill="#334155"
            />
            <rect
              x={toMapX(5.1)}
              y={toMapY(3.6)}
              width={Math.max(4, toMapX(9.7) - toMapX(5.1))}
              height={Math.max(6, toMapY(11.3) - toMapY(3.6))}
              rx="1.5"
              fill="#64748b"
              fillOpacity="0.65"
            />
            <rect
              x={toMapX(15.7)}
              y={toMapY(6.8)}
              width={Math.max(4, toMapX(21.3) - toMapX(15.7))}
              height={Math.max(4, toMapY(11.3) - toMapY(6.8))}
              rx="1.2"
              fill="#64748b"
              fillOpacity="0.65"
            />
            <rect
              x={toMapX(-0.9)}
              y={toMapY(bounds.maxZ)}
              width={Math.max(3, toMapX(0.9) - toMapX(-0.9))}
              height={Math.max(4, toMapY(11.3) - toMapY(bounds.maxZ))}
              fill="#94a3b8"
              fillOpacity="0.6"
            />
            {/* Dream Mart Shop */}
            <rect
              x={shopX}
              y={shopY}
              width={shopW}
              height={shopH}
              rx="1.5"
              fill="#fb923c"
              fillOpacity="0.34"
              stroke="#fdba74"
              strokeWidth="0.9"
            />
            <text
              x={shopX + shopW / 2}
              y={shopY + shopH / 2 + 1.5}
              fontSize="4.2"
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
              rx="1.5"
              fill="#38bdf8"
              fillOpacity="0.34"
              stroke="#7dd3fc"
              strokeWidth="0.9"
            />
            <text
              x={offX + offW / 2}
              y={offY + offH / 2 + 1.5}
              fontSize="4"
              fontWeight="bold"
              textAnchor="middle"
              fill="#e0f2fe"
            >
              OFFICE
            </text>
            {/* Neighbor Houses around street */}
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
                <g key={nh.name}>
                  <rect
                    x={nx}
                    y={ny}
                    width={nw}
                    height={nht}
                    rx="1.2"
                    fill={nh.col}
                    fillOpacity="0.28"
                    stroke={nh.col}
                    strokeWidth="0.7"
                  />
                  <text
                    x={nx + nw / 2}
                    y={ny + nht / 2 + 1.3}
                    fontSize="3.4"
                    fontWeight="bold"
                    textAnchor="middle"
                    fill="#f8fafc"
                  >
                    {nh.name}
                  </text>
                </g>
              );
            })}
            {/* Flowing Khola Mountain River + Bridges */}
            <path
              d={`M ${toMapX(43.2)} ${0} Q ${toMapX(41.2)} ${toMapY(10)} ${toMapX(42.8)} ${toMapY(20)} T ${toMapX(42.2)} ${H}`}
              fill="none"
              stroke="#0ea5e9"
              strokeWidth={Math.max(4, toMapX(45.5) - toMapX(40.2))}
              strokeOpacity="0.82"
            />
            <rect
              x={toMapX(36.5)}
              y={toMapY(11.2)}
              width={Math.max(4, toMapX(48.5) - toMapX(36.5))}
              height={Math.max(4, toMapY(16.2) - toMapY(11.2))}
              fill="#64748b"
              stroke="#cbd5e1"
              strokeWidth="0.6"
            />
            <rect
              x={toMapX(36.0)}
              y={toMapY(21.7)}
              width={Math.max(4, toMapX(48.4) - toMapX(36.0))}
              height={Math.max(2.4, toMapY(23.3) - toMapY(21.7))}
              fill="#38bdf8"
              stroke="#facc15"
              strokeWidth="0.6"
            />
            {/* Pashupati Mandir */}
            <rect
              x={toMapX(24.5)}
              y={toMapY(18.2)}
              width={Math.max(5, toMapX(32.8) - toMapX(24.5))}
              height={Math.max(5, toMapY(27.2) - toMapY(18.2))}
              rx="1.5"
              fill="#dc2626"
              fillOpacity="0.45"
              stroke="#facc15"
              strokeWidth="0.9"
            />
            <text
              x={toMapX(28.65)}
              y={toMapY(22.9) + 1.2}
              fontSize="3.4"
              fontWeight="bold"
              textAnchor="middle"
              fill="#fef08a"
            >
              MANDIR
            </text>
          </>
        )}

        {/* House footprint */}
        <rect
          x={hx}
          y={hy}
          width={hw}
          height={hh}
          rx="2.5"
          fill="#fef3c7"
          fillOpacity="0.22"
          stroke="#fcd34d"
          strokeWidth="1.2"
        />

        {/* Bedroom */}
        <rect
          x={bedX}
          y={bedY}
          width={bedW}
          height={bedH}
          fill={snapshot.currentRoom === 'bedroom' ? '#f472b6' : '#fda4af'}
          fillOpacity={snapshot.currentRoom === 'bedroom' ? 0.42 : 0.16}
          stroke="#fde68a"
          strokeWidth="0.7"
        />
        {/* Bathroom */}
        <rect
          x={bathX}
          y={bathY}
          width={bathW}
          height={bathH}
          fill={snapshot.currentRoom === 'bathroom' ? '#38bdf8' : '#7dd3fc'}
          fillOpacity={snapshot.currentRoom === 'bathroom' ? 0.48 : 0.2}
          stroke="#bae6fd"
          strokeWidth="0.7"
        />
        {/* Kitchen */}
        <rect
          x={kitX}
          y={kitY}
          width={kitW}
          height={kitH}
          fill={snapshot.currentRoom === 'kitchen' ? '#fb923c' : '#fdba74'}
          fillOpacity={snapshot.currentRoom === 'kitchen' ? 0.46 : 0.18}
          stroke="#fed7aa"
          strokeWidth="0.7"
        />

        {/* Room Doorway Markers */}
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
        <line
          x1={toMapX(-0.55)}
          y1={toMapY(bounds.maxZ)}
          x2={toMapX(0.55)}
          y2={toMapY(bounds.maxZ)}
          stroke="#4ade80"
          strokeWidth="2"
        />

        {/* Tiny Room Letters */}
        <text
          x={bedX + bedW / 2}
          y={bedY + bedH / 2 + 2}
          fontSize="5.2"
          fontWeight="bold"
          textAnchor="middle"
          fill="#ffe4e6"
          fillOpacity="0.85"
        >
          BED
        </text>
        <text
          x={bathX + bathW / 2}
          y={bathY + bathH / 2 + 2}
          fontSize="5.2"
          fontWeight="bold"
          textAnchor="middle"
          fill="#e0f2fe"
          fillOpacity="0.85"
        >
          BATH
        </text>
        <text
          x={kitX + kitW / 2}
          y={kitY + kitH / 2 + 2}
          fontSize="5.2"
          fontWeight="bold"
          textAnchor="middle"
          fill="#ffedd5"
          fillOpacity="0.85"
        >
          KITCH
        </text>

        {/* Target beacon */}
        {snapshot.targetX !== undefined && snapshot.targetZ !== undefined && (
          <circle
            cx={Math.max(4, Math.min(W - 4, toMapX(snapshot.targetX)))}
            cy={Math.max(4, Math.min(H - 4, toMapY(snapshot.targetZ)))}
            r="4.2"
            fill="none"
            stroke="#facc15"
            strokeWidth="1.5"
          />
        )}

        {/* Purnima Facing Vision Cone */}
        <polygon points={`${px},${py} ${cx1},${cy1} ${cx2},${cy2}`} fill="#fda4af" fillOpacity="0.38" />

        {/* Umesh */}
        {snapshot.umeshVisible && <circle cx={ux} cy={uy} r="3" fill="#38bdf8" />}
        {/* Purnima */}
        <circle cx={px} cy={py} r="3.6" fill="#fb7185" stroke="#ffffff" strokeWidth="1.2" />
      </svg>
      <div className="flex items-center justify-between w-full px-1">
        <span className="text-[8px] sm:text-[9px] font-bold tracking-wide text-amber-200 uppercase leading-none">
          {roomLabelMap[snapshot.currentRoom] ?? 'Home'}
        </span>
        {indoorZoom ? (
          <Minimize2 className="w-2.5 h-2.5 text-slate-300" />
        ) : (
          <Maximize2 className="w-2.5 h-2.5 text-slate-300" />
        )}
      </div>
    </button>
  );
};
