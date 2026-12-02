import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Plus, Music, Search, Settings, ChevronRight, ChevronLeft, 
  Trash2, Edit3, Check, X, Guitar, Heart, Share2,
  MoreHorizontal, ArrowLeft, Star, Clock, ListMusic
} from 'lucide-react';

// Types
interface Chord {
  name: string;
  frets: number[][]; // [string, fret] pairs
  fingers: number[]; // finger numbers for each string
}

interface Song {
  id: string;
  title: string;
  artist: string;
  chords: ChordProgression[];
  lyrics: string;
  isFavorite: boolean;
  createdAt: number;
  updatedAt: number;
  key: string;
}

interface ChordProgression {
  section: string;
  chords: string[];
  lyrics?: string;
}

// Chord library for guitar diagrams
const CHORD_LIBRARY: Record<string, number[][]> = {
  'C': [[1,2],[2,4],[3,5],[4,5],[5,3]],
  'D': [[2,3],[3,2],[4,3]],
  'E': [[1,0],[2,0],[3,1],[4,2],[5,2],[6,0]],
  'F': [[1,1],[2,1],[3,2],[4,3],[5,3],[6,1]],
  'G': [[1,3],[2,0],[3,0],[4,0],[5,2],[6,3]],
  'A': [[2,2],[3,2],[4,2]],
  'B': [[2,2],[3,4],[4,4],[5,4],[6,2]],
  'Am': [[1,0],[2,1],[3,2],[4,2],[5,0]],
  'Bm': [[2,2],[3,4],[4,4],[5,2]],
  'Cm': [[1,3],[2,4],[3,5],[4,5],[5,3]],
  'Dm': [[1,1],[2,3],[3,2]],
  'Em': [[1,0],[2,0],[3,0],[4,2],[5,2],[6,0]],
  'Fm': [[1,1],[2,1],[3,1],[4,3],[5,3],[6,1]],
  'Gm': [[1,3],[2,3],[3,3],[4,5],[5,5],[6,3]],
  'A7': [[2,2],[3,2],[4,2],[5,0]],
  'B7': [[2,2],[3,4],[4,2],[5,4],[6,2]],
  'C7': [[1,0],[2,3],[3,2],[4,3],[5,1],[6,3]],
  'D7': [[2,1],[3,2],[4,1],[5,0]],
  'E7': [[1,0],[2,0],[3,1],[4,0],[5,2],[6,0]],
  'G7': [[1,1],[2,0],[3,0],[4,0],[5,2],[6,3]],
  'Am7': [[1,0],[2,1],[3,0],[4,2],[5,0]],
  'Em7': [[1,0],[2,0],[3,0],[4,2],[5,2],[6,0]],
  'Dm7': [[1,1],[2,3],[3,0],[4,2]],
};

// Utility
const generateId = () => Math.random().toString(36).substr(2, 9) + Date.now().toString(36);

// Guitar Chord Diagram Component
function ChordDiagram({ chordName, size = 120 }: { chordName: string; size?: number }) {
  const frets = CHORD_LIBRARY[chordName];
  const stringCount = 6;
  const fretCount = 5;
  const padding = size * 0.15;
  const diagramWidth = size - padding * 2;
  const diagramHeight = size - padding * 2;
  const stringSpacing = diagramWidth / (stringCount - 1);
  const fretSpacing = diagramHeight / fretCount;

  return (
    <div className="flex flex-col items-center">
      <span className="text-sm font-semibold text-gray-800 mb-1">{chordName}</span>
      <svg width={size} height={size * 0.85} viewBox={`0 0 ${size} ${size * 0.85}`}>
        {/* Nut */}
        <rect x={padding} y={padding} width={diagramWidth} height={3} fill="#333" rx={1} />
        
        {/* Frets */}
        {Array.from({ length: fretCount + 1 }, (_, i) => (
          <line
            key={`fret-${i}`}
            x1={padding}
            y1={padding + i * fretSpacing}
            x2={padding + diagramWidth}
            y2={padding + i * fretSpacing}
            stroke="#999"
            strokeWidth={i === 0 ? 3 : 1}
          />
        ))}
        
        {/* Strings */}
        {Array.from({ length: stringCount }, (_, i) => (
          <line
            key={`string-${i}`}
            x1={padding + i * stringSpacing}
            y1={padding}
            x2={padding + i * stringSpacing}
            y2={padding + diagramHeight}
            stroke="#666"
            strokeWidth={1}
          />
        ))}

        {/* Finger positions */}
        {frets && frets.map(([string, fret], idx) => {
          if (fret === 0) {
            return (
              <text
                key={idx}
                x={padding + (string - 1) * stringSpacing}
                y={padding - 8}
                textAnchor="middle"
                fontSize={size * 0.08}
                fill="#34C759"
                fontWeight="bold"
              >
                ○
              </text>
            );
          }
          return (
            <circle
              key={idx}
              cx={padding + (string - 1) * stringSpacing}
              cy={padding + (fret - 0.5) * fretSpacing}
              r={size * 0.06}
              fill="#007AFF"
              className="chord-dot"
            />
          );
        })}
      </svg>
    </div>
  );
}

