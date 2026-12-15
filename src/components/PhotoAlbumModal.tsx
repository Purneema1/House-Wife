import React, { useEffect, useMemo, useState } from 'react';
import {
  Camera,
  Check,
  ChevronLeft,
  ChevronRight,
  Download,
  Edit3,
  Heart,
  Image as ImageIcon,
  Trash2,
  X,
} from 'lucide-react';
import { AlbumFilter, AlbumPhoto, FAMILY_PHOTOS } from '../game/photoAlbum';
import { sound } from '../game/sound';

interface PhotoAlbumModalProps {
  capturedPhotos: AlbumPhoto[];
  canCaptureFromWorld: boolean;
  onTakePhoto: () => void;
  onDeletePhoto: (id: string) => void;
  onUpdatePhotoCaption: (id: string, caption: string) => void;
  onClose: () => void;
}

export const PhotoAlbumModal: React.FC<PhotoAlbumModalProps> = ({
  capturedPhotos,
  canCaptureFromWorld,
  onTakePhoto,
  onDeletePhoto,
  onUpdatePhotoCaption,
  onClose,
}) => {
  const [filter, setFilter] = useState<AlbumFilter>('all');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [failedIds, setFailedIds] = useState<Record<string, boolean>>({});
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [editingCaption, setEditingCaption] = useState<boolean>(false);
  const [captionDraft, setCaptionDraft] = useState<string>('');

  const allPhotos = useMemo(
    () => [...capturedPhotos, ...FAMILY_PHOTOS],
    [capturedPhotos]
  );

  const visiblePhotos = useMemo(() => {
    if (filter === 'captured') return capturedPhotos;
    if (filter === 'family') return FAMILY_PHOTOS;
    return allPhotos;
  }, [allPhotos, capturedPhotos, filter]);

  const selectedIndex = useMemo(
    () => (selectedId ? visiblePhotos.findIndex((p) => p.id === selectedId) : -1),
    [selectedId, visiblePhotos]
  );
  const selectedPhoto = selectedIndex >= 0 ? visiblePhotos[selectedIndex] : null;

  useEffect(() => {
    setConfirmDeleteId(null);
    setEditingCaption(false);
    setCaptionDraft(selectedPhoto?.caption ?? '');
  }, [selectedPhoto?.id]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        if (selectedPhoto) {
          setSelectedId(null);
        } else {
          onClose();
        }
        return;
      }
      if (!selectedPhoto || visiblePhotos.length < 2) return;
      if (editingCaption) return;
      if (e.key === 'ArrowRight') {
        const nextIdx = (selectedIndex + 1) % visiblePhotos.length;
        setSelectedId(visiblePhotos[nextIdx].id);
      } else if (e.key === 'ArrowLeft') {
        const prevIdx = (selectedIndex - 1 + visiblePhotos.length) % visiblePhotos.length;
        setSelectedId(visiblePhotos[prevIdx].id);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [editingCaption, onClose, selectedIndex, selectedPhoto, visiblePhotos]);

  const handleDownload = (photo: AlbumPhoto) => {
    sound.playTap();
    const link = document.createElement('a');
    link.href = photo.src;
    const slug = photo.title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '_')
      .replace(/^_|_$/g, '');
    link.download = `${slug || 'purnima_umesh_memory'}.jpg`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleConfirmDelete = (id: string) => {
    sound.playTap();
    const nextList = visiblePhotos.filter((p) => p.id !== id);
    onDeletePhoto(id);
    setConfirmDeleteId(null);
    if (nextList.length === 0) {
      setSelectedId(null);
    } else {
      const nextIndex = Math.min(selectedIndex, nextList.length - 1);
      setSelectedId(nextList[nextIndex].id);
    }
  };

  const handleSaveCaption = () => {
    if (!selectedPhoto) return;
    sound.playTap();
    onUpdatePhotoCaption(selectedPhoto.id, captionDraft.trim() || selectedPhoto.title);
    setEditingCaption(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/80 p-2.5 sm:p-5">
      <div
        onWheel={(e) => e.stopPropagation()}
        onTouchMove={(e) => e.stopPropagation()}
        className="w-full max-w-4xl max-h-[90dvh] flex flex-col rounded-3xl bg-[#FAF8F5] border border-zinc-200 shadow-2xl overflow-hidden text-zinc-900"
      >
        {/* Clean 3-Zone Editorial Top Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 px-4 sm:px-6 py-4 bg-white border-b border-zinc-200 shrink-0">
          <div className="min-w-0">
            <div className="text-[11px] font-semibold uppercase tracking-[0.14em] text-amber-700">
              Purnima &amp; Umesh
            </div>
            <h2 className="font-display text-xl sm:text-2xl font-bold tracking-tight text-zinc-900 truncate">
              Family Photo Album
            </h2>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {canCaptureFromWorld && (
              <button
                type="button"
                onClick={() => {
                  sound.playTap();
                  onTakePhoto();
                }}
                className="px-3.5 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs sm:text-sm font-semibold flex items-center gap-1.5 shadow-sm active:scale-95 transition whitespace-nowrap"
              >
                <Camera className="w-4 h-4 shrink-0" />
                <span>Take Photo</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                sound.playTap();
                onClose();
              }}
              aria-label="Close Photo Album"
              className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-zinc-100 hover:bg-zinc-200 flex items-center justify-center text-zinc-700 transition"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Category Filter Tabs + Unboxed Summary Line */}
        <div className="flex flex-wrap items-center justify-between gap-2 px-4 sm:px-6 py-3 bg-white/80 border-b border-zinc-200 shrink-0">
          <div className="flex items-center gap-1.5 overflow-x-auto">
            {(
              [
                { id: 'all', label: `All (${allPhotos.length})` },
                { id: 'captured', label: `Captured Memories (${capturedPhotos.length})` },
                { id: 'family', label: `Family Photos (${FAMILY_PHOTOS.length})` },
              ] as const
            ).map((tab) => {
              const active = filter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    sound.playTap();
                    setFilter(tab.id);
                  }}
                  className={`px-3 py-1.5 rounded-xl text-xs sm:text-sm font-semibold whitespace-nowrap transition ${
                    active
                      ? 'bg-zinc-900 text-white'
                      : 'bg-zinc-100 hover:bg-zinc-200 text-zinc-700'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
          <div className="text-xs text-zinc-500 font-medium">
            {capturedPhotos.length} in-game snapshots · {FAMILY_PHOTOS.length} family prints
          </div>
        </div>

        {/* Media-First Gallery Grid */}
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain touch-pan-y game-scroll p-4 sm:p-6">
          {visiblePhotos.length === 0 ? (
            <div className="rounded-2xl bg-white border border-zinc-200 px-6 py-12 text-center max-w-md mx-auto my-6">
              <div className="w-12 h-12 rounded-2xl bg-amber-50 border border-amber-200 text-amber-700 flex items-center justify-center mx-auto mb-3">
                <ImageIcon className="w-6 h-6" />
              </div>
              <h3 className="font-display text-lg font-bold text-zinc-900">
                No captured memories yet
              </h3>
              <p className="text-sm text-zinc-600 mt-1.5 leading-relaxed">
                {canCaptureFromWorld
                  ? 'Snap a live photo of Purnima, Umesh, your home, or the valley road to save it here.'
                  : 'Enter the 3D world and tap the camera button anytime to capture your favorite moments.'}
              </p>
              {canCaptureFromWorld && (
                <button
                  type="button"
                  onClick={() => {
                    sound.playTap();
                    onTakePhoto();
                  }}
                  className="mt-4 inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-sm font-semibold shadow-sm transition"
                >
                  <Camera className="w-4 h-4" />
                  <span>Capture First Memory</span>
                </button>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
              {visiblePhotos.map((photo, index) => {
                const isFeaturedLead = filter === 'all' && index === 0 && visiblePhotos.length > 2;
                const imgBroken = Boolean(failedIds[photo.id]);
                return (
                  <button
                    key={photo.id}
                    type="button"
                    onClick={() => {
                      sound.playTap();
                      setSelectedId(photo.id);
                    }}
                    className={`group text-left rounded-2xl bg-white border border-zinc-200 overflow-hidden shadow-xs hover:shadow-md hover:border-zinc-300 transition flex flex-col ${
                      isFeaturedLead ? 'sm:col-span-2' : ''
                    }`}
                  >
                    <div
                      className={`relative w-full overflow-hidden bg-zinc-100 ${
                        isFeaturedLead ? 'aspect-[16/9]' : 'aspect-[4/3]'
                      }`}
                    >
                      {!imgBroken ? (
                        <img
                          src={photo.src}
                          alt={photo.title}
                          loading="lazy"
                          onError={() =>
                            setFailedIds((prev) => ({ ...prev, [photo.id]: true }))
                          }
                          className="w-full h-full object-cover object-center group-hover:scale-[1.03] transition-transform duration-300"
                        />
                      ) : (
                        <div
                          className={`w-full h-full bg-gradient-to-br ${
                            photo.fallbackTone ?? 'from-zinc-700 to-zinc-900'
                          } flex flex-col items-center justify-center p-4 text-center text-white`}
                        >
                          <Heart className="w-6 h-6 mb-1.5 opacity-85" />
                          <span className="font-display font-bold text-sm">
                            {photo.title}
                          </span>
                        </div>
                      )}
                    </div>

                    <div className="p-3.5 sm:p-4 flex-1 flex flex-col justify-between gap-1">
                      <div>
                        <h3 className="font-display font-bold text-sm sm:text-base text-zinc-900 tracking-tight line-clamp-1">
                          {photo.title}
                        </h3>
                        <p className="text-xs text-zinc-600 mt-0.5 line-clamp-2 leading-relaxed">
                          {photo.caption}
                        </p>
                      </div>
                      <div className="pt-1.5 text-[11px] font-medium text-zinc-500 truncate">
                        {photo.category === 'captured' ? 'Captured Memory' : 'Family Photo'} ·{' '}
                        {photo.locationLabel} · {photo.dateLabel}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Fullscreen Photo Lightbox Viewer */}
      {selectedPhoto && (
        <div
          className="fixed inset-0 z-[60] bg-zinc-950/92 flex flex-col justify-between p-3 sm:p-6"
          onClick={() => setSelectedId(null)}
        >
          {/* Lightbox Top Bar */}
          <div
            className="flex items-center justify-between gap-3 text-white max-w-5xl w-full mx-auto shrink-0"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="min-w-0">
              <div className="text-xs font-medium text-zinc-400">
                {selectedPhoto.category === 'captured' ? 'Captured Memory' : 'Family Photo'} ·{' '}
                {selectedPhoto.locationLabel} · {selectedPhoto.dateLabel}
              </div>
              <h3 className="font-display text-lg sm:text-xl font-bold text-white truncate">
                {selectedPhoto.title}
              </h3>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => handleDownload(selectedPhoto)}
                aria-label="Download Photo"
                className="px-3 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-semibold flex items-center gap-1.5 transition"
              >
                <Download className="w-4 h-4" />
                <span className="hidden sm:inline">Save Copy</span>
              </button>
              {selectedPhoto.category === 'captured' &&
                (confirmDeleteId === selectedPhoto.id ? (
                  <button
                    type="button"
                    onClick={() => handleConfirmDelete(selectedPhoto.id)}
                    className="px-3 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold flex items-center gap-1.5 transition"
                  >
                    <Trash2 className="w-4 h-4" />
                    <span>Confirm Delete</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      sound.playTap();
                      setConfirmDeleteId(selectedPhoto.id);
                    }}
                    aria-label="Delete Memory"
                    className="px-3 py-2 rounded-xl bg-white/10 hover:bg-rose-600/80 text-white text-xs font-semibold flex items-center gap-1.5 transition"
                  >
                    <Trash2 className="w-4 h-4" />
                    <span className="hidden sm:inline">Delete</span>
                  </button>
                ))}
              <button
                type="button"
                onClick={() => {
                  sound.playTap();
                  setSelectedId(null);
                }}
                aria-label="Close Lightbox"
                className="w-10 h-10 rounded-full bg-white/15 hover:bg-white/25 text-white flex items-center justify-center transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Center Photo Canvas + Prev/Next */}
          <div
            className="relative flex-1 min-h-0 flex items-center justify-center max-w-5xl w-full mx-auto my-3"
            onClick={(e) => e.stopPropagation()}
          >
            {visiblePhotos.length > 1 && (
              <button
                type="button"
                onClick={() => {
                  sound.playTap();
                  const prevIdx =
                    (selectedIndex - 1 + visiblePhotos.length) % visiblePhotos.length;
                  setSelectedId(visiblePhotos[prevIdx].id);
                }}
                aria-label="Previous Photo"
                className="absolute left-1 sm:left-3 z-10 w-10 h-10 rounded-full bg-zinc-900/75 hover:bg-zinc-800 border border-white/15 text-white flex items-center justify-center transition"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
            )}

            {!failedIds[selectedPhoto.id] ? (
              <img
                src={selectedPhoto.src}
                alt={selectedPhoto.title}
                onError={() =>
                  setFailedIds((prev) => ({ ...prev, [selectedPhoto.id]: true }))
                }
                className="max-h-full max-w-full rounded-2xl object-contain shadow-2xl border border-white/10"
              />
            ) : (
              <div
                className={`w-full max-w-xl aspect-[4/3] rounded-2xl bg-gradient-to-br ${
                  selectedPhoto.fallbackTone ?? 'from-zinc-700 to-zinc-900'
                } flex flex-col items-center justify-center p-6 text-center text-white border border-white/15`}
              >
                <Heart className="w-9 h-9 mb-2 opacity-85" />
                <div className="font-display text-lg font-bold">{selectedPhoto.title}</div>
              </div>
            )}

            {visiblePhotos.length > 1 && (
              <button
                type="button"
                onClick={() => {
                  sound.playTap();
                  const nextIdx = (selectedIndex + 1) % visiblePhotos.length;
                  setSelectedId(visiblePhotos[nextIdx].id);
                }}
                aria-label="Next Photo"
                className="absolute right-1 sm:right-3 z-10 w-10 h-10 rounded-full bg-zinc-900/75 hover:bg-zinc-800 border border-white/15 text-white flex items-center justify-center transition"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            )}
          </div>

          {/* Caption Footer */}
          <div
            className="max-w-3xl w-full mx-auto text-center text-zinc-200 shrink-0"
            onClick={(e) => e.stopPropagation()}
          >
            {selectedPhoto.category === 'captured' && editingCaption ? (
              <div className="flex items-center justify-center gap-2 max-w-lg mx-auto">
                <input
                  type="text"
                  value={captionDraft}
                  onChange={(e) => setCaptionDraft(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') handleSaveCaption();
                  }}
                  maxLength={120}
                  autoFocus
                  placeholder="Write a memory note..."
                  className="flex-1 px-3 py-2 rounded-xl bg-zinc-900 border border-white/25 text-sm text-white placeholder:text-zinc-500 focus:outline-none focus:border-amber-400"
                />
                <button
                  type="button"
                  onClick={handleSaveCaption}
                  className="px-3 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-semibold flex items-center gap-1"
                >
                  <Check className="w-4 h-4" />
                  <span>Save</span>
                </button>
              </div>
            ) : (
              <div className="flex items-center justify-center gap-2 text-sm text-zinc-200">
                <span>{selectedPhoto.caption}</span>
                {selectedPhoto.category === 'captured' && (
                  <button
                    type="button"
                    onClick={() => {
                      sound.playTap();
                      setCaptionDraft(selectedPhoto.caption);
                      setEditingCaption(true);
                    }}
                    aria-label="Edit Caption"
                    title="Edit Caption"
                    className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-zinc-300 hover:text-white transition"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            )}
            <div className="text-xs text-zinc-500 mt-1.5">
              Photo {selectedIndex + 1} of {visiblePhotos.length}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
