import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { api } from './api';
const Context = createContext(null);
export function AuthProvider({children}) {
  const [token,setToken] = useState(() => sessionStorage.getItem('deploytrack-token'));
  const [user,setUser] = useState(null);
  const [loading,setLoading] = useState(!!token);
  const logout = useCallback(() => { sessionStorage.removeItem('deploytrack-token'); setToken(null); setUser(null); setLoading(false); }, []);
  useEffect(() => {
    if (!token) return;
    let active = true;
    api('/auth/me',{token}).then(u => { if(active) setUser(u); }).catch(() => { if(active) logout(); }).finally(() => { if(active) setLoading(false); });
    return () => { active = false; };
  },[token,logout]);
  const request = useCallback(async (path, options) => {
    try { return await api(path,{...options,token}); }
    catch(e) { if(e.status===401) logout(); throw e; }
  },[token,logout]);
  async function authenticate(mode,body) {
    const data = await api('/auth/'+mode,{method:'POST',body});
    sessionStorage.setItem('deploytrack-token',data.token); setUser(data.user); setToken(data.token); setLoading(false);
  }
  return <Context.Provider value={{user,loading,logout,authenticate,request}}>{children}</Context.Provider>;
}
export const useAuth = () => useContext(Context);
