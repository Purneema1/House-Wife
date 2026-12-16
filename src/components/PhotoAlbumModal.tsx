import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Camera,
  Check,
  ChevronLeft,
  ChevronRight,
  Download,
  Edit3,
  Heart,
  Image as ImageIcon,
  MapPin,
  Plus,
  RotateCcw,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import {
  AlbumFilter,
  AlbumPhoto,
  FAMILY_PHOTOS,
  PHOTO_TONE_PRESETS,
  PendingPhotoDraft,
  PhotoCategory,
  PhotoFilterTone,
  compressImageFileToDataUrl,
  getPhotoToneClass,
  loadFavoritePhotoIds,
  saveFavoritePhotoIds,
} from '../game/photoAlbum';
import { sound } from '../game/sound';

interface PhotoAlbumModalProps {
  userPhotos: AlbumPhoto[];
  canCaptureFromWorld: boolean;
  pendingDraft: PendingPhotoDraft | null;
  onStartCameraMode: () => void;
  onSaveDraftPhoto: (
    draft: PendingPhotoDraft,
    title: string,
    caption: string,
    category: PhotoCategory,
    filterTone?: PhotoFilterTone,
    locationLabel?: string
  ) => void;
  onClearDraft: () => void;
  onSetPendingDraft: (draft: PendingPhotoDraft) => void;
  onMovePhotoCategory: (id: string, category: PhotoCategory) => void;
  onDeletePhoto: (id: string) => void;
  onUpdatePhotoCaption: (id: string, caption: string) => void;
  onClose: () => void;
}

