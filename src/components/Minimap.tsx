import React, { useState } from 'react';
import { Maximize2, Minimize2 } from 'lucide-react';
import { getHouseBounds } from '../game/three/house';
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

  const worldMinX = indoorZoom ? bounds.minX - 0.9 : Math.min(-19.5, bounds.minX - 2.0);
  const worldMaxX = indoorZoom ? bounds.maxX + 0.9 : Math.max(22.8, bounds.maxX + 4.0);
  const worldMinZ = indoorZoom ? bounds.minZ - 0.8 : Math.min(-6.5, bounds.minZ - 1.2);
  const worldMaxZ = indoorZoom ? bounds.maxZ + 1.0 : Math.max(15.2, bounds.maxZ + 8.5);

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

  const bathX = toMapX(-5.5);
  const bathY = toMapY(-0.3);
  const bathW = toMapX(-2.3) - bathX;
  const bathH = toMapY(3.6) - bathY;

  const bedX = toMapX(-5.5);
  const bedY = toMapY(-4.2);
  const bedW = toMapX(-2.3) - bedX;
  const bedH = toMapY(-0.3) - bedY;

  const kitX = toMapX(2.0);
  const kitY = toMapY(-4.2);
  const kitW = toMapX(5.5) - kitX;
  const kitH = toMapY(-0.5) - kitY;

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
          x1={toMapX(-2.3)}
          y1={toMapY(-2.7)}
          x2={toMapX(-2.3)}
          y2={toMapY(-1.9)}
          stroke="#4ade80"
          strokeWidth="1.8"
        />
        <line
          x1={toMapX(-2.3)}
          y1={toMapY(1.2)}
          x2={toMapX(-2.3)}
          y2={toMapY(2.1)}
          stroke="#4ade80"
          strokeWidth="1.8"
        />
        <line
          x1={toMapX(2.7)}
          y1={toMapY(-0.5)}
          x2={toMapX(3.7)}
          y2={toMapY(-0.5)}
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
