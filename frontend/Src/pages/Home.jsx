import React from 'react';
import { Link } from 'react-router-dom';

export default function Home(){ return (
  <div style={{padding:24}}>
    <h1>Instant Approval — Starter</h1>
    <p><Link to="/post-job">Post Job</Link> | <Link to="/login">Login</Link></p>
  </div>
); }
