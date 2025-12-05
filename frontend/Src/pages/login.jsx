import React, { useState } from 'react';
import API from '../api';
import { useNavigate } from 'react-router-dom';

export default function Login(){
  const [email, setEmail] = useState(''); const [password, setPassword] = useState('');
  const nav = useNavigate();
  async function submit(e){ e.preventDefault(); try{ const r = await API.post('/auth/login', { email, password }); localStorage.setItem('token', r.data.token); nav('/dashboard'); } catch(err){ alert('Login failed'); } }
  return (<div style={{padding:24}}><form onSubmit={submit}><input placeholder="Email" value={email} onChange={e=>setEmail(e.target.value)} /><br/><input type="password" placeholder="Password" value={password} onChange={e=>setPassword(e.target.value)} /><br/><button>Login</button></form></div>);
}
