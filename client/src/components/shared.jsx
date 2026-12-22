import { useEffect, useRef, useState } from 'react';
import { AlertCircle, Box, Circle, CheckCircle2, Clock, LoaderCircle, XCircle, X } from 'lucide-react';
import { label } from '../lib/utils';
import { Button } from './ui/button';
export function Status({value}) {
  const Icon = {pending:Clock,in_progress:LoaderCircle,successful:CheckCircle2,failed:XCircle}[value] || Circle;
  return <span className={'status status-'+value}><Icon size={14}/>{label(value)}</span>;
}
export function Environment({value}) { return <span className="inline-flex items-center gap-2 text-slate-300 text-sm"><span className={'env-dot '+value}/>{label(value)}</span>; }
export function ErrorMessage({error}) { return error && <div role="alert" className="rounded-lg border border-red-800/60 bg-red-950/30 text-red-200 p-3 flex items-start gap-2 text-sm"><AlertCircle size={17} className="shrink-0 mt-0.5"/>{error}</div>; }
export function Empty({title,description,action}) { return <div className="py-14 px-5 text-center flex flex-col items-center gap-3"><Box className="text-muted" size={30}/><h3 className="font-semibold">{title}</h3><p className="text-muted text-sm max-w-sm">{description}</p>{action}</div>; }
export function Loading() { return <div className="p-8 text-muted flex gap-2 items-center"><LoaderCircle size={18} className="animate-spin"/>Loading…</div>; }
export function Modal({title,onClose,children}) {
  const ref = useRef(null);
  useEffect(() => { const d=ref.current; d.showModal(); return () => d.close(); },[]);
  return <dialog ref={ref} onCancel={e=>{e.preventDefault();onClose();}} className="modal"><div className="flex items-center justify-between border-b border-line p-5"><h2 className="font-semibold text-lg">{title}</h2><Button variant="ghost" size="icon" onClick={onClose} aria-label="Close"><X size={18}/></Button></div><div className="p-5">{children}</div></dialog>;
}
export function Field({label: name,children}) { return <label className="grid gap-1.5 text-sm font-medium text-slate-200">{name}{children}</label>; }
export function useResource(load,deps=[]) {
  const [data,setData]=useState(null),[error,setError]=useState(''),[loading,setLoading]=useState(true),[revision,setRevision]=useState(0);
  useEffect(()=>{let active=true;setLoading(true);setError('');load().then(d=>{if(active)setData(d);}).catch(e=>{if(active)setError(e.message);}).finally(()=>{if(active)setLoading(false);});return()=>{active=false;};},[...deps,revision]);
  return {data,error,loading,reload:()=>setRevision(v=>v+1)};
}
