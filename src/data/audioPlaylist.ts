export interface AudioTrack {
  id: string;
  title: string;
  artist: string;
  src?: string;
  durationSec: number;
  bpm?: number;
  chords?: number[][];
}

// Charge automatiquement tous les fichiers audio déposés dans src/audio/
const audioModules = import.meta.glob(
  '../audio/*.{mp3,wav,ogg,m4a,aac,flac,webm,MP3,WAV,OGG,M4A,AAC,FLAC,WEBM}',
  {
    eager: true,
    query: '?url',
    import: 'default',
  }
) as Record<string, string>;

function formatFilenameToTitle(filePath: string): string {
  const base = filePath.split('/').pop() ?? filePath;
  const withoutExt = base.replace(/\.[^.]+$/, '');
  const withoutIndexPrefix = withoutExt.replace(/^\d+[-_\s.]*/, '');
  const cleaned = (withoutIndexPrefix || withoutExt).replace(/[-_]+/g, ' ').trim();
  return cleaned.replace(/\b\w/g, (c) => c.toUpperCase()) || 'Audio Track';
}

export const UPLOADED_AUDIO_TRACKS: AudioTrack[] = Object.entries(audioModules)
  .sort(([a], [b]) => a.localeCompare(b, undefined, { numeric: true, sensitivity: 'base' }))
  .map(([filePath, url], index) => ({
    id: `uploaded-${index}-${filePath}`,
    title: formatFilenameToTitle(filePath),
    artist: 'ABDIAS_X404',
    src: url,
    durationSec: 0,
  }));

// Secours synthétique Web Audio si le dossier src/audio/ est vidé
export const FALLBACK_SYNTH_TRACKS: AudioTrack[] = [
  {
    id: 'midnight-horizon',
    title: 'Zero-Day Horizon · Ambient Mix',
    artist: 'ABDIAS_X404',
    durationSec: 164,
    bpm: 84,
    chords: [
      [220.0, 261.63, 329.63, 392.0],
      [174.61, 220.0, 261.63, 329.63],
      [130.81, 196.0, 246.94, 329.63],
      [196.0, 246.94, 293.66, 392.0],
    ],
  },
  {
    id: 'cipher-wave',
    title: 'Root Shell · Lo-Fi Signal',
    artist: 'ABDIAS_X404',
    durationSec: 142,
    bpm: 76,
    chords: [
      [146.83, 220.0, 261.63, 349.23],
      [196.0, 246.94, 293.66, 349.23],
      [130.81, 196.0, 246.94, 329.63],
      [164.81, 246.94, 293.66, 392.0],
    ],
  },
];

export function getAudioPlaylist(): AudioTrack[] {
  return UPLOADED_AUDIO_TRACKS.length > 0 ? UPLOADED_AUDIO_TRACKS : FALLBACK_SYNTH_TRACKS;
}