// Tab Bar Component
function TabBar({ activeTab, onTabChange }: { activeTab: string; onTabChange: (tab: string) => void }) {
  const tabs = [
    { id: 'songs', icon: ListMusic, label: 'Песни' },
    { id: 'chords', icon: Guitar, label: 'Аккорды' },
    { id: 'favorites', icon: Heart, label: 'Избранное' },
    { id: 'settings', icon: Settings, label: 'Ещё' },
  ];

  return (
    <div className="ios-blur fixed bottom-0 left-0 right-0 border-t border-ios-separator safe-area-bottom z-50">
      <div className="flex justify-around items-center py-2 max-w-lg mx-auto">
        {tabs.map(tab => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => onTabChange(tab.id)}
              className="flex flex-col items-center gap-0.5 px-4 py-1 transition-all"
            >
              <Icon
                size={24}
                className={isActive ? 'text-ios-blue' : 'text-ios-gray'}
                fill={isActive ? '#007AFF' : 'none'}
                strokeWidth={isActive ? 2.5 : 1.5}
              />
              <span className={`text-[10px] ${isActive ? 'text-ios-blue font-medium' : 'text-ios-gray'}`}>
                {tab.label}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

// Song List Item
function SongListItem({ song, onClick }: { song: Song; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className="ios-list-item w-full flex items-center gap-3 px-4 py-3 bg-white border-b border-ios-separator transition-all active:bg-gray-100"
    >
      <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-ios-blue to-ios-purple flex items-center justify-center flex-shrink-0">
        <Music size={20} className="text-white" />
      </div>
      <div className="flex-1 text-left min-w-0">
        <p className="font-semibold text-[15px] text-gray-900 truncate">{song.title}</p>
        <p className="text-[13px] text-ios-gray truncate">{song.artist}</p>
      </div>
      <div className="flex items-center gap-2 flex-shrink-0">
        {song.isFavorite && <Heart size={14} className="text-ios-red" fill="#FF3B30" />}
        <ChevronRight size={18} className="text-ios-gray3" />
      </div>
    </button>
  );
}

// Songs Tab
function SongsTab({ songs, onSongClick, onAddSong }: { songs: Song[]; onSongClick: (song: Song) => void; onAddSong: () => void }) {
  const [searchQuery, setSearchQuery] = useState('');
  
  const filteredSongs = songs.filter(song =>
    song.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    song.artist.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="pb-24">
      {/* Header */}
      <div className="sticky top-0 z-40 ios-blur">
        <div className="px-4 pt-14 pb-2">
          <h1 className="text-[34px] font-bold text-gray-900">Мои песни</h1>
        </div>
        {/* Search bar */}
        <div className="px-4 pb-3">
          <div className="relative">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-ios-gray" />
            <input
              type="text"
              placeholder="Поиск"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-4 py-2.5 bg-ios-gray5 rounded-xl text-[15px] text-gray-900 placeholder:text-ios-gray outline-none"
            />
          </div>
        </div>
      </div>

      {/* Song list */}
      <div className="mx-4 mt-2 bg-white rounded-xl overflow-hidden ios-card">
        {filteredSongs.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 px-4">
            <div className="w-16 h-16 rounded-full bg-ios-gray5 flex items-center justify-center mb-4">
              <Music size={28} className="text-ios-gray3" />
            </div>
            <p className="text-ios-gray text-center text-[15px]">
              {searchQuery ? 'Ничего не найдено' : 'Добавьте свою первую песню'}
            </p>
          </div>
        ) : (
          filteredSongs.map((song, idx) => (
            <div key={song.id} className={idx === 0 ? '' : 'border-t border-ios-separator'}>
              <SongListItem song={song} onClick={() => onSongClick(song)} />
            </div>
          ))
        )}
      </div>

      {/* Add button */}
      <button
        onClick={onAddSong}
        className="fixed bottom-24 right-6 w-14 h-14 rounded-full bg-ios-blue shadow-lg shadow-ios-blue/30 flex items-center justify-center active:scale-95 transition-transform z-40"
      >
        <Plus size={28} className="text-white" />
      </button>
    </div>
  );
}

// Chords Tab
function ChordsTab() {
  const [selectedKey, setSelectedKey] = useState('C');
  const keys = ['C', 'D', 'E', 'F', 'G', 'A', 'B'];
  
  const chordsForKey = Object.keys(CHORD_LIBRARY).filter(chord => {
    if (selectedKey === 'C') return chord.startsWith('C') || chord === 'Am' || chord === 'Em';
    if (selectedKey === 'G') return chord.startsWith('G') || chord === 'Em' || chord === 'D';
    if (selectedKey === 'D') return chord.startsWith('D') || chord === 'A' || chord === 'Bm';
    if (selectedKey === 'A') return chord.startsWith('A') || chord === 'E' || chord === 'F#m';
    if (selectedKey === 'E') return chord.startsWith('E') || chord === 'A' || chord === 'B';
    if (selectedKey === 'F') return chord.startsWith('F') || chord === 'Dm' || chord === 'C';
    if (selectedKey === 'B') return chord.startsWith('B') || chord === 'F#' || chord === 'G#m';
    return chord.startsWith(selectedKey);
  });

  return (
    <div className="pb-24">
      <div className="sticky top-0 z-40 ios-blur">
        <div className="px-4 pt-14 pb-2">
          <h1 className="text-[34px] font-bold text-gray-900">Аккорды</h1>
        </div>
        {/* Key selector */}
        <div className="px-4 pb-3">
          <div className="flex gap-2 overflow-x-auto pb-2 no-scrollbar">
            {keys.map(key => (
              <button
                key={key}
                onClick={() => setSelectedKey(key)}
                className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-all ${
                  selectedKey === key
                    ? 'bg-ios-blue text-white'
                    : 'bg-ios-gray5 text-gray-700'
                }`}
              >
                {key}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Chord diagrams grid */}
      <div className="px-4 grid grid-cols-2 gap-3">
        {chordsForKey.map(chord => (
          <div key={chord} className="bg-white rounded-2xl p-4 ios-card flex flex-col items-center">
            <ChordDiagram chordName={chord} size={130} />
          </div>
        ))}
      </div>

      {chordsForKey.length === 0 && (
        <div className="flex flex-col items-center justify-center py-16 px-4">
          <p className="text-ios-gray text-center text-[15px]">
            Аккорды для тональности {selectedKey} скоро будут добавлены
          </p>
        </div>
      )}
    </div>
  );
}

// Favorites Tab
function FavoritesTab({ songs, onSongClick }: { songs: Song[]; onSongClick: (song: Song) => void }) {
  const favoriteSongs = songs.filter(s => s.isFavorite);

  return (
    <div className="pb-24">
      <div className="sticky top-0 z-40 ios-blur">
        <div className="px-4 pt-14 pb-2">
          <h1 className="text-[34px] font-bold text-gray-900">Избранное</h1>
        </div>
      </div>

      <div className="mx-4 mt-2 bg-white rounded-xl overflow-hidden ios-card">
        {favoriteSongs.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 px-4">
            <div className="w-16 h-16 rounded-full bg-ios-gray5 flex items-center justify-center mb-4">
              <Heart size={28} className="text-ios-gray3" />
            </div>
            <p className="text-ios-gray text-center text-[15px]">
              Добавьте песни в избранное
            </p>
          </div>
        ) : (
          favoriteSongs.map((song, idx) => (
            <div key={song.id} className={idx === 0 ? '' : 'border-t border-ios-separator'}>
              <SongListItem song={song} onClick={() => onSongClick(song)} />
            </div>
          ))
        )}
      </div>
    </div>
  );
}

// Settings Tab
function SettingsTab({ songs, onClearData }: { songs: Song[]; onClearData: () => void }) {
  const [showConfirm, setShowConfirm] = useState(false);

  return (
    <div className="pb-24">
      <div className="sticky top-0 z-40 ios-blur">
        <div className="px-4 pt-14 pb-2">
          <h1 className="text-[34px] font-bold text-gray-900">Ещё</h1>
        </div>
      </div>

      <div className="mx-4 mt-2">
        {/* Stats */}
        <div className="bg-white rounded-xl overflow-hidden ios-card mb-6">
          <div className="px-4 py-3 border-b border-ios-separator">
            <p className="text-xs text-ios-gray uppercase tracking-wide">Статистика</p>
          </div>
          <div className="px-4 py-3 flex items-center justify-between border-b border-ios-separator">
            <span className="text-[15px] text-gray-900">Всего песен</span>
            <span className="text-[15px] text-ios-gray">{songs.length}</span>
          </div>
          <div className="px-4 py-3 flex items-center justify-between">
            <span className="text-[15px] text-gray-900">Избранных</span>
            <span className="text-[15px] text-ios-gray">{songs.filter(s => s.isFavorite).length}</span>
          </div>
        </div>

        {/* Actions */}
        <div className="bg-white rounded-xl overflow-hidden ios-card mb-6">
          <div className="px-4 py-3 border-b border-ios-separator">
            <p className="text-xs text-ios-gray uppercase tracking-wide">Данные</p>
          </div>
          <button
            onClick={() => setShowConfirm(true)}
            className="w-full px-4 py-3 flex items-center justify-between active:bg-gray-100 transition-colors"
          >
            <span className="text-[15px] text-ios-red">Удалить все данные</span>
            <ChevronRight size={18} className="text-ios-gray3" />
          </button>
        </div>

        {/* About */}
        <div className="bg-white rounded-xl overflow-hidden ios-card">
          <div className="px-4 py-3 border-b border-ios-separator">
            <p className="text-xs text-ios-gray uppercase tracking-wide">О приложении</p>
          </div>
          <div className="px-4 py-3 flex items-center justify-between border-b border-ios-separator">
            <span className="text-[15px] text-gray-900">Версия</span>
            <span className="text-[15px] text-ios-gray">1.0.0</span>
          </div>
          <div className="px-4 py-3 flex items-center justify-between">
            <span className="text-[15px] text-gray-900">Разработчик</span>
            <span className="text-[15px] text-ios-gray">ChordApp</span>
          </div>
        </div>
      </div>

      {/* Confirm dialog */}
      <AnimatePresence>
        {showConfirm && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] flex items-end justify-center bg-black/40"
            onClick={() => setShowConfirm(false)}
          >
            <motion.div
              initial={{ y: 300 }}
              animate={{ y: 0 }}
              exit={{ y: 300 }}
              transition={{ type: 'spring', damping: 25, stiffness: 300 }}
              className="w-full max-w-lg bg-ios-gray6 rounded-t-2xl p-6"
              onClick={e => e.stopPropagation()}
            >
              <h3 className="text-[17px] font-semibold text-center mb-2">Удалить все данные?</h3>
              <p className="text-[13px] text-ios-gray text-center mb-6">Это действие нельзя отменить. Все песни будут удалены.</p>
              <button
                onClick={() => { onClearData(); setShowConfirm(false); }}
                className="w-full py-3.5 bg-ios-red text-white rounded-xl font-semibold text-[17px] mb-3 active:opacity-80"
              >
                Удалить всё
              </button>
              <button
                onClick={() => setShowConfirm(false)}
                className="w-full py-3.5 bg-white text-ios-blue rounded-xl font-semibold text-[17px] active:opacity-80"
              >
                Отмена
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// Song Detail View
function SongDetailView({ song, onBack, onUpdate, onDelete }: { 
  song: Song; 
  onBack: () => void; 
  onUpdate: (song: Song) => void;
  onDelete: () => void;
}) {
  const [showMenu, setShowMenu] = useState(false);

  const toggleFavorite = () => {
    onUpdate({ ...song, isFavorite: !song.isFavorite });
  };

  return (
    <motion.div
      initial={{ x: '100%' }}
      animate={{ x: 0 }}
      exit={{ x: '100%' }}
      transition={{ type: 'spring', damping: 30, stiffness: 300 }}
      className="fixed inset-0 z-50 bg-ios-bg overflow-y-auto"
    >
      {/* Navigation bar */}
      <div className="sticky top-0 z-40 ios-blur border-b border-ios-separator">
        <div className="flex items-center justify-between px-4 pt-12 pb-3">
          <button onClick={onBack} className="flex items-center gap-1 text-ios-blue">
            <ChevronLeft size={22} />
            <span className="text-[17px]">Назад</span>
          </button>
          <div className="flex items-center gap-3">
            <button onClick={toggleFavorite}>
              <Heart
                size={22}
                className={song.isFavorite ? 'text-ios-red' : 'text-ios-blue'}
                fill={song.isFavorite ? '#FF3B30' : 'none'}
              />
            </button>
            <button onClick={() => setShowMenu(!showMenu)}>
              <MoreHorizontal size={22} className="text-ios-blue" />
            </button>
          </div>
        </div>
      </div>

      {/* Song content */}
      <div className="px-4 py-6">
        {/* Song header */}
        <div className="mb-6">
          <h1 className="text-[28px] font-bold text-gray-900 mb-1">{song.title}</h1>
          <p className="text-[17px] text-ios-gray">{song.artist}</p>
          <div className="flex items-center gap-2 mt-2">
            <span className="px-2.5 py-1 bg-ios-gray5 rounded-full text-xs text-ios-gray font-medium">
              Тональность: {song.key}
            </span>
          </div>
        </div>

        {/* Chord progressions */}
        {song.chords.map((section, idx) => (
          <div key={idx} className="mb-6">
            <h3 className="text-[13px] font-semibold text-ios-gray uppercase tracking-wide mb-3">
              {section.section}
            </h3>
            
            {/* Chord buttons */}
            <div className="flex flex-wrap gap-2 mb-3">
              {section.chords.map((chord, cidx) => (
                <div key={cidx} className="bg-white rounded-xl px-3 py-2 ios-card">
                  <span className="text-[15px] font-semibold text-ios-blue">{chord}</span>
                </div>
              ))}
            </div>

            {/* Lyrics */}
            {section.lyrics && (
              <div className="bg-white rounded-xl p-4 ios-card">
                <pre className="text-[14px] text-gray-800 whitespace-pre-wrap font-sans leading-relaxed">
                  {section.lyrics}
                </pre>
              </div>
            )}
          </div>
        ))}

        {/* Chord diagrams */}
        {song.chords.length > 0 && (
          <div className="mt-8">
            <h3 className="text-[13px] font-semibold text-ios-gray uppercase tracking-wide mb-3">
              Схемы аккордов
            </h3>
            <div className="grid grid-cols-3 gap-3">
              {[...new Set(song.chords.flatMap(s => s.chords))].map(chord => (
                <div key={chord} className="bg-white rounded-2xl p-3 ios-card flex flex-col items-center">
                  <ChordDiagram chordName={chord} size={100} />
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Menu overlay */}
      <AnimatePresence>
        {showMenu && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[60] bg-black/40"
            onClick={() => setShowMenu(false)}
          >
            <motion.div
              initial={{ y: -20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: -20, opacity: 0 }}
              className="absolute top-28 right-4 bg-white rounded-xl overflow-hidden shadow-xl w-48"
              onClick={e => e.stopPropagation()}
            >
              <button
                onClick={() => { setShowMenu(false); onDelete(); }}
                className="w-full px-4 py-3 flex items-center gap-3 text-left active:bg-gray-100"
              >
                <Trash2 size={18} className="text-ios-red" />
                <span className="text-[15px] text-ios-red">Удалить</span>
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

// Add/Edit Song View
function SongEditor({ song, onSave, onBack }: { 
  song?: Song; 
  onSave: (song: Song) => void; 
  onBack: () => void;
}) {
  const [title, setTitle] = useState(song?.title || '');
  const [artist, setArtist] = useState(song?.artist || '');
  const [key, setKey] = useState(song?.key || 'C');
  const [sections, setSections] = useState<ChordProgression[]>(
    song?.chords || [{ section: 'Куплет 1', chords: [], lyrics: '' }]
  );
  const [activeSection, setActiveSection] = useState(0);

  const keys = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
  const availableChords = Object.keys(CHORD_LIBRARY);

  const addSection = () => {
    const newSection: ChordProgression = {
      section: `Раздел ${sections.length + 1}`,
      chords: [],
      lyrics: ''
    };
    setSections([...sections, newSection]);
    setActiveSection(sections.length);
  };

  const updateSection = (index: number, field: string, value: any) => {
    const updated = [...sections];
    (updated[index] as any)[field] = value;
    setSections(updated);
  };

  const addChordToSection = (chord: string) => {
    const updated = [...sections];
    updated[activeSection].chords.push(chord);
    setSections(updated);
  };

  const removeChordFromSection = (chordIndex: number) => {
    const updated = [...sections];
    updated[activeSection].chords.splice(chordIndex, 1);
    setSections(updated);
  };

  const removeSection = (index: number) => {
    if (sections.length <= 1) return;
    const updated = sections.filter((_, i) => i !== index);
    setSections(updated);
    if (activeSection >= updated.length) {
      setActiveSection(Math.max(0, updated.length - 1));
    }
  };

  const handleSave = () => {
    if (!title.trim()) return;
    
    const now = Date.now();
    const newSong: Song = {
      id: song?.id || generateId(),
      title: title.trim(),
      artist: artist.trim() || 'Неизвестный исполнитель',
      key,
      chords: sections.filter(s => s.chords.length > 0 || s.lyrics),
      lyrics: '',
      isFavorite: song?.isFavorite || false,
      createdAt: song?.createdAt || now,
      updatedAt: now,
    };
    onSave(newSong);
  };

  return (
    <motion.div
      initial={{ x: '100%' }}
      animate={{ x: 0 }}
      exit={{ x: '100%' }}
      transition={{ type: 'spring', damping: 30, stiffness: 300 }}
      className="fixed inset-0 z-50 bg-ios-bg overflow-y-auto"
    >
      {/* Navigation bar */}
      <div className="sticky top-0 z-40 ios-blur border-b border-ios-separator">
        <div className="flex items-center justify-between px-4 pt-12 pb-3">
          <button onClick={onBack} className="flex items-center gap-1 text-ios-blue">
            <ChevronLeft size={22} />
            <span className="text-[17px]">Отмена</span>
          </button>
          <h2 className="text-[17px] font-semibold text-gray-900">
            {song ? 'Редактировать' : 'Новая песня'}
          </h2>
          <button 
            onClick={handleSave}
            className={`text-[17px] font-semibold ${title.trim() ? 'text-ios-blue' : 'text-ios-gray3'}`}
            disabled={!title.trim()}
          >
            Сохранить
          </button>
        </div>
      </div>

      <div className="px-4 py-4">
        {/* Basic info */}
        <div className="bg-white rounded-xl overflow-hidden ios-card mb-4">
          <div className="border-b border-ios-separator">
            <input
              type="text"
              placeholder="Название песни"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full px-4 py-3.5 text-[17px] text-gray-900 placeholder:text-ios-gray3 outline-none bg-transparent"
            />
          </div>
          <div className="border-b border-ios-separator">
            <input
              type="text"
              placeholder="Исполнитель"
              value={artist}
              onChange={(e) => setArtist(e.target.value)}
              className="w-full px-4 py-3.5 text-[17px] text-gray-900 placeholder:text-ios-gray3 outline-none bg-transparent"
            />
          </div>
          <div className="px-4 py-3 flex items-center justify-between">
            <span className="text-[15px] text-gray-900">Тональность</span>
            <select
              value={key}
              onChange={(e) => setKey(e.target.value)}
              className="text-[15px] text-ios-blue bg-transparent outline-none appearance-none pr-6"
            >
              {keys.map(k => (
                <option key={k} value={k}>{k}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Sections */}
        <div className="mb-4">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-[13px] font-semibold text-ios-gray uppercase tracking-wide">Разделы</h3>
            <button onClick={addSection} className="text-[15px] text-ios-blue font-medium">
              + Раздел
            </button>
          </div>

          {/* Section tabs */}
          <div className="flex gap-2 overflow-x-auto pb-2 mb-3">
            {sections.map((section, idx) => (
              <button
                key={idx}
                onClick={() => setActiveSection(idx)}
                className={`px-3 py-1.5 rounded-full text-[13px] font-medium whitespace-nowrap transition-all ${
                  activeSection === idx
                    ? 'bg-ios-blue text-white'
                    : 'bg-ios-gray5 text-gray-700'
                }`}
              >
                {section.section}
              </button>
            ))}
          </div>

          {/* Active section editor */}
          <div className="bg-white rounded-xl overflow-hidden ios-card">
            <div className="border-b border-ios-separator">
              <input
                type="text"
                placeholder="Название раздела"
                value={sections[activeSection]?.section || ''}
                onChange={(e) => updateSection(activeSection, 'section', e.target.value)}
                className="w-full px-4 py-3 text-[15px] text-gray-900 placeholder:text-ios-gray3 outline-none bg-transparent"
              />
            </div>

            {/* Chords in section */}
            <div className="px-4 py-3 border-b border-ios-separator">
              <p className="text-xs text-ios-gray mb-2">Аккорды (нажмите чтобы добавить)</p>
              <div className="flex flex-wrap gap-2 mb-3">
                {sections[activeSection]?.chords.map((chord, idx) => (
                  <button
                    key={idx}
                    onClick={() => removeChordFromSection(idx)}
                    className="flex items-center gap-1 px-3 py-1.5 bg-ios-blue/10 rounded-lg"
                  >
                    <span className="text-[14px] font-semibold text-ios-blue">{chord}</span>
                    <X size={12} className="text-ios-blue" />
                  </button>
                ))}
              </div>
              <div className="flex flex-wrap gap-1.5">
                {availableChords.map(chord => (
                  <button
                    key={chord}
                    onClick={() => addChordToSection(chord)}
                    className="px-2.5 py-1 bg-ios-gray5 rounded-md text-[13px] text-gray-700 active:bg-ios-gray4 transition-colors"
                  >
                    {chord}
                  </button>
                ))}
              </div>
            </div>

            {/* Lyrics */}
            <div>
              <textarea
                placeholder="Текст песни (необязательно)"
                value={sections[activeSection]?.lyrics || ''}
                onChange={(e) => updateSection(activeSection, 'lyrics', e.target.value)}
                rows={6}
                className="w-full px-4 py-3 text-[15px] text-gray-900 placeholder:text-ios-gray3 outline-none bg-transparent resize-none"
              />
            </div>

            {/* Remove section button */}
            {sections.length > 1 && (
              <div className="border-t border-ios-separator">
                <button
                  onClick={() => removeSection(activeSection)}
                  className="w-full px-4 py-3 text-center text-[15px] text-ios-red active:bg-red-50"
                >
                  Удалить раздел
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </motion.div>
  );
}

// Main App
export default function App() {
  const [activeTab, setActiveTab] = useState('songs');
  const [songs, setSongs] = useState<Song[]>([]);
  const [selectedSong, setSelectedSong] = useState<Song | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [editingSong, setEditingSong] = useState<Song | undefined>(undefined);

  // Load songs from localStorage
  useEffect(() => {
    const saved = localStorage.getItem('chord-app-songs');
    if (saved) {
      try {
        setSongs(JSON.parse(saved));
      } catch (e) {
        console.error('Failed to parse saved songs');
      }
    } else {
      // Demo songs
      const demoSongs: Song[] = [
        {
          id: generateId(),
          title: 'Звезда по имени Солнце',
          artist: 'Кино',
          key: 'Am',
          chords: [
            { section: 'Куплет 1', chords: ['Am', 'Dm', 'E', 'Am'], lyrics: 'Белый снег, серый лёд\nНа растрескавшейся земле...' },
            { section: 'Припев', chords: ['Am', 'Dm', 'E', 'Am'], lyrics: 'Звезда по имени Солнце\nМой последний шанс...' },
          ],
          lyrics: '',
          isFavorite: true,
          createdAt: Date.now() - 86400000,
          updatedAt: Date.now() - 86400000,
        },
        {
          id: generateId(),
          title: 'Перемен',
          artist: 'Кино',
          key: 'Am',
          chords: [
            { section: 'Куплет 1', chords: ['Am', 'G', 'F', 'E'], lyrics: 'Вместо тепла - зелень стекла\nВместо огня - дым...' },
            { section: 'Припев', chords: ['Am', 'G', 'F', 'E'], lyrics: 'Нашим сердцам\nВместо слов - стук\nНам нужны перемены!' },
          ],
          lyrics: '',
          isFavorite: false,
          createdAt: Date.now() - 172800000,
          updatedAt: Date.now() - 172800000,
        },
        {
          id: generateId(),
          title: 'Wonderwall',
          artist: 'Oasis',
          key: 'Em',
          chords: [
            { section: 'Verse', chords: ['Em', 'G', 'D', 'A'], lyrics: "Today is gonna be the day\nThat they're gonna throw it back to you..." },
            { section: 'Chorus', chords: ['Em', 'G', 'D', 'A'], lyrics: "Because maybe\nYou're gonna be the one that saves me\nAnd after all\nYou're my wonderwall" },
          ],
          lyrics: '',
          isFavorite: true,
          createdAt: Date.now() - 259200000,
          updatedAt: Date.now() - 259200000,
        },
      ];
      setSongs(demoSongs);
      localStorage.setItem('chord-app-songs', JSON.stringify(demoSongs));
    }
  }, []);

  // Save songs to localStorage
  useEffect(() => {
    if (songs.length > 0) {
      localStorage.setItem('chord-app-songs', JSON.stringify(songs));
    }
  }, [songs]);

  const handleSongClick = (song: Song) => {
    setSelectedSong(song);
  };

  const handleSongUpdate = (updatedSong: Song) => {
    setSongs(prev => prev.map(s => s.id === updatedSong.id ? updatedSong : s));
    setSelectedSong(updatedSong);
  };

  const handleSongDelete = () => {
    if (selectedSong) {
      setSongs(prev => prev.filter(s => s.id !== selectedSong.id));
      setSelectedSong(null);
    }
  };

  const handleAddSong = () => {
    setEditingSong(undefined);
    setIsEditing(true);
  };

  const handleSaveSong = (song: Song) => {
    setSongs(prev => {
      const exists = prev.find(s => s.id === song.id);
      if (exists) {
        return prev.map(s => s.id === song.id ? song : s);
      }
      return [song, ...prev];
    });
    setIsEditing(false);
    setEditingSong(undefined);
  };

  const handleClearData = () => {
    setSongs([]);
    localStorage.removeItem('chord-app-songs');
  };

  return (
    <div className="min-h-screen bg-ios-bg max-w-lg mx-auto relative overflow-hidden">
      {/* Status bar spacer */}
      <div className="h-12 safe-area-top" />

      {/* Main content */}
      <AnimatePresence mode="wait">
        {activeTab === 'songs' && (
          <motion.div
            key="songs"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <SongsTab songs={songs} onSongClick={handleSongClick} onAddSong={handleAddSong} />
          </motion.div>
        )}
        {activeTab === 'chords' && (
          <motion.div
            key="chords"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <ChordsTab />
          </motion.div>
        )}
        {activeTab === 'favorites' && (
          <motion.div
            key="favorites"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <FavoritesTab songs={songs} onSongClick={handleSongClick} />
          </motion.div>
        )}
        {activeTab === 'settings' && (
          <motion.div
            key="settings"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <SettingsTab songs={songs} onClearData={handleClearData} />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Tab bar */}
      <TabBar activeTab={activeTab} onTabChange={setActiveTab} />

      {/* Song detail overlay */}
      <AnimatePresence>
        {selectedSong && !isEditing && (
          <SongDetailView
            song={selectedSong}
            onBack={() => setSelectedSong(null)}
            onUpdate={handleSongUpdate}
            onDelete={handleSongDelete}
          />
        )}
      </AnimatePresence>

      {/* Song editor overlay */}
      <AnimatePresence>
        {isEditing && (
          <SongEditor
            song={editingSong}
            onSave={handleSaveSong}
            onBack={() => { setIsEditing(false); setEditingSong(undefined); }}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
