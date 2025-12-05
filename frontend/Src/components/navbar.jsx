import React from 'react';
import { Link } from 'react-router-dom';

export default function Navbar(){
  return (
    <nav style={{display:'flex',gap:12,padding:12,background:'#fff',borderBottom:'1px solid #eee'}}>
      <Link to="/">Instant Approval</Link>
      <Link to="/post-job">Post Job</Link>
      <Link to="/dashboard">Dashboard</Link>
    </nav>
  );
}
