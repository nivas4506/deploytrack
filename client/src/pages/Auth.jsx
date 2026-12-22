import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Layers3, ArrowRight, GitBranch, ShieldCheck } from 'lucide-react';
import { useAuth } from '../lib/auth';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Field, ErrorMessage } from '../components/shared';
export function AuthPage({register=false}) {
  const {authenticate}=useAuth(),navigate=useNavigate();
  const [error,setError]=useState(''),[busy,setBusy]=useState(false);
  async function submit(e) {
    e.preventDefault();setError('');setBusy(true);
    try { await authenticate(register?'register':'login',Object.fromEntries(new FormData(e.currentTarget))); navigate('/',{replace:true}); } catch(e){setError(e.message);} finally{setBusy(false);}
  }
  return <div className="min-h-screen grid lg:grid-cols-[1fr_1fr]"><div className="hidden lg:flex flex-col justify-between p-12 bg-[#182520] relative overflow-hidden"><div className="flex items-center gap-3 font-bold text-xl"><Layers3 className="text-accent"/>DeployTrack</div><div className="max-w-lg"><div className="flex gap-2 mb-8"><span className="rounded border border-accent/30 bg-accent/10 px-3 py-1 text-accent text-sm">Release operations</span></div><h1 className="text-5xl leading-tight font-semibold tracking-tight">Know what shipped, and where.</h1><p className="text-lg text-muted mt-6">A single workspace for deployment records, release notes and operational visibility.</p><div className="grid gap-4 mt-10 text-sm text-slate-300"><span className="flex items-center gap-3"><GitBranch size={19} className="text-accent"/>Trace releases across environments</span><span className="flex items-center gap-3"><ShieldCheck size={19} className="text-accent"/>Keep a reliable deployment history</span></div></div><p className="text-muted text-sm">DeployTrack · Release management</p></div><div className="flex items-center justify-center p-6"><div className="w-full max-w-sm"><div className="lg:hidden flex items-center gap-2 text-accent mb-8"><Layers3/>DeployTrack</div><h2 className="text-3xl font-semibold tracking-tight">{register?'Create your workspace':'Welcome back'}</h2><p className="text-muted mt-2 text-sm">{register?'Start organizing your deployments.':'Sign in to manage your releases.'}</p><form className="grid gap-4 mt-8" onSubmit={submit}><ErrorMessage error={error}/>{register&&<Field label="Name"><Input name="name" required minLength={2} maxLength={80} autoComplete="name"/></Field>}<Field label="Email address"><Input name="email" type="email" required autoComplete="email"/></Field><Field label="Password"><Input name="password" type="password" required minLength={8} autoComplete={register?'new-password':'current-password'}/></Field><Button disabled={busy} type="submit">{busy?'Please wait…':register?'Create account':'Sign in'}<ArrowRight size={16}/></Button></form><p className="text-muted text-sm mt-6">{register?'Already have an account?':'New to DeployTrack?'} <Link className="text-accent font-medium" to={register?'/login':'/register'}>{register?'Sign in':'Create account'}</Link></p></div></div></div>;
}
