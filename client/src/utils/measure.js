export async function measure(blob) {
  const context = new AudioContext();
  try {
    const audio = await context.decodeAudioData(await blob.arrayBuffer());
    const samples = audio.getChannelData(0);
    const size = Math.round(audio.sampleRate * 0.02);
    const levels = [];
    for (let i = 0; i < samples.length; i += size) {
      let sum = 0;
      for (let j = i; j < Math.min(i + size, samples.length); j++) sum += samples[j] ** 2;
      levels.push(Math.sqrt(sum / size));
    }
    const peak = levels.reduce((a, b) => Math.max(a, b), 0);
    let pauses = 0,
      last = -1;
    levels.forEach((n, i) => {
      if (n < Math.max(0.008, peak * 0.08)) return;
      if (last >= 0 && i - last > 15) pauses++;
      last = i;
    });
    const bars = Array.from({ length: 72 }, (_, i) => {
      const start = Math.floor((i * levels.length) / 72);
      return Math.max(0, ...levels.slice(start, Math.ceil(((i + 1) * levels.length) / 72))) / (peak || 1);
    });
    const voiced = levels.filter((n) => n >= Math.max(0.008, peak * 0.08)).length * 0.02;
    return { bars, pauses, duration: audio.duration, voiced: Math.min(audio.duration, voiced) };
  } finally {
    await context.close();
  }
}
