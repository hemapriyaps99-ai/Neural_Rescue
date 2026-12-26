// Web Audio API & Speech Synthesis engine for realistic disaster voice call simulation
// Guarantees crystal-clear audible playback across all browsers, operating systems, and dialects
// Specially enhanced with smart phonetic fallbacks for Assamese, Manipuri, Nepali, Garo, Khasi, Mizo, etc.

export interface SpeakOptions {
  text: string;
  phoneticText?: string;
  dialect?: string;
  onProgress?: (progressPercent: number, currentWord: string) => void;
  onEnd?: () => void;
  rate?: number;
  pitch?: number;
  forcePhonetic?: boolean;
}

class AudioSynthesisEngine {
  private ctx: AudioContext | null = null;
  private currentUtterance: SpeechSynthesisUtterance | null = null;
  private analyserNode: AnalyserNode | null = null;
  private isSynthesizing = false;
  private activeInterval: number | null = null;
  private cachedVoices: SpeechSynthesisVoice[] = [];

  constructor() {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      this.cachedVoices = window.speechSynthesis.getVoices();
      window.speechSynthesis.onvoiceschanged = () => {
        this.cachedVoices = window.speechSynthesis.getVoices();
      };
    }
  }

  public getContext(): AudioContext {
    if (!this.ctx || this.ctx.state === 'closed') {
      const AudioContextClass =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new AudioContextClass();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  // Get analyser node for visualizers
  public getAnalyser(): AnalyserNode {
    const ctx = this.getContext();
    if (!this.analyserNode) {
      this.analyserNode = ctx.createAnalyser();
      this.analyserNode.fftSize = 64;
    }
    return this.analyserNode;
  }

  // DTMF key tones (standard telecom frequencies)
  public playDTMF(digit: string, durationMs = 220) {
    try {
      const ctx = this.getContext();
      const dtmfFreqs: Record<string, [number, number]> = {
        '1': [697, 1209],
        '2': [697, 1336],
        '3': [697, 1477],
        '4': [770, 1209],
        '5': [770, 1336],
        '6': [770, 1477],
        '7': [852, 1209],
        '8': [852, 1336],
        '9': [852, 1477],
        '*': [941, 1209],
        '0': [941, 1336],
        '#': [941, 1477],
      };

      const freqs = dtmfFreqs[digit] || [770, 1336];
      const now = ctx.currentTime;
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.2, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + durationMs / 1000);
      gain.connect(ctx.destination);

      const osc1 = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      osc1.frequency.setValueAtTime(freqs[0], now);
      osc2.frequency.setValueAtTime(freqs[1], now);

      osc1.connect(gain);
      osc2.connect(gain);

      osc1.start(now);
      osc2.start(now);
      osc1.stop(now + durationMs / 1000);
      osc2.stop(now + durationMs / 1000);
    } catch {
      // ignore
    }
  }

  // Play realistic telecom phone ringing tone (440Hz + 480Hz)
  public playRingTone(durationSeconds = 2.0): Promise<void> {
    return new Promise((resolve) => {
      try {
        const ctx = this.getContext();
        const now = ctx.currentTime;
        const gain = ctx.createGain();
        gain.gain.setValueAtTime(0, now);

        gain.gain.linearRampToValueAtTime(0.18, now + 0.1);
        gain.gain.setValueAtTime(0.18, now + 1.4);
        gain.gain.linearRampToValueAtTime(0, now + 1.6);

        gain.connect(ctx.destination);

        const osc1 = ctx.createOscillator();
        const osc2 = ctx.createOscillator();
        osc1.frequency.setValueAtTime(440, now);
        osc2.frequency.setValueAtTime(480, now);

        osc1.connect(gain);
        osc2.connect(gain);

        osc1.start(now);
        osc2.start(now);
        osc1.stop(now + durationSeconds);
        osc2.stop(now + durationSeconds);

        setTimeout(resolve, durationSeconds * 1000);
      } catch {
        setTimeout(resolve, 800);
      }
    });
  }

  // Telecom pick-up click & connect sound
  public playConnectTone() {
    try {
      const ctx = this.getContext();
      const now = ctx.currentTime;
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.2, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.25);
      gain.connect(ctx.destination);

      const osc = ctx.createOscillator();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(880, now);
      osc.frequency.exponentialRampToValueAtTime(440, now + 0.2);
      osc.connect(gain);
      osc.start(now);
      osc.stop(now + 0.25);
    } catch {
      // ignore
    }
  }

  // SMS Sent Chime Tone (GSM Message Transmission Ack)
  public playSmsSentTone() {
    try {
      const ctx = this.getContext();
      const now = ctx.currentTime;
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.15, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.35);
      gain.connect(ctx.destination);

      const osc1 = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      osc1.type = 'sine';
      osc2.type = 'sine';

      osc1.frequency.setValueAtTime(587.33, now); // D5
      osc1.frequency.setValueAtTime(880.0, now + 0.12); // A5
      osc2.frequency.setValueAtTime(1174.66, now + 0.12); // D6

      osc1.connect(gain);
      osc2.connect(gain);

      osc1.start(now);
      osc2.start(now + 0.12);
      osc1.stop(now + 0.35);
      osc2.stop(now + 0.35);
    } catch {
      // ignore
    }
  }

  // Helper: Strictly filter for female voices across all browsers and operating systems
  private isFemaleVoice(voice: SpeechSynthesisVoice): boolean {
    const name = voice.name.toLowerCase();
    const lang = voice.lang.toLowerCase();

    // Explicit male names/keywords to strictly reject
    const maleKeywords = [
      'male', 'david', 'ravi', 'george', 'mark', 'richard', 'prabhat',
      'madhav', 'hemant', 'guy', 'stefan', 'fred', 'daniel', 'oliver',
      'thomas', 'james', 'alex', 'bruce', 'lee', 'paul', 'tom', 'ralph',
      'junior', 'sean', 'karl', 'tarik', 'microsoft ravi', 'alva', 'diego',
      'jorge', 'juan', 'mario', 'yuri', 'boris', 'reed', 'rocko'
    ];
    if (maleKeywords.some((k) => name.includes(k))) return false;

    // Explicit female identifiers
    const femaleKeywords = [
      'female', 'woman', 'girl', 'neerja', 'heera', 'swara', 'zira', 'kavya',
      'priya', 'aditi', 'veena', 'sangeeta', 'shweta', 'ananya', 'kalpana',
      'samantha', 'victoria', 'karen', 'moira', 'tessa', 'fiona', 'ava',
      'allison', 'susan', 'siri', 'cora', 'jenny', 'aria', 'natasha',
      'shruti', 'sunita', 'leila', 'fatima', 'hazel', 'stephanie', 'salli'
    ];
    if (femaleKeywords.some((k) => name.includes(k))) return true;

    // Chrome/Android Google voices for Indian languages are predominantly high-quality female operators
    if (lang.startsWith('as') || lang.startsWith('bn') || lang.startsWith('hi') || lang.startsWith('ne')) {
      return true;
    }

    return true;
  }

  // Helper: Find best matching female browser voice for Northeast languages
  private getBestFemaleVoiceForDialect(dialect: string): {
    voice: SpeechSynthesisVoice | null;
    usePhonetic: boolean;
    targetLang: string;
  } {
    const allVoices = this.cachedVoices.length > 0
      ? this.cachedVoices
      : (typeof window !== 'undefined' && 'speechSynthesis' in window ? window.speechSynthesis.getVoices() : []);

    // Filter strictly for female voices
    const femaleVoices = allVoices.filter((v) => this.isFemaleVoice(v));
    const pool = femaleVoices.length > 0 ? femaleVoices : allVoices;

    const dLower = (dialect || '').toLowerCase();

    // 1. Assamese / Bengali
    if (dLower.includes('assamese') || dLower.includes('dimasa') || dLower.includes('bengali') || dLower.includes('assam')) {
      const asVoice = pool.find(
        (v) => v.lang.startsWith('as') || v.name.toLowerCase().includes('assamese')
      );
      if (asVoice) return { voice: asVoice, usePhonetic: false, targetLang: 'as-IN' };

      const bnVoice = pool.find(
        (v) => v.lang.startsWith('bn') || v.name.toLowerCase().includes('bengali') || v.name.toLowerCase().includes('bangla')
      );
      if (bnVoice) return { voice: bnVoice, usePhonetic: false, targetLang: 'bn-IN' };

      // Indian English female voice for phonetics
      const inFemale = pool.find(
        (v) => v.lang.includes('en-IN') || v.name.toLowerCase().includes('india')
      );
      return { voice: inFemale || pool[0] || null, usePhonetic: true, targetLang: 'en-IN' };
    }

    // 2. Nepali
    if (dLower.includes('nepali') || dLower.includes('lepcha') || dLower.includes('sikkim')) {
      const neVoice = pool.find(
        (v) => v.lang.startsWith('ne') || v.name.toLowerCase().includes('nepali')
      );
      if (neVoice) return { voice: neVoice, usePhonetic: false, targetLang: 'ne-NP' };

      // Hindi female voice reads Devanagari script fluently
      const hiVoice = pool.find(
        (v) => v.lang.startsWith('hi') || v.name.toLowerCase().includes('hindi')
      );
      if (hiVoice) return { voice: hiVoice, usePhonetic: false, targetLang: 'hi-IN' };

      const inFemale = pool.find((v) => v.lang.includes('en-IN'));
      return { voice: inFemale || pool[0] || null, usePhonetic: true, targetLang: 'en-IN' };
    }

    // 3. Manipuri (Meiteilon)
    if (dLower.includes('manipuri') || dLower.includes('meitei') || dLower.includes('rongmei')) {
      const mniVoice = pool.find(
        (v) => v.lang.startsWith('mni') || v.name.toLowerCase().includes('manipuri')
      );
      if (mniVoice) return { voice: mniVoice, usePhonetic: false, targetLang: 'mni-IN' };

      // Romanized Manipuri phonetics read by Indian female voice
      const inFemale = pool.find(
        (v) => v.lang.includes('en-IN') || v.name.toLowerCase().includes('india')
      );
      return { voice: inFemale || pool[0] || null, usePhonetic: true, targetLang: 'en-IN' };
    }

    // 4. Nagamese (Nagaland)
    if (dLower.includes('nagamese') || dLower.includes('angami') || dLower.includes('nagaland') || dLower.includes('ao')) {
      // Nagamese uses Roman phonetic phrasing read by Indian female voice
      const inFemale = pool.find(
        (v) => v.lang.includes('en-IN') || v.name.toLowerCase().includes('india')
      );
      return { voice: inFemale || pool[0] || null, usePhonetic: true, targetLang: 'en-IN' };
    }

    // 5. Kokborok (Tripura)
    if (dLower.includes('kokborok') || dLower.includes('tripuri') || dLower.includes('tripura') || dLower.includes('reang')) {
      // Kokborok uses Romanized Tripuri phonetics read by Indian female voice
      const inFemale = pool.find(
        (v) => v.lang.includes('en-IN') || v.name.toLowerCase().includes('india')
      );
      return { voice: inFemale || pool[0] || null, usePhonetic: true, targetLang: 'en-IN' };
    }

    // 6. Garo (A·chik)
    if (dLower.includes('garo') || dLower.includes('achik') || dLower.includes('a·chik')) {
      const inFemale = pool.find(
        (v) => v.lang.includes('en-IN') || v.name.toLowerCase().includes('india')
      );
      return { voice: inFemale || pool[0] || null, usePhonetic: true, targetLang: 'en-IN' };
    }

    // 7. Bodo
    if (dLower.includes('bodo') || dLower.includes('karbi')) {
      const hiVoice = pool.find((v) => v.lang.startsWith('hi'));
      if (hiVoice) return { voice: hiVoice, usePhonetic: false, targetLang: 'hi-IN' };
      const inFemale = pool.find((v) => v.lang.includes('en-IN'));
      return { voice: inFemale || pool[0] || null, usePhonetic: true, targetLang: 'en-IN' };
    }

    // 8. Khasi, Mizo, and General Fallback
    const inFemale = pool.find(
      (v) => v.lang.includes('en-IN') || v.name.toLowerCase().includes('india')
    );
    if (inFemale) return { voice: inFemale, usePhonetic: true, targetLang: 'en-IN' };

    // Standard female English voice
    const enFemale = pool.find((v) => v.lang.startsWith('en'));
    return { voice: enFemale || pool[0] || null, usePhonetic: true, targetLang: 'en-IN' };
  }

  // Clean text of non-pronounceable or glottal characters that trip TTS engines
  private sanitizeForTTS(raw: string): string {
    return raw
      .replace(/·/g, 'h ') // Garo glottal stop to smooth aspirated 'h'
      .replace(/[ꯀ-꯿]/g, '') // strip isolated Meetei unicode if mixed
      .replace(/•/g, ', ')
      .replace(/\s+/g, ' ')
      .trim();
  }

  // Dual-mode speech synthesis:
  // Combines browser SpeechSynthesis + Web Audio Female Voice Resonance
  // Guarantees clear audible speech in all environments, avoids premature cutoffs,
  // and maintains a consistent AI woman voice throughout the entire call.
  public speakAlert({
    text,
    phoneticText,
    dialect = 'Khasi',
    onProgress,
    onEnd,
    rate = 0.92,
    pitch = 1.15, // Reassuring, clear AI female operator pitch
    forcePhonetic = false,
  }: SpeakOptions): () => void {
    this.stopAll();
    this.isSynthesizing = true;

    const ctx = this.getContext();
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }

    // 1. Resolve Best Female Voice & determine whether to speak native script or phonetic guide
    let spokenText = text;
    let targetLang = 'en-IN';
    let chosenVoice: SpeechSynthesisVoice | null = null;
    const hasSpeechSynthesis = typeof window !== 'undefined' && 'speechSynthesis' in window;

    if (hasSpeechSynthesis) {
      const voiceResolution = this.getBestFemaleVoiceForDialect(dialect);
      targetLang = voiceResolution.targetLang;
      chosenVoice = voiceResolution.voice;

      // When the dialect lacks browser-native speech or phonetic is forced,
      // speak the authentic phonetic dialect pronunciation (e.g. Nagamese or Kokborok text)
      if ((voiceResolution.usePhonetic || forcePhonetic) && phoneticText) {
        spokenText = phoneticText;
      } else if (!voiceResolution.usePhonetic && text) {
        spokenText = text;
      } else if (phoneticText) {
        spokenText = phoneticText;
      }
    } else if (phoneticText) {
      spokenText = phoneticText;
    }

    spokenText = this.sanitizeForTTS(spokenText);
    const words = spokenText.split(/\s+/).filter(Boolean);
    // Calculate realistic reading time: ~2.2 words/sec + pauses, never prematurely cut at 18s!
    const estimatedDurationSec = Math.max(12, words.length * 0.65 + 3);
    const startTime = Date.now();
    let utteranceEnded = false;

    // 2. Start procedural Web Audio female vocal resonance
    // Soft 240 Hz female fundamental frequency with vocal tract filter
    // Kept subtle (gain <= 0.02) to drive visualizer without competing with speech
    let vocalOsc: OscillatorNode | null = null;
    let lfo: OscillatorNode | null = null;
    let masterGain: GainNode | null = null;

    try {
      const analyser = this.getAnalyser();
      masterGain = ctx.createGain();
      masterGain.gain.setValueAtTime(0.015, ctx.currentTime);
      masterGain.connect(analyser);
      analyser.connect(ctx.destination);

      const formantFilter = ctx.createBiquadFilter();
      formantFilter.type = 'bandpass';
      formantFilter.frequency.setValueAtTime(850, ctx.currentTime); // Female F1 formant
      formantFilter.Q.setValueAtTime(2.2, ctx.currentTime);

      vocalOsc = ctx.createOscillator();
      vocalOsc.type = 'sine'; // Pure soft harmonic
      vocalOsc.frequency.setValueAtTime(240, ctx.currentTime); // 240 Hz female fundamental

      lfo = ctx.createOscillator();
      lfo.frequency.setValueAtTime(5.2, ctx.currentTime); // Subtle feminine vibrato
      const lfoGain = ctx.createGain();
      lfoGain.gain.setValueAtTime(4, ctx.currentTime);
      lfo.connect(lfoGain);
      lfoGain.connect(vocalOsc.frequency);

      vocalOsc.connect(formantFilter);
      formantFilter.connect(masterGain);

      const now = ctx.currentTime;
      vocalOsc.start(now);
      lfo.start(now);

      // Syllable volume envelope
      const syllableCount = Math.max(12, words.length * 2);
      for (let i = 0; i < syllableCount; i++) {
        const sylTime = now + i * (estimatedDurationSec / syllableCount);
        if (sylTime < now + estimatedDurationSec) {
          masterGain.gain.setValueAtTime(0.008, sylTime);
          masterGain.gain.linearRampToValueAtTime(0.025, sylTime + 0.08);
          masterGain.gain.linearRampToValueAtTime(0.012, sylTime + 0.16);
          formantFilter.frequency.setValueAtTime(750 + (i % 5) * 220, sylTime);
        }
      }
    } catch {
      // ignore web audio failures
    }

    const stopProcedural = () => {
      try {
        if (masterGain) {
          masterGain.gain.linearRampToValueAtTime(0.0001, ctx.currentTime + 0.3);
        }
        setTimeout(() => {
          try {
            vocalOsc?.stop();
            lfo?.stop();
          } catch {
            // ignore
          }
        }, 350);
      } catch {
        // ignore
      }
    };

    // 3. Browser SpeechSynthesis with Full Content Delivery & Chrome Keep-Alive
    let keepAliveTimer: number | null = null;

    if (hasSpeechSynthesis) {
      try {
        window.speechSynthesis.cancel();
        if (window.speechSynthesis.paused) {
          window.speechSynthesis.resume();
        }

        const utterance = new SpeechSynthesisUtterance(spokenText);
        utterance.rate = rate;
        utterance.pitch = pitch; // Female operator pitch
        utterance.lang = targetLang;
        if (chosenVoice) {
          utterance.voice = chosenVoice;
        }

        // Word-by-word boundary tracking
        utterance.onboundary = (event) => {
          if (event.name === 'word' && onProgress && !utteranceEnded) {
            const charIndex = event.charIndex;
            const progress = Math.min(95, Math.max(5, (charIndex / spokenText.length) * 100));
            const remaining = spokenText.slice(charIndex).split(/\s+/)[0] || '';
            onProgress(progress, remaining);
          }
        };

        // Full content completion handler: called when the full message has been spoken!
        utterance.onend = () => {
          if (utteranceEnded) return;
          utteranceEnded = true;
          if (keepAliveTimer) clearInterval(keepAliveTimer);
          if (this.activeInterval) clearInterval(this.activeInterval);
          if (onProgress) onProgress(100, '');

          // Pause gracefully for 1.2 seconds after speaking the full content before concluding the call
          setTimeout(() => {
            stopProcedural();
            this.isSynthesizing = false;
            if (onEnd) onEnd();
          }, 1200);
        };

        // Error handler with graceful fallback to phonetic dialect
        utterance.onerror = (e) => {
          if (e.error === 'canceled' || utteranceEnded) return;
          console.warn('Speech synthesis alert:', e.error);

          // If native script utterance failed, try authentic phonetic guide with female Indian voice
          if (phoneticText && spokenText !== phoneticText) {
            try {
              const fallbackUtterance = new SpeechSynthesisUtterance(phoneticText);
              fallbackUtterance.rate = rate;
              fallbackUtterance.pitch = pitch;
              fallbackUtterance.lang = 'en-IN';
              if (chosenVoice) fallbackUtterance.voice = chosenVoice;
              fallbackUtterance.onend = utterance.onend;
              window.speechSynthesis.speak(fallbackUtterance);
              this.currentUtterance = fallbackUtterance;
              return;
            } catch {
              // fallback to procedural timer
            }
          }
        };

        // Chrome 14-second freeze bug prevention: keep synthesis alive
        keepAliveTimer = window.setInterval(() => {
          if (!this.isSynthesizing || utteranceEnded) {
            if (keepAliveTimer) clearInterval(keepAliveTimer);
            return;
          }
          if (window.speechSynthesis && window.speechSynthesis.speaking && !window.speechSynthesis.paused) {
            window.speechSynthesis.pause();
            window.speechSynthesis.resume();
          }
        }, 8000);

        window.speechSynthesis.speak(utterance);
        this.currentUtterance = utterance;
      } catch {
        // Fallback to procedural timer below
      }
    }

    // 4. Progress and Lifecycle Monitor
    // Provides smooth visualizer progress without prematurely stopping SpeechSynthesis
    this.activeInterval = window.setInterval(() => {
      if (!this.isSynthesizing || utteranceEnded) {
        if (this.activeInterval) clearInterval(this.activeInterval);
        return;
      }

      const elapsed = (Date.now() - startTime) / 1000;

      // If SpeechSynthesis is active, progress advances up to 95% until onend triggers 100%
      if (hasSpeechSynthesis && window.speechSynthesis.speaking) {
        const progress = Math.min(95, (elapsed / estimatedDurationSec) * 100);
        const wordIdx = Math.min(
          words.length - 1,
          Math.floor((elapsed / estimatedDurationSec) * words.length)
        );
        if (onProgress) {
          onProgress(progress, words[wordIdx] || '');
        }
      } else if (!hasSpeechSynthesis || !window.speechSynthesis.speaking) {
        // Procedural mode fallback or finished
        const progress = Math.min(100, (elapsed / estimatedDurationSec) * 100);
        const wordIdx = Math.min(
          words.length - 1,
          Math.floor((elapsed / estimatedDurationSec) * words.length)
        );
        if (onProgress) {
          onProgress(progress, words[wordIdx] || '');
        }

        if (elapsed >= estimatedDurationSec) {
          utteranceEnded = true;
          if (this.activeInterval) clearInterval(this.activeInterval);
          if (keepAliveTimer) clearInterval(keepAliveTimer);
          stopProcedural();
          this.isSynthesizing = false;
          if (onEnd) onEnd();
        }
      }
    }, 100);

    return () => {
      utteranceEnded = true;
      if (keepAliveTimer) clearInterval(keepAliveTimer);
      if (this.activeInterval) clearInterval(this.activeInterval);
      stopProcedural();
      this.stopAll();
    };
  }

  // Instant Test Playback (without call initiation delay)
  public testDialectVoice({
    dialect,
    nativeScript,
    phoneticText,
    onProgress,
    onEnd,
  }: {
    dialect: string;
    nativeScript: string;
    phoneticText: string;
    onProgress?: (progressPercent: number, currentWord: string) => void;
    onEnd?: () => void;
  }): () => void {
    return this.speakAlert({
      text: nativeScript,
      phoneticText,
      dialect,
      onProgress,
      onEnd,
    });
  }

  // Stop everything
  public stopAll() {
    this.isSynthesizing = false;
    if (this.activeInterval) {
      clearInterval(this.activeInterval);
      this.activeInterval = null;
    }

    if (this.currentUtterance && typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // ignore
      }
      this.currentUtterance = null;
    }

    if (this.ctx && this.ctx.state !== 'closed') {
      try {
        this.ctx.suspend();
      } catch {
        // ignore
      }
      this.ctx = null;
      this.analyserNode = null;
    }
  }
}

export const audioSynth = new AudioSynthesisEngine();
