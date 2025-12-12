import { Play, Pause, RotateCcw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { usePomodoroContext } from '@/contexts/PomodoroContext';

export function GlobalPomodoroWidget() {
  const { isRunning, timeLeft, startTimer, pauseTimer, resetTimer } = usePomodoroContext();

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="border-2 border-border p-4 bg-secondary">
      <div className="text-center mb-3">
        <span className="font-mono text-3xl font-bold">{formatTime(timeLeft)}</span>
      </div>
      <div className="flex gap-2 justify-center">
        {isRunning ? (
          <Button 
            size="sm" 
            variant="outline"
            onClick={pauseTimer}
            className="border-2 border-border"
          >
            <Pause className="w-4 h-4" />
          </Button>
        ) : (
          <Button 
            size="sm" 
            onClick={() => startTimer()}
            className="border-2 border-border"
          >
            <Play className="w-4 h-4" />
          </Button>
        )}
        <Button 
          size="sm" 
          variant="outline"
          onClick={resetTimer}
          className="border-2 border-border"
        >
          <RotateCcw className="w-4 h-4" />
        </Button>
      </div>
    </div>
  );
}
