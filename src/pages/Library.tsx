import { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Book, BookStatus, Subject } from '@/types/database';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Plus, BookOpen, X, ArrowLeft, Play, Calendar } from 'lucide-react';
import { toast } from 'sonner';
import { format, isBefore, startOfDay } from 'date-fns';
import { es } from 'date-fns/locale';
import { usePomodoroContext } from '@/contexts/PomodoroContext';

export default function Library() {
  const [books, setBooks] = useState<Book[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [selectedBook, setSelectedBook] = useState<Book | null>(null);
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [isReadingMode, setIsReadingMode] = useState(false);
  const [newBook, setNewBook] = useState({ 
    title: '', 
    cover_image: '', 
    deadline: '', 
    total_pages: 0,
    subject_id: '' 
  });
  const { startTimer } = usePomodoroContext();

  useEffect(() => {
    fetchBooks();
    fetchSubjects();
  }, []);

  const fetchBooks = async () => {
    const { data } = await supabase
      .from('books')
      .select('*')
      .order('created_at', { ascending: false });
    if (data) setBooks(data as Book[]);
  };

  const fetchSubjects = async () => {
    const { data } = await supabase.from('subjects').select('*');
    if (data) setSubjects(data as Subject[]);
  };

  const addBook = async () => {
    if (!newBook.title.trim()) return;
    
    const { error } = await supabase.from('books').insert({
      title: newBook.title,
      cover_image: newBook.cover_image || null,
      deadline: newBook.deadline || null,
      total_pages: newBook.total_pages || 0,
      subject_id: newBook.subject_id || null,
    });

    if (!error) {
      toast.success('¡Libro agregado a la biblioteca!');
      setNewBook({ title: '', cover_image: '', deadline: '', total_pages: 0, subject_id: '' });
      setIsAddOpen(false);
      fetchBooks();
    }
  };

  const updateBook = async (id: string, updates: Partial<Book>) => {
    const { error } = await supabase
      .from('books')
      .update(updates)
      .eq('id', id);

    if (!error) {
      toast.success('¡Libro actualizado!');
      fetchBooks();
      if (selectedBook?.id === id) {
        setSelectedBook({ ...selectedBook, ...updates });
      }
    }
  };

  const deleteBook = async (id: string) => {
    const { error } = await supabase.from('books').delete().eq('id', id);
    if (!error) {
      toast.success('¡Libro eliminado!');
      setSelectedBook(null);
      fetchBooks();
    }
  };

  const startReadingSession = (book: Book) => {
    setIsReadingMode(true);
    startTimer({ bookId: book.id, type: 'reading' });
    updateBook(book.id, { status: 'reading' });
  };

  const getStatusColor = (status: BookStatus) => {
    switch (status) {
      case 'not_started': return 'bg-muted';
      case 'reading': return 'bg-chart-4';
      case 'completed': return 'bg-chart-2';
    }
  };

  const getStatusLabel = (status: BookStatus) => {
    switch (status) {
      case 'not_started': return 'Sin Empezar';
      case 'reading': return 'Leyendo';
      case 'completed': return 'Completado';
    }
  };

  if (selectedBook && isReadingMode) {
    return (
      <div className="space-y-6">
        <Button 
          variant="outline" 
          onClick={() => { setIsReadingMode(false); }}
          className="border-2 border-border"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Salir del Modo Lectura
        </Button>

        <Card className="border-2 border-border">
          <CardHeader className="border-b-2 border-border">
            <CardTitle className="text-2xl">📖 Leyendo: {selectedBook.title}</CardTitle>
          </CardHeader>
          <CardContent className="p-6 space-y-6">
            <div className="text-center py-8">
              <p className="text-muted-foreground mb-4">Concéntrate en tu lectura. ¡El temporizador está corriendo!</p>
              <div className="flex items-center justify-center gap-4">
                <Input
                  type="number"
                  value={selectedBook.current_page}
                  onChange={(e) => setSelectedBook({ ...selectedBook, current_page: parseInt(e.target.value) || 0 })}
                  onBlur={() => updateBook(selectedBook.id, { current_page: selectedBook.current_page })}
                  className="w-24 border-2 border-border text-center"
                  placeholder="Página"
                />
                <span className="text-muted-foreground">de {selectedBook.total_pages} páginas</span>
              </div>
            </div>

            <div>
              <label className="text-sm font-medium mb-2 block">Notas de Lectura</label>
              <Textarea
                value={selectedBook.notes || ''}
                onChange={(e) => setSelectedBook({ ...selectedBook, notes: e.target.value })}
                onBlur={() => updateBook(selectedBook.id, { notes: selectedBook.notes })}
                placeholder="Toma notas mientras lees..."
                className="border-2 border-border min-h-48"
              />
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (selectedBook) {
    return (
      <div className="space-y-6">
        <Button 
          variant="outline" 
          onClick={() => setSelectedBook(null)}
          className="border-2 border-border"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Volver a la Biblioteca
        </Button>

        <Card className="border-2 border-border">
          <CardHeader className="border-b-2 border-border">
            <div className="flex items-center justify-between">
              <CardTitle className="text-2xl">{selectedBook.title}</CardTitle>
              <div className="flex items-center gap-2">
                <Button
                  onClick={() => startReadingSession(selectedBook)}
                  className="border-2 border-border"
                >
                  <Play className="w-4 h-4 mr-2" />
                  Estudiar Ahora
                </Button>
                <Button
                  variant="destructive"
                  size="icon"
                  onClick={() => deleteBook(selectedBook.id)}
                  className="border-2 border-border"
                >
                  <X className="w-4 h-4" />
                </Button>
              </div>
            </div>
          </CardHeader>
          <CardContent className="p-6 space-y-6">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium mb-2 block">Estado</label>
                <Select
                  value={selectedBook.status}
                  onValueChange={(value) => updateBook(selectedBook.id, { status: value as BookStatus })}
                >
                  <SelectTrigger className="border-2 border-border">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="not_started">Sin Empezar</SelectItem>
                    <SelectItem value="reading">Leyendo</SelectItem>
                    <SelectItem value="completed">Completado</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <label className="text-sm font-medium mb-2 block">Fecha Límite</label>
                <Input
                  type="date"
                  value={selectedBook.deadline || ''}
                  onChange={(e) => updateBook(selectedBook.id, { deadline: e.target.value })}
                  className="border-2 border-border"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium mb-2 block">Página Actual</label>
                <Input
                  type="number"
                  value={selectedBook.current_page}
                  onChange={(e) => setSelectedBook({ ...selectedBook, current_page: parseInt(e.target.value) || 0 })}
                  onBlur={() => updateBook(selectedBook.id, { current_page: selectedBook.current_page })}
                  className="border-2 border-border"
                />
              </div>

              <div>
                <label className="text-sm font-medium mb-2 block">Total de Páginas</label>
                <Input
                  type="number"
                  value={selectedBook.total_pages}
                  onChange={(e) => setSelectedBook({ ...selectedBook, total_pages: parseInt(e.target.value) || 0 })}
                  onBlur={() => updateBook(selectedBook.id, { total_pages: selectedBook.total_pages })}
                  className="border-2 border-border"
                />
              </div>
            </div>

            <div>
              <label className="text-sm font-medium mb-2 block">Notas</label>
              <Textarea
                value={selectedBook.notes || ''}
                onChange={(e) => setSelectedBook({ ...selectedBook, notes: e.target.value })}
                onBlur={() => updateBook(selectedBook.id, { notes: selectedBook.notes })}
                placeholder="Notas sobre el libro..."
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
          <h1 className="text-3xl font-bold tracking-tight">Biblioteca</h1>
          <p className="text-muted-foreground mt-1">Gestiona tus libros y progreso de lectura</p>
        </div>
        <Dialog open={isAddOpen} onOpenChange={setIsAddOpen}>
          <DialogTrigger asChild>
            <Button className="border-2 border-border">
              <Plus className="w-4 h-4 mr-2" />
              Agregar Libro
            </Button>
          </DialogTrigger>
          <DialogContent className="border-2 border-border">
            <DialogHeader>
              <DialogTitle>Agregar Nuevo Libro</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <Input
                placeholder="Título del libro"
                value={newBook.title}
                onChange={(e) => setNewBook({ ...newBook, title: e.target.value })}
                className="border-2 border-border"
              />
              <Input
                placeholder="URL de portada (opcional)"
                value={newBook.cover_image}
                onChange={(e) => setNewBook({ ...newBook, cover_image: e.target.value })}
                className="border-2 border-border"
              />
              <Input
                type="number"
                placeholder="Total de páginas"
                value={newBook.total_pages || ''}
                onChange={(e) => setNewBook({ ...newBook, total_pages: parseInt(e.target.value) || 0 })}
                className="border-2 border-border"
              />
              <div>
                <label className="text-sm font-medium mb-2 block">Fecha límite (opcional)</label>
                <Input
                  type="date"
                  value={newBook.deadline}
                  onChange={(e) => setNewBook({ ...newBook, deadline: e.target.value })}
                  className="border-2 border-border"
                />
              </div>
              <Select value={newBook.subject_id} onValueChange={(v) => setNewBook({ ...newBook, subject_id: v })}>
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
              <Button onClick={addBook} className="w-full border-2 border-border">
                Agregar Libro
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {books.length === 0 ? (
        <Card className="border-2 border-border">
          <CardContent className="p-12 text-center">
            <BookOpen className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
            <h3 className="text-lg font-medium mb-2">Tu biblioteca está vacía</h3>
            <p className="text-muted-foreground mb-4">Agrega libros que quieras leer</p>
            <Button onClick={() => setIsAddOpen(true)} className="border-2 border-border">
              <Plus className="w-4 h-4 mr-2" />
              Agregar Primer Libro
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {books.map((book) => {
            const isOverdue = book.deadline && isBefore(new Date(book.deadline), startOfDay(new Date())) && book.status !== 'completed';
            
            return (
              <Card
                key={book.id}
                className="border-2 border-border cursor-pointer hover:bg-accent transition-colors"
                onClick={() => setSelectedBook(book)}
              >
                <CardContent className="p-4">
                  <div className="flex items-start gap-4">
                    <div className="w-16 h-20 border-2 border-border bg-secondary flex items-center justify-center shrink-0">
                      {book.cover_image ? (
                        <img src={book.cover_image} alt={book.title} className="w-full h-full object-cover" />
                      ) : (
                        <BookOpen className="w-6 h-6 text-muted-foreground" />
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="font-bold text-lg truncate">{book.title}</h3>
                      <Badge className={`${getStatusColor(book.status)} text-primary-foreground border-2 border-border mt-2`}>
                        {getStatusLabel(book.status)}
                      </Badge>
                      {book.deadline && (
                        <div className={`flex items-center gap-1 mt-2 text-sm ${isOverdue ? 'text-destructive' : 'text-muted-foreground'}`}>
                          <Calendar className="w-3 h-3" />
                          {format(new Date(book.deadline), "d 'de' MMM, yyyy", { locale: es })}
                        </div>
                      )}
                      {book.total_pages > 0 && (
                        <div className="text-sm text-muted-foreground mt-1">
                          {book.current_page}/{book.total_pages} páginas
                        </div>
                      )}
                    </div>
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