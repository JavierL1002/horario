import { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Task, Subject } from '@/types/database';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Checkbox } from '@/components/ui/checkbox';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Plus, ListTodo, X, Calendar } from 'lucide-react';
import { toast } from 'sonner';
import { format, isToday, isBefore, startOfDay } from 'date-fns';
import { es } from 'date-fns/locale';

export default function Tasks() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [filter, setFilter] = useState<'all' | 'pending' | 'completed'>('pending');
  const [newTask, setNewTask] = useState({ 
    title: '', 
    description: '', 
    due_date: '', 
    subject_id: '',
    priority: 0 
  });

  useEffect(() => {
    fetchTasks();
    fetchSubjects();
  }, []);

  const fetchTasks = async () => {
    const { data } = await supabase
      .from('tasks')
      .select('*')
      .order('due_date', { ascending: true, nullsFirst: false });
    if (data) setTasks(data as Task[]);
  };

  const fetchSubjects = async () => {
    const { data } = await supabase.from('subjects').select('*');
    if (data) setSubjects(data as Subject[]);
  };

  const addTask = async () => {
    if (!newTask.title.trim()) return;
    
    try {
      const { error } = await supabase.from('tasks').insert({
        title: newTask.title,
        description: newTask.description || null,
        due_date: newTask.due_date || null,
        subject_id: newTask.subject_id || null,
        priority: newTask.priority,
      });

      if (error) {
        console.error('Error al agregar tarea:', error);
        toast.error(`Error al agregar tarea: ${error.message}`);
        return;
      }

      toast.success('¡Tarea agregada!');
      setNewTask({ title: '', description: '', due_date: '', subject_id: '', priority: 0 });
      setIsAddOpen(false);
      fetchTasks();
    } catch (err) {
      console.error('Error inesperado al agregar tarea:', err);
      toast.error('Error inesperado al agregar tarea');
    }
  };

  const toggleTask = async (id: string, completed: boolean) => {
    const { error } = await supabase
      .from('tasks')
      .update({ completed })
      .eq('id', id);

    if (!error) {
      toast.success(completed ? '¡Tarea completada!' : 'Tarea marcada como pendiente');
      fetchTasks();
    }
  };

  const deleteTask = async (id: string) => {
    const { error } = await supabase.from('tasks').delete().eq('id', id);
    if (!error) {
      toast.success('¡Tarea eliminada!');
      fetchTasks();
    }
  };

  const filteredTasks = tasks.filter(task => {
    if (filter === 'pending') return !task.completed;
    if (filter === 'completed') return task.completed;
    return true;
  });

  const getTaskUrgencyClass = (task: Task) => {
    if (task.completed) return 'border-l-muted';
    if (!task.due_date) return 'border-l-border';
    
    const dueDate = new Date(task.due_date);
    if (isBefore(dueDate, startOfDay(new Date()))) return 'border-l-destructive';
    if (isToday(dueDate)) return 'border-l-chart-1';
    return 'border-l-chart-2';
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Tareas y Entregas</h1>
          <p className="text-muted-foreground mt-1">Gestiona tus pendientes y fechas límite</p>
        </div>
        <Dialog open={isAddOpen} onOpenChange={setIsAddOpen}>
          <DialogTrigger asChild>
            <Button className="border-2 border-border">
              <Plus className="w-4 h-4 mr-2" />
              Agregar Tarea
            </Button>
          </DialogTrigger>
          <DialogContent className="border-2 border-border">
            <DialogHeader>
              <DialogTitle>Agregar Nueva Tarea</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <Input
                placeholder="Título de la tarea"
                value={newTask.title}
                onChange={(e) => setNewTask({ ...newTask, title: e.target.value })}
                className="border-2 border-border"
              />
              <Textarea
                placeholder="Descripción (opcional)"
                value={newTask.description}
                onChange={(e) => setNewTask({ ...newTask, description: e.target.value })}
                className="border-2 border-border"
              />
              <div>
                <label className="text-sm font-medium mb-2 block">Fecha Límite (opcional)</label>
                <Input
                  type="date"
                  value={newTask.due_date}
                  onChange={(e) => setNewTask({ ...newTask, due_date: e.target.value })}
                  className="border-2 border-border"
                />
              </div>
              <Select 
                value={newTask.subject_id} 
                onValueChange={(v) => setNewTask({ ...newTask, subject_id: v })}
              >
                <SelectTrigger className="border-2 border-border">
                  <SelectValue placeholder="Vincular a materia (opcional)" />
                </SelectTrigger>
                <SelectContent>
                  {subjects.map((subject) => (
                    <SelectItem key={subject.id} value={subject.id}>
                      {subject.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Select 
                value={newTask.priority.toString()} 
                onValueChange={(v) => setNewTask({ ...newTask, priority: parseInt(v) })}
              >
                <SelectTrigger className="border-2 border-border">
                  <SelectValue placeholder="Prioridad" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="0">Prioridad Baja</SelectItem>
                  <SelectItem value="1">Prioridad Media</SelectItem>
                  <SelectItem value="2">Prioridad Alta</SelectItem>
                </SelectContent>
              </Select>
              <Button onClick={addTask} className="w-full border-2 border-border">
                Agregar Tarea
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Filter */}
      <div className="flex gap-2">
        <Button
          variant={filter === 'pending' ? 'default' : 'outline'}
          onClick={() => setFilter('pending')}
          className="border-2 border-border"
        >
          Pendientes ({tasks.filter(t => !t.completed).length})
        </Button>
        <Button
          variant={filter === 'completed' ? 'default' : 'outline'}
          onClick={() => setFilter('completed')}
          className="border-2 border-border"
        >
          Completadas ({tasks.filter(t => t.completed).length})
        </Button>
        <Button
          variant={filter === 'all' ? 'default' : 'outline'}
          onClick={() => setFilter('all')}
          className="border-2 border-border"
        >
          Todas ({tasks.length})
        </Button>
      </div>

      {filteredTasks.length === 0 ? (
        <Card className="border-2 border-border">
          <CardContent className="p-12 text-center">
            <ListTodo className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
            <h3 className="text-lg font-medium mb-2">
              {filter === 'completed' ? 'No hay tareas completadas' : 'No hay tareas'}
            </h3>
            <p className="text-muted-foreground mb-4">
              {filter === 'completed' ? 'Completa algunas tareas para verlas aquí' : 'Agrega tareas para mantenerte organizado'}
            </p>
            {filter !== 'completed' && (
              <Button onClick={() => setIsAddOpen(true)} className="border-2 border-border">
                <Plus className="w-4 h-4 mr-2" />
                Agregar Primera Tarea
              </Button>
            )}
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {filteredTasks.map((task) => {
            const subject = subjects.find(s => s.id === task.subject_id);
            const isOverdue = task.due_date && !task.completed && isBefore(new Date(task.due_date), startOfDay(new Date()));
            const isDueToday = task.due_date && isToday(new Date(task.due_date));

            return (
              <Card 
                key={task.id} 
                className={`border-2 border-border border-l-4 ${getTaskUrgencyClass(task)} ${task.completed ? 'opacity-60' : ''}`}
              >
                <CardContent className="p-4">
                  <div className="flex items-start gap-4">
                    <Checkbox
                      checked={task.completed}
                      onCheckedChange={(checked) => toggleTask(task.id, checked as boolean)}
                      className="mt-1 border-2 border-border"
                    />
                    <div className="flex-1">
                      <h3 className={`font-bold ${task.completed ? 'line-through' : ''}`}>
                        {task.title}
                      </h3>
                      {task.description && (
                        <p className="text-sm text-muted-foreground mt-1">{task.description}</p>
                      )}
                      <div className="flex items-center gap-3 mt-2 flex-wrap">
                        {task.due_date && (
                          <span className={`flex items-center gap-1 text-sm ${isOverdue ? 'text-destructive font-bold' : isDueToday ? 'text-chart-1 font-medium' : 'text-muted-foreground'}`}>
                            <Calendar className="w-3 h-3" />
                            {isOverdue && 'ATRASADA: '}
                            {isDueToday && 'HOY: '}
                            {format(new Date(task.due_date), "d 'de' MMM, yyyy", { locale: es })}
                          </span>
                        )}
                        {subject && (
                          <span 
                            className="text-xs px-2 py-1 border-2 border-border" 
                            style={{ backgroundColor: subject.color + '20', color: subject.color }}
                          >
                            {subject.name}
                          </span>
                        )}
                      </div>
                    </div>
                    <Button
                      size="icon"
                      variant="destructive"
                      onClick={() => deleteTask(task.id)}
                      className="border-2 border-border shrink-0"
                    >
                      <X className="w-4 h-4" />
                    </Button>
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