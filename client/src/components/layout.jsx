import { NavLink, Outlet } from 'react-router-dom';
import { Layers3, LayoutDashboard, Folder, Rocket, LogOut } from 'lucide-react';
import { useAuth } from '../lib/auth';
import { Button } from './ui/button';
export function Layout() {
  const {user,logout}=useAuth();
  return <div className="shell"><aside className="sidebar"><div className="brand"><div className="brand-mark"><Layers3 size={22}/></div><div><strong>DeployTrack</strong><span>Release workspace</span></div></div><nav className="nav"><NavLink to="/" end><LayoutDashboard size={18}/>Overview</NavLink><NavLink to="/projects"><Folder size={18}/>Projects</NavLink><NavLink to="/deployments"><Rocket size={18}/>Deployments</NavLink></nav><div className="account"><div className="avatar">{user?.name?.slice(0,1).toUpperCase()}</div><div className="min-w-0 flex-1"><strong className="block truncate text-sm">{user?.name}</strong><span className="block truncate text-xs text-muted">{user?.email}</span></div><Button variant="ghost" size="icon" aria-label="Sign out" onClick={logout}><LogOut size={17}/></Button></div></aside><main className="content"><Outlet/></main></div>;
}
