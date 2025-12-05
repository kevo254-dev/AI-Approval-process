import React, { useState } from 'react';
import API from '../api';
import FileUpload from '../components/FileUpload';
import { useNavigate } from 'react-router-dom';

export default function PostJob(){
  const [title, setTitle] = useState(''); const [desc, setDesc] = useState(''); const [files, setFiles] = useState(null);
  const nav = useNavigate();
  async function submit(e){
    e.preventDefault();
    try{
      const r = await API.post('/jobs', { title, description: desc });
      alert('Job created'); nav('/dashboard');
    } catch(err){ alert('Error'); }
  }
  return (<div style={{padding:24}}><form onSubmit={submit}><input placeholder="Title" value={title} onChange={e=>setTitle(e.target.value)}/><br/><textarea placeholder="Desc" value={desc} onChange={e=>setDesc(e.target.value)}/><br/><FileUpload onChange={setFiles}/><br/><button>Post Job</button></form></div>);
}
