import React, { useEffect, useState } from 'react';
import API from '../api';

export default function Dashboard(){
  const [jobs, setJobs] = useState([]);
  useEffect(()=>{ API.get('/jobs').then(r=>setJobs(r.data)).catch(()=>{}); }, []);
  return (<div style={{padding:24}}><h2>Jobs</h2>{jobs.map(j=> <div key={j._id} style={{border:'1px solid #eee',padding:8,margin:8}}>{j.title}</div>)}</div>);
}
