import { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { ResearchTopic, ResearchStatus } from '@/types/database';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Plus, FlaskConical, X, ArrowLeft } from 'lucide-react';
import { toast } from 'sonner';

export default function ResearchLab() {
  const [topics, setTopics] = useState<ResearchTopic[]>([]);
  const [selectedTopic, setSelectedTopic] = useState<ResearchTopic | null>(null);
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [newTopic, setNewTopic] = useState({ title: '', description: '' });

  useEffect(() => {
    fetchTopics();
  }, []);

  const fetchTopics = async () => {
    const { data } = await supabase
      .from('research_topics')
      .select('*')
      .order('created_at', { ascending: false });
    if (data) setTopics(data as ResearchTopic[]);
  };

  const addTopic = async () => {
    if (!newTopic.title.trim()) return;
    
    const { error } = await supabase.from('research_topics').insert({
      title: newTopic.title,
      description: newTopic.description || null,
    });

    if (!error) {
      toast.success('¡Tema de investigación agregado!');
      setNewTopic({ title: '', description: '' });
      setIsAddOpen(false);
      fetchTopics();
    }
  };

  const updateTopic = async (id: string, updates: Partial<ResearchTopic>) => {
    const { error } = await supabase
      .from('research_topics')
      .update(updates)
      .eq('id', id);

    if (!error) {
      toast.success('¡Tema actualizado!');
      fetchTopics();
      if (selectedTopic?.id === id) {
        setSelectedTopic({ ...selectedTopic, ...updates });
      }
    }
  };

  const deleteTopic = async (id: string) => {
    const { error } = await supabase.from('research_topics').delete().eq('id', id);
    if (!error) {
      toast.success('¡Tema eliminado!');
      setSelectedTopic(null);
      fetchTopics();
    }
  };

  const getStatusColor = (status: ResearchStatus) => {
    switch (status) {
      case 'to_research': return 'bg-chart-1';
      case 'in_progress': return 'bg-chart-4';
      case 'mastered': return 'bg-chart-2';
    }
  };

  const getStatusLabel = (status: ResearchStatus) => {
    switch (status) {
      case 'to_research': return 'Por Investigar';
      case 'in_progress': return 'En Progreso';
      case 'mastered': return 'Dominado';
    }
  };

  if (selectedTopic) {
    return (
      <div className="space-y-6">
        <Button 
          variant="outline" 
          onClick={() => setSelectedTopic(null)}
          className="border-2 border-border"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Volver a Temas
        </Button>

        <Card className="border-2 border-border">
          <CardHeader className="border-b-2 border-border">
            <div className="flex items-center justify-between">
              <CardTitle className="text-2xl">{selectedTopic.title}</CardTitle>
              <div className="flex items-center gap-2">
                <Select
                  value={selectedTopic.status}
                  onValueChange={(value) => updateTopic(selectedTopic.id, { status: value as ResearchStatus })}
                >
                  <SelectTrigger className="w-40 border-2 border-border">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="to_research">Por Investigar</SelectItem>
                    <SelectItem value="in_progress">En Progreso</SelectItem>
                    <SelectItem value="mastered">Dominado</SelectItem>
                  </SelectContent>
                </Select>
                <Button
                  variant="destructive"
                  size="icon"
                  onClick={() => deleteTopic(selectedTopic.id)}
                  className="border-2 border-border"
                >
                  <X className="w-4 h-4" />
                </Button>
              </div>
            </div>
          </CardHeader>
          <CardContent className="p-6 space-y-6">
            <div>
              <label className="text-sm font-medium mb-2 block">Descripción</label>
              <Textarea
                value={selectedTopic.description || ''}
                onChange={(e) => setSelectedTopic({ ...selectedTopic, description: e.target.value })}
                onBlur={() => updateTopic(selectedTopic.id, { description: selectedTopic.description })}
                placeholder="¿De qué trata esta investigación?"
                className="border-2 border-border min-h-24"
              />
            </div>

            <div>
              <label className="text-sm font-medium mb-2 block">Lo que He Aprendido</label>
              <Textarea
                value={selectedTopic.learned_content || ''}
                onChange={(e) => setSelectedTopic({ ...selectedTopic, learned_content: e.target.value })}
                onBlur={() => updateTopic(selectedTopic.id, { learned_content: selectedTopic.learned_content })}
                placeholder="Ideas clave, descubrimientos y aprendizajes..."
                className="border-2 border-border min-h-32"
              />
            </div>

            <div>
              <label className="text-sm font-medium mb-2 block">Notas</label>
              <Textarea
                value={selectedTopic.notes || ''}
                onChange={(e) => setSelectedTopic({ ...selectedTopic, notes: e.target.value })}
                onBlur={() => updateTopic(selectedTopic.id, { notes: selectedTopic.notes })}
                placeholder="Notas adicionales, recursos, enlaces..."
                className="border-2 border-border min-h-32"
              />
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Investigación</h1>
          <p className="text-muted-foreground mt-1">Organiza y rastrea tus temas de investigación</p>
        </div>
        <Dialog open={isAddOpen} onOpenChange={setIsAddOpen}>
          <DialogTrigger asChild>
            <Button className="border-2 border-border">
              <Plus className="w-4 h-4 mr-2" />
              Nuevo Tema
            </Button>
          </DialogTrigger>
          <DialogContent className="border-2 border-border">
            <DialogHeader>
              <DialogTitle>Agregar Tema de Investigación</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <Input
                placeholder="Título del tema"
                value={newTopic.title}
                onChange={(e) => setNewTopic({ ...newTopic, title: e.target.value })}
                className="border-2 border-border"
              />
              <Textarea
                placeholder="Descripción breve (opcional)"
                value={newTopic.description}
                onChange={(e) => setNewTopic({ ...newTopic, description: e.target.value })}
                className="border-2 border-border"
              />
              <Button onClick={addTopic} className="w-full border-2 border-border">
                Agregar Tema
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {topics.length === 0 ? (
        <Card className="border-2 border-border">
          <CardContent className="p-12 text-center">
            <FlaskConical className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
            <h3 className="text-lg font-medium mb-2">No hay temas de investigación</h3>
            <p className="text-muted-foreground mb-4">Comienza agregando un tema que quieras investigar</p>
            <Button onClick={() => setIsAddOpen(true)} className="border-2 border-border">
              <Plus className="w-4 h-4 mr-2" />
              Agregar Primer Tema
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {topics.map((topic) => (
            <Card
              key={topic.id}
              className="border-2 border-border cursor-pointer hover:bg-accent transition-colors"
              onClick={() => setSelectedTopic(topic)}
            >
              <CardContent className="p-4">
                <div className="flex items-start justify-between mb-3">
                  <h3 className="font-bold text-lg">{topic.title}</h3>
                  <Badge className={`${getStatusColor(topic.status)} text-primary-foreground border-2 border-border`}>
                    {getStatusLabel(topic.status)}
                  </Badge>
                </div>
                {topic.description && (
                  <p className="text-sm text-muted-foreground line-clamp-2">{topic.description}</p>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}