import { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { EnglishLog } from '@/types/database';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Plus, Languages, Mic, BookOpen, X } from 'lucide-react';
import { toast } from 'sonner';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';

export default function EnglishHub() {
  const [logs, setLogs] = useState<EnglishLog[]>([]);
  const [isAddSpeakingOpen, setIsAddSpeakingOpen] = useState(false);
  const [isAddReadingOpen, setIsAddReadingOpen] = useState(false);
  const [newSpeaking, setNewSpeaking] = useState({ topic: '', duration_minutes: 0, notes: '' });
  const [newReading, setNewReading] = useState({ article_title: '', topic: '', notes: '' });

  useEffect(() => {
    fetchLogs();
  }, []);

  const fetchLogs = async () => {
    const { data } = await supabase
      .from('english_logs')
      .select('*')
      .order('created_at', { ascending: false });
    if (data) setLogs(data as EnglishLog[]);
  };

  const addSpeakingLog = async () => {
    if (!newSpeaking.topic.trim()) return;
    
    const { error } = await supabase.from('english_logs').insert({
      log_type: 'speaking',
      topic: newSpeaking.topic,
      duration_minutes: newSpeaking.duration_minutes || 0,
      notes: newSpeaking.notes || null,
    });

    if (!error) {
      toast.success('¡Sesión de conversación registrada!');
      setNewSpeaking({ topic: '', duration_minutes: 0, notes: '' });
      setIsAddSpeakingOpen(false);
      fetchLogs();
    }
  };

  const addReadingLog = async () => {
    if (!newReading.topic.trim()) return;
    
    const { error } = await supabase.from('english_logs').insert({
      log_type: 'reading',
      topic: newReading.topic,
      article_title: newReading.article_title || null,
      notes: newReading.notes || null,
    });

    if (!error) {
      toast.success('¡Sesión de lectura registrada!');
      setNewReading({ article_title: '', topic: '', notes: '' });
      setIsAddReadingOpen(false);
      fetchLogs();
    }
  };

  const deleteLog = async (id: string) => {
    const { error } = await supabase.from('english_logs').delete().eq('id', id);
    if (!error) {
      toast.success('¡Registro eliminado!');
      fetchLogs();
    }
  };

  const speakingLogs = logs.filter(l => l.log_type === 'speaking');
  const readingLogs = logs.filter(l => l.log_type === 'reading');
  const totalSpeakingMinutes = speakingLogs.reduce((acc, l) => acc + l.duration_minutes, 0);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Inglés</h1>
        <p className="text-muted-foreground mt-1">Rastrea tu progreso de aprendizaje de inglés</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="border-2 border-border">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 border-2 border-border bg-secondary">
                <Mic className="w-5 h-5" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Sesiones de Conversación</p>
                <p className="text-2xl font-bold">{speakingLogs.length}</p>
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
                <p className="text-sm text-muted-foreground">Artículos Leídos</p>
                <p className="text-2xl font-bold">{readingLogs.length}</p>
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
                <p className="text-sm text-muted-foreground">Tiempo Hablando</p>
                <p className="text-2xl font-bold">{Math.floor(totalSpeakingMinutes / 60)}h {totalSpeakingMinutes % 60}m</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="speaking" className="w-full">
        <TabsList className="border-2 border-border bg-secondary w-full justify-start">
          <TabsTrigger value="speaking" className="flex items-center gap-2">
            <Mic className="w-4 h-4" />
            Conversación
          </TabsTrigger>
          <TabsTrigger value="reading" className="flex items-center gap-2">
            <BookOpen className="w-4 h-4" />
            Lectura
          </TabsTrigger>
        </TabsList>

        <TabsContent value="speaking" className="mt-4 space-y-4">
          <div className="flex justify-end">
            <Dialog open={isAddSpeakingOpen} onOpenChange={setIsAddSpeakingOpen}>
              <DialogTrigger asChild>
                <Button className="border-2 border-border">
                  <Plus className="w-4 h-4 mr-2" />
                  Registrar Conversación
                </Button>
              </DialogTrigger>
              <DialogContent className="border-2 border-border">
                <DialogHeader>
                  <DialogTitle>Registrar Sesión de Conversación</DialogTitle>
                </DialogHeader>
                <div className="space-y-4 py-4">
                  <Input
                    placeholder="Tema discutido"
                    value={newSpeaking.topic}
                    onChange={(e) => setNewSpeaking({ ...newSpeaking, topic: e.target.value })}
                    className="border-2 border-border"
                  />
                  <Input
                    type="number"
                    placeholder="Duración (minutos)"
                    value={newSpeaking.duration_minutes || ''}
                    onChange={(e) => setNewSpeaking({ ...newSpeaking, duration_minutes: parseInt(e.target.value) || 0 })}
                    className="border-2 border-border"
                  />
                  <Textarea
                    placeholder="Notas (opcional)"
                    value={newSpeaking.notes}
                    onChange={(e) => setNewSpeaking({ ...newSpeaking, notes: e.target.value })}
                    className="border-2 border-border"
                  />
                  <Button onClick={addSpeakingLog} className="w-full border-2 border-border">
                    Registrar Sesión
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
          </div>

          {speakingLogs.length === 0 ? (
            <Card className="border-2 border-border">
              <CardContent className="p-12 text-center">
                <Mic className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
                <h3 className="text-lg font-medium mb-2">No hay sesiones de conversación</h3>
                <p className="text-muted-foreground mb-4">Registra tu práctica de conversación en inglés</p>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-3">
              {speakingLogs.map((log) => (
                <Card key={log.id} className="border-2 border-border">
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <h3 className="font-bold">{log.topic}</h3>
                        <p className="text-sm text-muted-foreground">
                          {format(new Date(log.created_at), "d 'de' MMM, yyyy • HH:mm", { locale: es })} • {log.duration_minutes} minutos
                        </p>
                        {log.notes && <p className="text-sm mt-2">{log.notes}</p>}
                      </div>
                      <Button
                        size="icon"
                        variant="destructive"
                        onClick={() => deleteLog(log.id)}
                        className="border-2 border-border"
                      >
                        <X className="w-4 h-4" />
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="reading" className="mt-4 space-y-4">
          <div className="flex justify-end">
            <Dialog open={isAddReadingOpen} onOpenChange={setIsAddReadingOpen}>
              <DialogTrigger asChild>
                <Button className="border-2 border-border">
                  <Plus className="w-4 h-4 mr-2" />
                  Registrar Lectura
                </Button>
              </DialogTrigger>
              <DialogContent className="border-2 border-border">
                <DialogHeader>
                  <DialogTitle>Registrar Sesión de Lectura</DialogTitle>
                </DialogHeader>
                <div className="space-y-4 py-4">
                  <Input
                    placeholder="Título del artículo/libro"
                    value={newReading.article_title}
                    onChange={(e) => setNewReading({ ...newReading, article_title: e.target.value })}
                    className="border-2 border-border"
                  />
                  <Input
                    placeholder="Tema/Categoría"
                    value={newReading.topic}
                    onChange={(e) => setNewReading({ ...newReading, topic: e.target.value })}
                    className="border-2 border-border"
                  />
                  <Textarea
                    placeholder="Notas (opcional)"
                    value={newReading.notes}
                    onChange={(e) => setNewReading({ ...newReading, notes: e.target.value })}
                    className="border-2 border-border"
                  />
                  <Button onClick={addReadingLog} className="w-full border-2 border-border">
                    Registrar Lectura
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
          </div>

          {readingLogs.length === 0 ? (
            <Card className="border-2 border-border">
              <CardContent className="p-12 text-center">
                <BookOpen className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
                <h3 className="text-lg font-medium mb-2">No hay registros de lectura</h3>
                <p className="text-muted-foreground mb-4">Registra artículos y libros que leas en inglés</p>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-3">
              {readingLogs.map((log) => (
                <Card key={log.id} className="border-2 border-border">
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between">
                      <div>
                        {log.article_title && <h3 className="font-bold">{log.article_title}</h3>}
                        <p className="text-sm text-muted-foreground">
                          {log.topic} • {format(new Date(log.created_at), "d 'de' MMM, yyyy", { locale: es })}
                        </p>
                        {log.notes && <p className="text-sm mt-2">{log.notes}</p>}
                      </div>
                      <Button
                        size="icon"
                        variant="destructive"
                        onClick={() => deleteLog(log.id)}
                        className="border-2 border-border"
                      >
                        <X className="w-4 h-4" />
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}