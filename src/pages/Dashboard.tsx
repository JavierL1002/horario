import { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Task, Book, ScheduleItem } from '@/types/database';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { CheckCircle2, Clock, BookOpen, Target, Calendar } from 'lucide-react';
import { format, isToday, isBefore, startOfDay } from 'date-fns';
import { es } from 'date-fns/locale';

export default function Dashboard() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [books, setBooks] = useState<Book[]>([]);
  const [schedule, setSchedule] = useState<ScheduleItem[]>([]);
  const [todayStats, setTodayStats] = useState({ completed: 0, total: 0, studyMinutes: 0 });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    // Fetch pending tasks
    const { data: tasksData } = await supabase
      .from('tasks')
      .select('*')
      .eq('completed', false)
      .order('due_date', { ascending: true });

    // Fetch books with deadlines
    const { data: booksData } = await supabase
      .from('books')
      .select('*')
      .neq('status', 'completed')
      .order('deadline', { ascending: true });

    // Fetch today's study sessions
    const today = format(new Date(), 'yyyy-MM-dd');
    const { data: sessionsData } = await supabase
      .from('study_sessions')
      .select('duration_minutes')
      .gte('created_at', `${today}T00:00:00`)
      .lte('created_at', `${today}T23:59:59`);

    // Fetch all tasks for stats
    const { data: allTasks } = await supabase.from('tasks').select('completed');

    if (tasksData) setTasks(tasksData as Task[]);
    if (booksData) setBooks(booksData as Book[]);

    // Calculate stats
    const studyMinutes = sessionsData?.reduce((acc, s) => acc + s.duration_minutes, 0) || 0;
    const completed = allTasks?.filter(t => t.completed).length || 0;
    const total = allTasks?.length || 0;

    setTodayStats({ completed, total, studyMinutes });

    // Generate schedule
    generateDailySchedule(tasksData as Task[], booksData as Book[]);
  };

  const generateDailySchedule = (tasks: Task[], books: Book[]) => {
    const scheduleItems: ScheduleItem[] = [];
    let currentHour = 9;

    // Add urgent tasks first
    const urgentTasks = tasks?.filter(t => {
      if (!t.due_date) return false;
      const dueDate = new Date(t.due_date);
      return isToday(dueDate) || isBefore(dueDate, startOfDay(new Date()));
    }).slice(0, 3) || [];

    urgentTasks.forEach((task) => {
      scheduleItems.push({
        time: `${currentHour.toString().padStart(2, '0')}:00`,
        title: task.title,
        type: 'task',
        id: task.id,
        duration: 30,
      });
      currentHour += 1;
    });

    // Add book reading sessions
    const activeBooks = books?.filter(b => b.status === 'reading').slice(0, 2) || [];
    activeBooks.forEach((book) => {
      scheduleItems.push({
        time: `${currentHour.toString().padStart(2, '0')}:00`,
        title: `Leer: ${book.title}`,
        type: 'book',
        id: book.id,
        duration: 45,
      });
      currentHour += 1;
    });

    // Add English practice slot
    if (currentHour < 18) {
      scheduleItems.push({
        time: `${currentHour.toString().padStart(2, '0')}:00`,
        title: 'Práctica de Inglés',
        type: 'english',
        duration: 30,
      });
      currentHour += 1;
    }

    // Add remaining tasks
    const remainingTasks = tasks?.filter(t => !urgentTasks.includes(t)).slice(0, 2) || [];
    remainingTasks.forEach((task) => {
      if (currentHour < 20) {
        scheduleItems.push({
          time: `${currentHour.toString().padStart(2, '0')}:00`,
          title: task.title,
          type: 'task',
          id: task.id,
          duration: 30,
        });
        currentHour += 1;
      }
    });

    setSchedule(scheduleItems);
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'task': return 'bg-chart-1 text-primary-foreground';
      case 'book': return 'bg-chart-2 text-primary-foreground';
      case 'english': return 'bg-chart-3 text-primary-foreground';
      case 'research': return 'bg-chart-4 text-primary-foreground';
      default: return 'bg-muted';
    }
  };

  const getTypeLabel = (type: string) => {
    switch (type) {
      case 'task': return 'tarea';
      case 'book': return 'libro';
      case 'english': return 'inglés';
      case 'research': return 'investigación';
      default: return type;
    }
  };

  const progressPercentage = todayStats.total > 0 
    ? Math.round((todayStats.completed / todayStats.total) * 100) 
    : 0;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Inicio</h1>
        <p className="text-muted-foreground mt-1">
          {format(new Date(), "EEEE, d 'de' MMMM 'de' yyyy", { locale: es })}
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="border-2 border-border">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 border-2 border-border bg-secondary">
                <CheckCircle2 className="w-5 h-5" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Tareas Hechas</p>
                <p className="text-2xl font-bold">{todayStats.completed}/{todayStats.total}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-2 border-border">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 border-2 border-border bg-secondary">
                <Clock className="w-5 h-5" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Tiempo de Estudio</p>
                <p className="text-2xl font-bold">{Math.floor(todayStats.studyMinutes / 60)}h {todayStats.studyMinutes % 60}m</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-2 border-border">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 border-2 border-border bg-secondary">
                <BookOpen className="w-5 h-5" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Libros Activos</p>
                <p className="text-2xl font-bold">{books.filter(b => b.status === 'reading').length}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-2 border-border">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 border-2 border-border bg-secondary">
                <Target className="w-5 h-5" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Progreso</p>
                <p className="text-2xl font-bold">{progressPercentage}%</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Today's Progress */}
      <Card className="border-2 border-border">
        <CardHeader className="border-b-2 border-border">
          <CardTitle className="flex items-center gap-2">
            <Target className="w-5 h-5" />
            Progreso de Hoy
          </CardTitle>
        </CardHeader>
        <CardContent className="p-6">
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span>Completado General</span>
              <span className="font-mono">{progressPercentage}%</span>
            </div>
            <Progress value={progressPercentage} className="h-3 border-2 border-border" />
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Auto-Generated Schedule */}
        <Card className="border-2 border-border">
          <CardHeader className="border-b-2 border-border">
            <CardTitle className="flex items-center gap-2">
              <Calendar className="w-5 h-5" />
              Horario de Hoy
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            {schedule.length === 0 ? (
              <div className="p-6 text-center text-muted-foreground">
                <p>No hay actividades programadas. ¡Agrega tareas o libros para generar un horario!</p>
              </div>
            ) : (
              <div className="divide-y-2 divide-border">
                {schedule.map((item, index) => (
                  <div key={index} className="p-4 flex items-center gap-4 hover:bg-accent transition-colors">
                    <span className="font-mono text-sm w-14">{item.time}</span>
                    <Badge className={`${getTypeColor(item.type)} border-2 border-border`}>
                      {getTypeLabel(item.type)}
                    </Badge>
                    <span className="flex-1 font-medium">{item.title}</span>
                    <span className="text-sm text-muted-foreground">{item.duration}m</span>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Urgent Tasks */}
        <Card className="border-2 border-border">
          <CardHeader className="border-b-2 border-border">
            <CardTitle className="flex items-center gap-2">
              <Clock className="w-5 h-5" />
              Tareas Urgentes
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            {tasks.length === 0 ? (
              <div className="p-6 text-center text-muted-foreground">
                <p>No hay tareas pendientes. ¡Buen trabajo!</p>
              </div>
            ) : (
              <div className="divide-y-2 divide-border">
                {tasks.slice(0, 5).map((task) => {
                  const isOverdue = task.due_date && isBefore(new Date(task.due_date), startOfDay(new Date()));
                  const isDueToday = task.due_date && isToday(new Date(task.due_date));
                  
                  return (
                    <div key={task.id} className="p-4 flex items-center gap-4 hover:bg-accent transition-colors">
                      <div className={`w-3 h-3 border-2 ${isOverdue ? 'bg-destructive border-destructive' : isDueToday ? 'bg-chart-1 border-chart-1' : 'border-border'}`} />
                      <span className="flex-1 font-medium">{task.title}</span>
                      {task.due_date && (
                        <span className={`text-sm ${isOverdue ? 'text-destructive' : 'text-muted-foreground'}`}>
                          {format(new Date(task.due_date), "d 'de' MMM", { locale: es })}
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}