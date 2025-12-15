import { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { usePomodoroContext } from '@/contexts/PomodoroContext';

export function PomodoroCompletionModal() {
  const { showCompletionModal, setShowCompletionModal, saveSession, subjects, currentSession } = usePomodoroContext();
  const [notes, setNotes] = useState('');
  const [selectedSubject, setSelectedSubject] = useState<string>('');

  const handleSave = async () => {
    await saveSession(notes, selectedSubject || undefined);
    setNotes('');
    setSelectedSubject('');
  };

  const handleSkip = () => {
    setShowCompletionModal(false);
    setNotes('');
    setSelectedSubject('');
  };

  return (
    <Dialog open={showCompletionModal} onOpenChange={setShowCompletionModal}>
      <DialogContent className="border-2 border-border">
        <DialogHeader>
          <DialogTitle className="text-xl font-bold">🎉 ¡Pomodoro Completado!</DialogTitle>
        </DialogHeader>
        
        <div className="space-y-4 py-4">
          <p className="text-muted-foreground">¡Buen trabajo! ¿Qué estudiaste durante esta sesión?</p>
          
          {!currentSession?.subjectId && (
            <div>
              <label className="text-sm font-medium mb-2 block">Materia (opcional)</label>
              <Select value={selectedSubject} onValueChange={setSelectedSubject}>
                <SelectTrigger className="border-2 border-border">
                  <SelectValue placeholder="Selecciona una materia" />
                </SelectTrigger>
                <SelectContent>
                  {subjects.map((subject) => (
                    <SelectItem key={subject.id} value={subject.id}>
                      {subject.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}

          <div>
            <label className="text-sm font-medium mb-2 block">Notas (opcional)</label>
            <Textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="¿Qué lograste?"
              className="border-2 border-border resize-none"
              rows={3}
            />
          </div>
        </div>

        <DialogFooter className="gap-2">
          <Button variant="outline" onClick={handleSkip} className="border-2 border-border">
            Omitir
          </Button>
          <Button onClick={handleSave} className="border-2 border-border">
            Guardar Sesión
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}