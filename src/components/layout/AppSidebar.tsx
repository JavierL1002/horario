import { 
  Home, 
  FlaskConical, 
  BookOpen, 
  GraduationCap, 
  Languages, 
  ListTodo, 
  BarChart3,
  Timer
} from 'lucide-react';
import { NavLink } from '@/components/NavLink';
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarHeader,
  SidebarFooter,
} from '@/components/ui/sidebar';
import { GlobalPomodoroWidget } from '@/components/pomodoro/GlobalPomodoroWidget';

const menuItems = [
  { title: 'Inicio', url: '/', icon: Home },
  { title: 'Investigación', url: '/research', icon: FlaskConical },
  { title: 'Biblioteca', url: '/library', icon: BookOpen },
  { title: 'Universidad', url: '/university', icon: GraduationCap },
  { title: 'Inglés', url: '/english', icon: Languages },
  { title: 'Tareas', url: '/tasks', icon: ListTodo },
  { title: 'Estadísticas', url: '/stats', icon: BarChart3 },
];

export function AppSidebar() {
  return (
    <Sidebar className="border-r-2 border-border">
      <SidebarHeader className="border-b-2 border-border p-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 border-2 border-primary flex items-center justify-center">
            <Timer className="w-6 h-6" />
          </div>
          <div>
            <h1 className="font-bold text-lg tracking-tight">STUDY OS</h1>
            <p className="text-xs text-muted-foreground">Estudia e Investiga</p>
          </div>
        </div>
      </SidebarHeader>
      
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel className="text-xs font-bold uppercase tracking-wider px-4">
            Navegación
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {menuItems.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton asChild>
                    <NavLink 
                      to={item.url} 
                      end={item.url === '/'}
                      className="flex items-center gap-3 px-4 py-3 hover:bg-accent transition-colors"
                      activeClassName="bg-accent border-l-4 border-primary"
                    >
                      <item.icon className="w-5 h-5" />
                      <span className="font-medium">{item.title}</span>
                    </NavLink>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="border-t-2 border-border p-4">
        <GlobalPomodoroWidget />
      </SidebarFooter>
    </Sidebar>
  );
}
