import React from 'react';

export default function FileUpload({ onChange }) {
  return <input type="file" accept=".pdf,.png,.jpg" onChange={e => onChange && onChange(e.target.files)} />;
}
