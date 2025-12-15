import { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { StudySession, Subject, Book, EnglishLog } from '@/types/database';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line } from 'recharts';
import { Clock, BookOpen, CheckCircle2, Languages } from 'lucide-react';
import { format, subDays, startOfDay, endOfDay } from 'date-fns';
import { es } from 'date-fns/locale';

export default function Statistics() {
  const [sessions, setSessions] = useState<StudySession[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [books, setBooks] = useState<Book[]>([]);
  const [englishLogs, setEnglishLogs] = useState<EnglishLog[]>([]);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    const [sessionsRes, subjectsRes, booksRes, englishRes] = await Promise.all([
      supabase.from('study_sessions').select('*').order('created_at', { ascending: false }),
      supabase.from('subjects').select('*'),
      supabase.from('books').select('*'),
      supabase.from('english_logs').select('*'),
    ]);

    if (sessionsRes.data) setSessions(sessionsRes.data as StudySession[]);
    if (subjectsRes.data) setSubjects(subjectsRes.data as Subject[]);
    if (booksRes.data) setBooks(booksRes.data as Book[]);
    if (englishRes.data) setEnglishLogs(englishRes.data as EnglishLog[]);
  };

  // Calculate totals
  const totalStudyMinutes = sessions.reduce((acc, s) => acc + s.duration_minutes, 0);
  const completedBooks = books.filter(b => b.status === 'completed').length;
  const totalEnglishMinutes = englishLogs
    .filter(l => l.log_type === 'speaking')
    .reduce((acc, l) => acc + l.duration_minutes, 0);

  // Hours per subject data
  const subjectHours = subjects.map(subject => {
    const subjectSessions = sessions.filter(s => s.subject_id === subject.id);
    const minutes = subjectSessions.reduce((acc, s) => acc + s.duration_minutes, 0);
    return {
      name: subject.name,
      hours: Math.round((minutes / 60) * 10) / 10,
      color: subject.color,
    };
  }).filter(s => s.hours > 0);

  // Last 7 days study data
  const last7Days = Array.from({ length: 7 }, (_, i) => {
    const date = subDays(new Date(), 6 - i);
    const dayStart = startOfDay(date);
    const dayEnd = endOfDay(date);
    
    const daySessions = sessions.filter(s => {
      const sessionDate = new Date(s.created_at);
      return sessionDate >= dayStart && sessionDate <= dayEnd;
    });
    
    const minutes = daySessions.reduce((acc, s) => acc + s.duration_minutes, 0);
    
    return {
      date: format(date, 'EEE', { locale: es }),
      fullDate: format(date, "d 'de' MMM", { locale: es }),
      hours: Math.round((minutes / 60) * 10) / 10,
    };
  });

  // Book status distribution
  const bookStatusData = [
    { name: 'Sin Empezar', value: books.filter(b => b.status === 'not_started').length, color: 'hsl(var(--muted))' },
    { name: 'Leyendo', value: books.filter(b => b.status === 'reading').length, color: 'hsl(var(--chart-4))' },
    { name: 'Completado', value: books.filter(b => b.status === 'completed').length, color: 'hsl(var(--chart-2))' },
  ].filter(d => d.value > 0);

  const COLORS = ['hsl(var(--chart-1))', 'hsl(var(--chart-2))', 'hsl(var(--chart-3))', 'hsl(var(--chart-4))', 'hsl(var(--chart-5))'];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Estadísticas</h1>
        <p className="text-muted-foreground mt-1">Rastrea tu progreso y logros de estudio</p>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="border-2 border-border">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 border-2 border-border bg-secondary">
                <Clock className="w-5 h-5" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Tiempo Total de Estudio</p>
                <p className="text-2xl font-bold">{Math.floor(totalStudyMinutes / 60)}h {totalStudyMinutes % 60}m</p>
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
                <p className="text-sm text-muted-foreground">Libros Terminados</p>
                <p className="text-2xl font-bold">{completedBooks}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-2 border-border">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 border-2 border-border bg-secondary">
                <CheckCircle2 className="w-5 h-5" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Pomodoros</p>
                <p className="text-2xl font-bold">{sessions.length}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-2 border-border">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 border-2 border-border bg-secondary">
                <Languages className="w-5 h-5" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Práctica de Inglés</p>
                <p className="text-2xl font-bold">{Math.floor(totalEnglishMinutes / 60)}h {totalEnglishMinutes % 60}m</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Last 7 Days Chart */}
        <Card className="border-2 border-border">
          <CardHeader className="border-b-2 border-border">
            <CardTitle>Horas de Estudio (Últimos 7 Días)</CardTitle>
          </CardHeader>
          <CardContent className="p-4">
            {last7Days.some(d => d.hours > 0) ? (
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={last7Days}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                  <XAxis dataKey="date" stroke="hsl(var(--muted-foreground))" />
                  <YAxis stroke="hsl(var(--muted-foreground))" />
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: 'hsl(var(--background))', 
                      border: '2px solid hsl(var(--border))' 
                    }}
                    labelFormatter={(_, payload) => payload[0]?.payload?.fullDate || ''}
                  />
                  <Line 
                    type="monotone" 
                    dataKey="hours" 
                    stroke="hsl(var(--primary))" 
                    strokeWidth={2}
                    dot={{ fill: 'hsl(var(--primary))' }}
                  />
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-[300px] flex items-center justify-center text-muted-foreground">
                No hay sesiones de estudio en los últimos 7 días
              </div>
            )}
          </CardContent>
        </Card>

        {/* Hours per Subject */}
        <Card className="border-2 border-border">
          <CardHeader className="border-b-2 border-border">
            <CardTitle>Horas por Materia</CardTitle>
          </CardHeader>
          <CardContent className="p-4">
            {subjectHours.length > 0 ? (
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={subjectHours} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                  <XAxis type="number" stroke="hsl(var(--muted-foreground))" />
                  <YAxis dataKey="name" type="category" width={100} stroke="hsl(var(--muted-foreground))" />
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: 'hsl(var(--background))', 
                      border: '2px solid hsl(var(--border))' 
                    }}
                  />
                  <Bar dataKey="hours" fill="hsl(var(--primary))">
                    {subjectHours.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color || COLORS[index % COLORS.length]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-[300px] flex items-center justify-center text-muted-foreground">
                No hay sesiones de estudio registradas
              </div>
            )}
          </CardContent>
        </Card>

        {/* Book Status */}
        <Card className="border-2 border-border">
          <CardHeader className="border-b-2 border-border">
            <CardTitle>Distribución de Libros</CardTitle>
          </CardHeader>
          <CardContent className="p-4">
            {bookStatusData.length > 0 ? (
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={bookStatusData}
                    cx="50%"
                    cy="50%"
                    outerRadius={100}
                    dataKey="value"
                    label={({ name, value }) => `${name}: ${value}`}
                  >
                    {bookStatusData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: 'hsl(var(--background))', 
                      border: '2px solid hsl(var(--border))' 
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-[300px] flex items-center justify-center text-muted-foreground">
                No hay libros en tu biblioteca
              </div>
            )}
          </CardContent>
        </Card>

        {/* English Practice Stats */}
        <Card className="border-2 border-border">
          <CardHeader className="border-b-2 border-border">
            <CardTitle>Resumen de Práctica de Inglés</CardTitle>
          </CardHeader>
          <CardContent className="p-6">
            <div className="space-y-6">
              <div className="flex items-center justify-between p-4 border-2 border-border">
                <div className="flex items-center gap-3">
                  <div className="w-3 h-8 bg-chart-1 border-2 border-border" />
                  <span className="font-medium">Sesiones de Conversación</span>
                </div>
                <span className="text-2xl font-bold">
                  {englishLogs.filter(l => l.log_type === 'speaking').length}
                </span>
              </div>
              
              <div className="flex items-center justify-between p-4 border-2 border-border">
                <div className="flex items-center gap-3">
                  <div className="w-3 h-8 bg-chart-2 border-2 border-border" />
                  <span className="font-medium">Artículos Leídos</span>
                </div>
                <span className="text-2xl font-bold">
                  {englishLogs.filter(l => l.log_type === 'reading').length}
                </span>
              </div>
              
              <div className="flex items-center justify-between p-4 border-2 border-border">
                <div className="flex items-center gap-3">
                  <div className="w-3 h-8 bg-chart-3 border-2 border-border" />
                  <span className="font-medium">Tiempo Total Hablando</span>
                </div>
                <span className="text-2xl font-bold">
                  {Math.floor(totalEnglishMinutes / 60)}h {totalEnglishMinutes % 60}m
                </span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}