export const PhotoAlbumModal: React.FC<PhotoAlbumModalProps> = ({
  userPhotos,
  canCaptureFromWorld,
  pendingDraft,
  onStartCameraMode,
  onSaveDraftPhoto,
  onClearDraft,
  onSetPendingDraft,
  onMovePhotoCategory,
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
  const [draftTitle, setDraftTitle] = useState<string>('');
  const [draftCaption, setDraftCaption] = useState<string>('');
  const [draftLocation, setDraftLocation] = useState<string>('');
  const [draftTone, setDraftTone] = useState<PhotoFilterTone>('natural');
  const [draftCategory, setDraftCategory] = useState<PhotoCategory>('family');
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [favoriteIds, setFavoriteIds] = useState<string[]>(() => loadFavoritePhotoIds());
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (pendingDraft) {
      setDraftTitle(pendingDraft.defaultTitle);
      setDraftCaption(pendingDraft.defaultCaption);
      setDraftLocation(pendingDraft.locationLabel);
      setDraftTone('natural');
      setDraftCategory('family');
      setUploadError(null);
    }
  }, [pendingDraft]);

  const toggleFavorite = (id: string) => {
    sound.playTap();
    setFavoriteIds((prev) => {
      const exists = prev.includes(id);
      const next = exists ? prev.filter((item) => item !== id) : [...prev, id];
      return saveFavoritePhotoIds(next);
    });
  };

  const favoriteSet = useMemo(() => new Set(favoriteIds), [favoriteIds]);

  const userFamilyPhotos = useMemo(
    () => userPhotos.filter((p) => p.category === 'family'),
    [userPhotos]
  );
  const userCapturedPhotos = useMemo(
    () => userPhotos.filter((p) => p.category === 'captured'),
    [userPhotos]
  );
  const familyPhotos = useMemo(
    () => [...userFamilyPhotos, ...FAMILY_PHOTOS],
    [userFamilyPhotos]
  );
  const allPhotos = useMemo(
    () => [...userFamilyPhotos, ...userCapturedPhotos, ...FAMILY_PHOTOS],
    [userCapturedPhotos, userFamilyPhotos]
  );
  const favoritePhotos = useMemo(
    () => allPhotos.filter((p) => favoriteSet.has(p.id) || Boolean(p.favorite)),
    [allPhotos, favoriteSet]
  );

  const visiblePhotos = useMemo(() => {
    if (filter === 'captured') return userCapturedPhotos;
    if (filter === 'family') return familyPhotos;
    if (filter === 'favorites') return favoritePhotos;
    return allPhotos;
  }, [allPhotos, familyPhotos, favoritePhotos, filter, userCapturedPhotos]);

  const selectedIndex = useMemo(
    () => (selectedId ? visiblePhotos.findIndex((p) => p.id === selectedId) : -1),
    [selectedId, visiblePhotos]
  );
  const selectedPhoto = selectedIndex >= 0 ? visiblePhotos[selectedIndex] : null;
  const isSelectedFavorite = selectedPhoto
    ? favoriteSet.has(selectedPhoto.id) || Boolean(selectedPhoto.favorite)
    : false;

  useEffect(() => {
    setConfirmDeleteId(null);
    setEditingCaption(false);
    setCaptionDraft(selectedPhoto?.caption ?? '');
  }, [selectedPhoto?.id]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        if (pendingDraft) {
          onClearDraft();
        } else if (selectedPhoto) {
          setSelectedId(null);
        } else {
          onClose();
        }
        return;
      }
      if (!selectedPhoto || visiblePhotos.length < 2) return;
      if (editingCaption || pendingDraft) return;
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
  }, [editingCaption, onClearDraft, onClose, pendingDraft, selectedIndex, selectedPhoto, visiblePhotos]);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setUploadError(null);
    try {
      const dataUrl = await compressImageFileToDataUrl(file);
      const rawName = file.name.replace(/\.[^/.]+$/, '').replace(/[_-]+/g, ' ').trim();
      const todayLabel = new Date().toLocaleDateString(undefined, {
        month: 'short',
        day: 'numeric',
      });
      onSetPendingDraft({
        dataUrl,
        defaultTitle: rawName || 'Family Moment',
        defaultCaption: 'Purnima & Umesh special family memory.',
        locationLabel: 'Family Collection',
        dateLabel: todayLabel,
        source: 'upload',
      });
    } catch {
      setUploadError('Could not load that image. Please choose a JPG, PNG, or WebP photo.');
    }
  };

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
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleFileChange}
        className="hidden"
      />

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

          <div className="flex items-center gap-2 shrink-0 flex-wrap justify-end">
            {canCaptureFromWorld && (
              <button
                type="button"
                onClick={() => {
                  sound.playTap();
                  onStartCameraMode();
                }}
                className="px-3.5 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs sm:text-sm font-semibold flex items-center gap-1.5 shadow-sm active:scale-95 transition whitespace-nowrap min-h-[44px]"
              >
                <Camera className="w-4 h-4 shrink-0" />
                <span>Click 3D Photo</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                sound.playTap();
                fileInputRef.current?.click();
              }}
              className="px-3.5 py-2 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-white text-xs sm:text-sm font-semibold flex items-center gap-1.5 shadow-sm active:scale-95 transition whitespace-nowrap min-h-[44px]"
            >
              <Upload className="w-4 h-4 shrink-0" />
              <span>Add Photo</span>
            </button>
            <button
              type="button"
              onClick={() => {
                sound.playTap();
                onClose();
              }}
              aria-label="Close Photo Album"
              className="w-10 h-10 rounded-full bg-zinc-100 hover:bg-zinc-200 flex items-center justify-center text-zinc-700 transition"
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
                { id: 'family', label: `Family (${familyPhotos.length})` },
                { id: 'captured', label: `Captured (${userCapturedPhotos.length})` },
                { id: 'favorites', label: `Favorites (${favoritePhotos.length})` },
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
            {familyPhotos.length} family · {userCapturedPhotos.length} snapshots · {favoritePhotos.length} favorites
          </div>
        </div>

        {uploadError && (
          <div className="px-4 sm:px-6 py-2.5 bg-rose-50 border-b border-rose-200 text-rose-700 text-xs font-medium flex items-center justify-between">
            <span>{uploadError}</span>
            <button
              type="button"
              onClick={() => setUploadError(null)}
              className="text-rose-600 hover:text-rose-800 font-semibold"
            >
              Dismiss
            </button>
          </div>
        )}

        {/* Review & Add Clicked / Uploaded Photo Card */}
        {pendingDraft && (
          <div className="p-4 sm:p-5 bg-amber-50/75 border-b border-amber-200 shrink-0">
            <div className="max-w-3xl mx-auto rounded-2xl bg-white border border-amber-300 p-3.5 sm:p-4 shadow-sm flex flex-col sm:flex-row gap-4">
              <div className="w-full sm:w-52 space-y-2 shrink-0">
                <div className="aspect-[4/3] rounded-xl overflow-hidden bg-zinc-100 border border-zinc-200">
                  <img
                    src={pendingDraft.dataUrl}
                    alt="Preview of new photo"
                    className={`w-full h-full object-cover object-center transition-all duration-200 ${getPhotoToneClass(draftTone)}`}
                  />
                </div>
                <div className="grid grid-cols-2 gap-1">
                  {PHOTO_TONE_PRESETS.map((preset) => (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => {
                        sound.playTap();
                        setDraftTone(preset.id);
                      }}
                      className={`px-2 py-1 rounded-lg border text-[11px] font-semibold flex items-center gap-1.5 transition ${
                        draftTone === preset.id
                          ? 'bg-zinc-900 text-white border-zinc-900'
                          : 'bg-zinc-50 text-zinc-700 border-zinc-200 hover:bg-zinc-100'
                      }`}
                    >
                      <span className={`w-2.5 h-2.5 rounded-full shrink-0 ${preset.swatchClass}`} />
                      <span className="truncate">{preset.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex-1 min-w-0 space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-display text-sm sm:text-base font-bold text-zinc-900">
                    Add Photo to Album
                  </h3>
                  <span className="text-[11px] font-medium text-zinc-500">
                    {pendingDraft.dateLabel}
                  </span>
                </div>
                <input
                  type="text"
                  value={draftTitle}
                  onChange={(e) => setDraftTitle(e.target.value)}
                  maxLength={60}
                  placeholder="Photo title (e.g. Evening Walk Together)"
                  className="w-full px-3 py-1.5 rounded-xl bg-zinc-50 border border-zinc-200 text-sm font-medium text-zinc-900 focus:outline-none focus:border-amber-500"
                />
                <input
                  type="text"
                  value={draftCaption}
                  onChange={(e) => setDraftCaption(e.target.value)}
                  maxLength={120}
                  placeholder="Write a short memory note..."
                  className="w-full px-3 py-1.5 rounded-xl bg-zinc-50 border border-zinc-200 text-xs text-zinc-700 focus:outline-none focus:border-amber-500"
                />
                <div className="flex items-center gap-2">
                  <MapPin className="w-3.5 h-3.5 text-amber-700 shrink-0" />
                  <input
                    type="text"
                    value={draftLocation}
                    onChange={(e) => setDraftLocation(e.target.value)}
                    maxLength={40}
                    placeholder="Location (e.g. Home Garden)"
                    className="flex-1 px-3 py-1.5 rounded-xl bg-zinc-50 border border-zinc-200 text-xs font-medium text-zinc-800 focus:outline-none focus:border-amber-500"
                  />
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        sound.playTap();
                        setDraftCategory('family');
                      }}
                      className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold transition ${
                        draftCategory === 'family'
                          ? 'bg-amber-600 text-white'
                          : 'bg-zinc-100 hover:bg-zinc-200 text-zinc-700'
                      }`}
                    >
                      Family Photos
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        sound.playTap();
                        setDraftCategory('captured');
                      }}
                      className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold transition ${
                        draftCategory === 'captured'
                          ? 'bg-zinc-900 text-white'
                          : 'bg-zinc-100 hover:bg-zinc-200 text-zinc-700'
                      }`}
                    >
                      Captured Memories
                    </button>
                  </div>

                  <div className="flex items-center gap-2">
                    {pendingDraft.source === '3d' && canCaptureFromWorld && (
                      <button
                        type="button"
                        onClick={() => {
                          sound.playTap();
                          onClearDraft();
                          onStartCameraMode();
                        }}
                        className="px-3 py-1.5 rounded-xl bg-zinc-100 hover:bg-zinc-200 text-zinc-700 text-xs font-semibold flex items-center gap-1"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        <span>Retake</span>
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        sound.playTap();
                        onClearDraft();
                      }}
                      className="px-3 py-1.5 rounded-xl bg-zinc-100 hover:bg-zinc-200 text-zinc-700 text-xs font-semibold"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        sound.playSuccess();
                        onSaveDraftPhoto(
                          pendingDraft,
                          draftTitle.trim() || pendingDraft.defaultTitle,
                          draftCaption.trim() || pendingDraft.defaultCaption,
                          draftCategory,
                          draftTone,
                          draftLocation.trim() || pendingDraft.locationLabel
                        );
                        setFilter(draftCategory);
                      }}
                      className="px-3.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold flex items-center gap-1.5 shadow-sm"
                    >
                      <Check className="w-3.5 h-3.5" />
                      <span>
                        {draftCategory === 'family' ? 'Add to Family Photos' : 'Save Memory'}
                      </span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Media-First Gallery Grid */}
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain touch-pan-y game-scroll p-4 sm:p-6">
          {visiblePhotos.length === 0 ? (
            <div className="rounded-2xl bg-white border border-zinc-200 px-6 py-12 text-center max-w-md mx-auto my-6">
              <div className="w-12 h-12 rounded-2xl bg-amber-50 border border-amber-200 text-amber-700 flex items-center justify-center mx-auto mb-3">
                <ImageIcon className="w-6 h-6" />
              </div>
              <h3 className="font-display text-lg font-bold text-zinc-900">
                {filter === 'favorites' ? 'No favorite photos yet' : 'No captured memories yet'}
              </h3>
              <p className="text-sm text-zinc-600 mt-1.5 leading-relaxed">
                {filter === 'favorites'
                  ? 'Tap the heart on any photo in your album to save your treasured favorites here.'
                  : canCaptureFromWorld
                    ? 'Click a live 3D photo of Purnima and Umesh, or upload a photo from your device.'
                    : 'Enter the 3D world to click live photos or upload a photo from your device anytime.'}
              </p>
              {filter !== 'favorites' && (
                <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
                  {canCaptureFromWorld && (
                    <button
                      type="button"
                      onClick={() => {
                        sound.playTap();
                        onStartCameraMode();
                      }}
                      className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-sm font-semibold shadow-sm transition"
                    >
                      <Camera className="w-4 h-4" />
                      <span>Click 3D Photo</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      sound.playTap();
                      fileInputRef.current?.click();
                    }}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-white text-sm font-semibold shadow-sm transition"
                  >
                    <Upload className="w-4 h-4" />
                    <span>Add Photo</span>
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
              {visiblePhotos.map((photo, index) => {
                const isFeaturedLead = filter === 'all' && index === 0 && visiblePhotos.length > 2;
                const imgBroken = Boolean(failedIds[photo.id]);
                const isFav = favoriteSet.has(photo.id) || Boolean(photo.favorite);
                const toneClass = getPhotoToneClass(photo.filterTone);
                return (
                  <div
                    key={photo.id}
                    className={`group relative text-left rounded-2xl bg-white border border-zinc-200 overflow-hidden shadow-xs hover:shadow-md hover:border-zinc-300 transition flex flex-col ${
                      isFeaturedLead ? 'sm:col-span-2' : ''
                    }`}
                  >
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleFavorite(photo.id);
                      }}
                      aria-label={isFav ? 'Remove from favorites' : 'Add to favorites'}
                      className={`absolute top-2.5 right-2.5 z-10 w-8 h-8 rounded-full flex items-center justify-center backdrop-blur-sm border transition ${
                        isFav
                          ? 'bg-rose-500 text-white border-rose-400 shadow-sm'
                          : 'bg-zinc-950/45 text-white/90 border-white/25 hover:bg-zinc-950/70'
                      }`}
                    >
                      <Heart className={`w-4 h-4 ${isFav ? 'fill-current' : ''}`} />
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        sound.playTap();
                        setSelectedId(photo.id);
                      }}
                      className="text-left flex-1 flex flex-col"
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
                            className={`w-full h-full object-cover object-center group-hover:scale-[1.03] transition-transform duration-300 ${toneClass}`}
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
                          {photo.category === 'family' ? 'Family Photo' : 'Captured Memory'} ·{' '}
                          {photo.locationLabel} · {photo.dateLabel}
                        </div>
                      </div>
                    </button>
                  </div>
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
            className="flex flex-wrap items-center justify-between gap-3 text-white max-w-5xl w-full mx-auto shrink-0"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="min-w-0">
              <div className="text-xs font-medium text-zinc-400">
                {selectedPhoto.category === 'family' ? 'Family Photo' : 'Captured Memory'} ·{' '}
                {selectedPhoto.locationLabel} · {selectedPhoto.dateLabel}
              </div>
              <h3 className="font-display text-lg sm:text-xl font-bold text-white truncate">
                {selectedPhoto.title}
              </h3>
            </div>
            <div className="flex items-center gap-2 shrink-0 flex-wrap">
              <button
                type="button"
                onClick={() => toggleFavorite(selectedPhoto.id)}
                aria-label={isSelectedFavorite ? 'Unfavorite photo' : 'Favorite photo'}
                className={`px-3 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition ${
                  isSelectedFavorite
                    ? 'bg-rose-600 hover:bg-rose-700 text-white'
                    : 'bg-white/10 hover:bg-white/20 text-white'
                }`}
              >
                <Heart className={`w-4 h-4 ${isSelectedFavorite ? 'fill-current' : ''}`} />
                <span className="hidden sm:inline">
                  {isSelectedFavorite ? 'Favorited' : 'Favorite'}
                </span>
              </button>
              {selectedPhoto.category === 'captured' && (
                <button
                  type="button"
                  onClick={() => {
                    sound.playSuccess();
                    onMovePhotoCategory(selectedPhoto.id, 'family');
                  }}
                  className="px-3 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-semibold flex items-center gap-1.5 transition"
                >
                  <Plus className="w-4 h-4" />
                  <span>Add to Family Photos</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => handleDownload(selectedPhoto)}
                aria-label="Download Photo"
                className="px-3 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-semibold flex items-center gap-1.5 transition"
              >
                <Download className="w-4 h-4" />
                <span className="hidden sm:inline">Save Copy</span>
              </button>
              {(selectedPhoto.category === 'captured' || selectedPhoto.isCustom) &&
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
                    aria-label="Delete Photo"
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
                className={`max-h-full max-w-full rounded-2xl object-contain shadow-2xl border border-white/10 ${getPhotoToneClass(selectedPhoto.filterTone)}`}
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
            {(selectedPhoto.category === 'captured' || selectedPhoto.isCustom) && editingCaption ? (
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
                {(selectedPhoto.category === 'captured' || selectedPhoto.isCustom) && (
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
