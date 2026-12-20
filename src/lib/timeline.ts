export type Beat = {
  title: string;
  hint: string;
  place: string;
  action: string;
  output: string;
  text: string;
  time: number;
  stops?: number;
  reveal?: number;
  live?: (frame: Frame) => string;
};

export type Story = {
  lead: string;
  intro: string;
  example: string;
  steps: Beat[];
  next?: string;
  redraw?: number;
};

export type StoryLesson = {
  id: string;
  path: string;
  group: string;
  name: string;
  english: string;
  description: string;
  experiment: string;
  options: readonly string[];
  controlsInScene?: boolean;
  note: string;
  sources?: { checked: string; links: { label: string; url: string }[] };
  build: (option: number, draw: number) => Story;
};

export function timeline(steps: Beat[]) {
  let duration = 0;
  const stops: number[] = [];
  const ends = steps.map(({ time, stops: count = 1 }) => {
    for (let position = 1; position <= count; position++) {
      stops.push(duration + Math.round(time * position / count));
    }
    return duration += time;
  });
  return { steps, duration, ends, stops };
}

export const clamp = (value: number) => Math.max(0, Math.min(1, value));
export const ease = (value: number) => {
  const unit = clamp(value);
  return unit * unit * (3 - 2 * unit);
};

export function frameAt(track: ReturnType<typeof timeline>, elapsed: number, reduced: boolean) {
  const step = elapsed <= 0 ? -1 : track.ends.findIndex((end) => Math.min(elapsed, track.duration) <= end);
  const progress = step < 0 ? 0 : clamp(1 - (track.ends[step] - elapsed) / track.steps[step].time);
  const fraction = reduced && step >= 0 ? 1 : progress;
  const at = (index: number, start = 0, end = 1) => ease((step + fraction - index - start) / (end - start));
  return { step, progress, fraction, reduced, at };
}

export type Frame = ReturnType<typeof frameAt>;
export type SceneProps = { frame: Frame; option: number; draw: number; choose: (index: number, start?: number) => void };
