// Web Speech API utility tailored for Russian pronunciation (ru-RU)
// Strips Unicode combining acute stress marks (\u0301) before speaking while preserving ё/Ё.

export interface SpeechStatus {
  supported: boolean;
  hasRussianVoice: boolean;
  voiceName: string | null;
}

let cachedVoice: SpeechSynthesisVoice | null = null;

export function stripStressMarks(text: string): string {
  // Replace combining acute accent (U+0301) without decomposing ё (U+0451) or й (U+0439)
  return text.replace(/\u0301/g, '');
}

export function findRussianVoice(): SpeechSynthesisVoice | null {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return null;
  const voices = window.speechSynthesis.getVoices();
  if (!voices.length) return cachedVoice;

  const ruVoices = voices.filter((v) => v.lang.toLowerCase().startsWith('ru'));
  if (!ruVoices.length) return null;

  // Prefer natural/enhanced Russian voices (Milena, Katya, Google русский, etc.)
  const preferred =
    ruVoices.find((v) => /milena|katya|google|yuri|enhanced|premium/i.test(v.name)) || ruVoices[0];
  cachedVoice = preferred;
  return preferred;
}

export function getSpeechStatus(): SpeechStatus {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    return { supported: false, hasRussianVoice: false, voiceName: null };
  }
  const voice = findRussianVoice();
  return {
    supported: true,
    hasRussianVoice: Boolean(voice),
    voiceName: voice?.name ?? null,
  };
}

export function speakRussian(
  text: string,
  rate: 1.0 | 0.7 = 1.0,
  callbacks?: {
    onStart?: () => void;
    onEnd?: () => void;
    onFallback?: (messageFi: string) => void;
  }
): void {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    callbacks?.onFallback?.(
      'Selaimesi ei tue puhesynteesiä. Voit silti lukea venäjän ääntämisen suomalaisen ääntämisohjeen avulla!'
    );
    callbacks?.onEnd?.();
    return;
  }

  try {
    window.speechSynthesis.cancel();
    const cleaned = stripStressMarks(text);
    const utterance = new SpeechSynthesisUtterance(cleaned);
    utterance.lang = 'ru-RU';
    utterance.rate = rate;
    utterance.pitch = 1.0;

    const voice = findRussianVoice();
    if (voice) {
      utterance.voice = voice;
    } else if (window.speechSynthesis.getVoices().length > 0) {
      // Voices are loaded, but no ru-RU voice installed — still try ru-RU lang AND show gentle tip
      callbacks?.onFallback?.(
        'Laitteellasi ei löytynyt erillistä venäjän ääntä (ru-RU). Jos ääni ei kuulu oikein, voit lisätä venäjän äänen puhelimen kieliasetuksista — ääntämisohjeet ovat aina apunasi!'
      );
    }

    utterance.onstart = () => callbacks?.onStart?.();
    utterance.onend = () => callbacks?.onEnd?.();
    utterance.onerror = () => callbacks?.onEnd?.();

    window.speechSynthesis.speak(utterance);
  } catch {
    callbacks?.onFallback?.('Äänen toisto ei onnistunut tässä selaimessa. Kokeile uudelleen tai käytä ääntämisohjetta.');
    callbacks?.onEnd?.();
  }
}
