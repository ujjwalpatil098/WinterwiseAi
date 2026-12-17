import { Pause, Play } from 'lucide-react';
import { RADAR_LEGEND_ITEMS } from '../../config/radarConfig';
import {
  formatIstFrameTime,
  formatRelativeMinutesAgo,
} from '../../services/radarApi';
import Button from '../Button';
import Card from '../Card';

export default function RadarControls({
  frames,
  frameIndex,
  onFrameChange,
  playing,
  onTogglePlay,
  opacity,
  onOpacityChange,
}) {
  const activeFrame = frames[frameIndex] ?? null;

  return (
    <Card padding="p-5 sm:p-6">
      <div className="flex flex-col lg:flex-row lg:items-center gap-5">
        <div className="flex items-center gap-3">
          <Button
            type="button"
            variant="primary"
            size="sm"
            onClick={onTogglePlay}
            disabled={frames.length <= 1}
            aria-label={playing ? 'Pause radar playback' : 'Play radar playback'}
          >
            {playing ? (
              <>
                <Pause className="h-4 w-4" aria-hidden="true" />
                Pause
              </>
            ) : (
              <>
                <Play className="h-4 w-4" aria-hidden="true" />
                Play
              </>
            )}
          </Button>

          <div className="min-w-[180px]">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
              Radar Frame (IST)
            </div>
            <div className="text-sm font-bold text-ink">
              {formatIstFrameTime(activeFrame?.time)}
              {activeFrame?.time && (
                <span className="ml-2 text-xs font-medium text-winter-blue">
                  ({formatRelativeMinutesAgo(activeFrame.time)})
                </span>
              )}
            </div>
            <div className="text-[11px] font-medium text-ink-muted">
              Past radar, not a forecast
            </div>
          </div>
        </div>

        <div className="flex-1 flex flex-col gap-1.5">
          <div className="flex items-center justify-between text-xs text-ink-muted">
            <label htmlFor="radar-timeline-slider" className="font-medium">
              Past 2 hours timeline
            </label>
            <span>
              Frame {frames.length > 0 ? frameIndex + 1 : 0} of {frames.length}
            </span>
          </div>
          <input
            id="radar-timeline-slider"
            type="range"
            min={0}
            max={Math.max(0, frames.length - 1)}
            value={frameIndex}
            onChange={(e) => onFrameChange(Number(e.target.value))}
            disabled={frames.length <= 1}
            className="w-full accent-winter-blue cursor-pointer"
          />
        </div>

        <div className="w-full lg:w-44 flex flex-col gap-1.5">
          <div className="flex items-center justify-between text-xs text-ink-muted">
            <label htmlFor="radar-opacity-slider" className="font-medium">
              Radar opacity
            </label>
            <span>{Math.round(opacity * 100)}%</span>
          </div>
          <input
            id="radar-opacity-slider"
            type="range"
            min={0.1}
            max={1}
            step={0.05}
            value={opacity}
            onChange={(e) => onOpacityChange(Number(e.target.value))}
            className="w-full accent-winter-blue cursor-pointer"
          />
        </div>
      </div>

      <div className="mt-4 pt-4 border-t border-frost-gray flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3">
          <span className="text-xs font-semibold text-ink-muted">Legend:</span>
          {RADAR_LEGEND_ITEMS.map((item) => (
            <span
              key={item.label}
              className="inline-flex items-center gap-1.5 text-xs text-ink"
            >
              <span
                className="h-3 w-3 rounded-sm border border-black/10"
                style={{ backgroundColor: item.color }}
                aria-hidden="true"
              />
              {item.label}
            </span>
          ))}
        </div>

        <p className="text-xs text-ink-muted">
          No colour may mean no rain or no radar coverage.
        </p>
      </div>
    </Card>
  );
}
