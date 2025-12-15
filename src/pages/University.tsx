import { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Subject } from '@/types/database';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Progress } from '@/components/ui/progress';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Plus, GraduationCap, Play, X, Edit2 } from 'lucide-react';
import { toast } from 'sonner';
import { usePomodoroContext } from '@/contexts/PomodoroContext';

export default function University() {
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [editingSubject, setEditingSubject] = useState<Subject | null>(null);
  const [newSubject, setNewSubject] = useState({ name: '', total_readings: 0, color: '#3B82F6' });
  const { startTimer } = usePomodoroContext();

  useEffect(() => {
    fetchSubjects();
  }, []);

  const fetchSubjects = async () => {
    const { data } = await supabase
      .from('subjects')
      .select('*')
      .order('name', { ascending: true });
    if (data) setSubjects(data as Subject[]);
  };

  const addSubject = async () => {
    if (!newSubject.name.trim()) return;
    
    const { error } = await supabase.from('subjects').insert({
      name: newSubject.name,
      total_readings: newSubject.total_readings || 0,
      color: newSubject.color,
    });

    if (!error) {
      toast.success('¡Materia agregada!');
      setNewSubject({ name: '', total_readings: 0, color: '#3B82F6' });
      setIsAddOpen(false);
      fetchSubjects();
    }
  };

  const updateSubject = async (id: string, updates: Partial<Subject>) => {
    const { error } = await supabase.from('subjects').update(updates).eq('id', id);
    if (!error) {
      toast.success('¡Materia actualizada!');
      setEditingSubject(null);
      fetchSubjects();
    }
  };

  const deleteSubject = async (id: string) => {
    const { error } = await supabase.from('subjects').delete().eq('id', id);
    if (!error) {
      toast.success('¡Materia eliminada!');
      fetchSubjects();
    }
  };

  const startPomodoroForSubject = (subject: Subject) => {
    startTimer({ subjectId: subject.id, type: 'study' });
    toast.success(`Pomodoro iniciado para ${subject.name}`);
  };

  const colorOptions = [
    '#3B82F6', '#EF4444', '#10B981', '#F59E0B', '#8B5CF6', '#EC4899', '#06B6D4', '#84CC16'
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Universidad</h1>
          <p className="text-muted-foreground mt-1">Rastrea tus materias y lecturas</p>
        </div>
        <Dialog open={isAddOpen} onOpenChange={setIsAddOpen}>
          <DialogTrigger asChild>
            <Button className="border-2 border-border">
              <Plus className="w-4 h-4 mr-2" />
              Agregar Materia
            </Button>
          </DialogTrigger>
          <DialogContent className="border-2 border-border">
            <DialogHeader>
              <DialogTitle>Agregar Nueva Materia</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <Input
                placeholder="Nombre de la materia"
                value={newSubject.name}
                onChange={(e) => setNewSubject({ ...newSubject, name: e.target.value })}
                className="border-2 border-border"
              />
              <Input
                type="number"
                placeholder="Total de lecturas/materiales"
                value={newSubject.total_readings || ''}
                onChange={(e) => setNewSubject({ ...newSubject, total_readings: parseInt(e.target.value) || 0 })}
                className="border-2 border-border"
              />
              <div>
                <label className="text-sm font-medium mb-2 block">Color</label>
                <div className="flex gap-2 flex-wrap">
                  {colorOptions.map((color) => (
                    <button
                      key={color}
                      className={`w-8 h-8 border-2 ${newSubject.color === color ? 'border-primary' : 'border-border'}`}
                      style={{ backgroundColor: color }}
                      onClick={() => setNewSubject({ ...newSubject, color })}
                    />
                  ))}
                </div>
              </div>
              <Button onClick={addSubject} className="w-full border-2 border-border">
                Agregar Materia
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Edit Dialog */}
      <Dialog open={!!editingSubject} onOpenChange={(open) => !open && setEditingSubject(null)}>
        <DialogContent className="border-2 border-border">
          <DialogHeader>
            <DialogTitle>Editar Materia</DialogTitle>
          </DialogHeader>
          {editingSubject && (
            <div className="space-y-4 py-4">
              <Input
                placeholder="Nombre de la materia"
                value={editingSubject.name}
                onChange={(e) => setEditingSubject({ ...editingSubject, name: e.target.value })}
                className="border-2 border-border"
              />
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium mb-2 block">Completadas</label>
                  <Input
                    type="number"
                    value={editingSubject.completed_readings}
                    onChange={(e) => setEditingSubject({ ...editingSubject, completed_readings: parseInt(e.target.value) || 0 })}
                    className="border-2 border-border"
                  />
                </div>
                <div>
                  <label className="text-sm font-medium mb-2 block">Total</label>
                  <Input
                    type="number"
                    value={editingSubject.total_readings}
                    onChange={(e) => setEditingSubject({ ...editingSubject, total_readings: parseInt(e.target.value) || 0 })}
                    className="border-2 border-border"
                  />
                </div>
              </div>
              <div>
                <label className="text-sm font-medium mb-2 block">Color</label>
                <div className="flex gap-2 flex-wrap">
                  {colorOptions.map((color) => (
                    <button
                      key={color}
                      className={`w-8 h-8 border-2 ${editingSubject.color === color ? 'border-primary' : 'border-border'}`}
                      style={{ backgroundColor: color }}
                      onClick={() => setEditingSubject({ ...editingSubject, color })}
                    />
                  ))}
                </div>
              </div>
              <Button 
                onClick={() => updateSubject(editingSubject.id, editingSubject)} 
                className="w-full border-2 border-border"
              >
                Guardar Cambios
              </Button>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {subjects.length === 0 ? (
        <Card className="border-2 border-border">
          <CardContent className="p-12 text-center">
            <GraduationCap className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
            <h3 className="text-lg font-medium mb-2">No hay materias agregadas</h3>
            <p className="text-muted-foreground mb-4">Agrega tus materias universitarias para rastrear el progreso</p>
            <Button onClick={() => setIsAddOpen(true)} className="border-2 border-border">
              <Plus className="w-4 h-4 mr-2" />
              Agregar Primera Materia
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {subjects.map((subject) => {
            const progress = subject.total_readings > 0 
              ? Math.round((subject.completed_readings / subject.total_readings) * 100)
              : 0;

            return (
              <Card key={subject.id} className="border-2 border-border">
                <CardContent className="p-4">
                  <div className="flex items-center gap-4 mb-4">
                    <div 
                      className="w-4 h-12 border-2 border-border" 
                      style={{ backgroundColor: subject.color }}
                    />
                    <div className="flex-1">
                      <h3 className="font-bold text-lg">{subject.name}</h3>
                      <p className="text-sm text-muted-foreground">
                        {subject.completed_readings} / {subject.total_readings} lecturas
                      </p>
                    </div>
                    <div className="flex gap-2">
                      <Button
                        size="icon"
                        variant="outline"
                        onClick={() => setEditingSubject(subject)}
                        className="border-2 border-border"
                      >
                        <Edit2 className="w-4 h-4" />
                      </Button>
                      <Button
                        size="icon"
                        onClick={() => startPomodoroForSubject(subject)}
                        className="border-2 border-border"
                      >
                        <Play className="w-4 h-4" />
                      </Button>
                      <Button
                        size="icon"
                        variant="destructive"
                        onClick={() => deleteSubject(subject.id)}
                        className="border-2 border-border"
                      >
                        <X className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span>Progreso</span>
                      <span className="font-mono">{progress}%</span>
                    </div>
                    <Progress value={progress} className="h-2 border-2 border-border" />
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}