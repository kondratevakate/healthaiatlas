import { Link } from 'react-router-dom';
export function Destination({url,label}:{url:string;label:string}) {
  return url.startsWith('/') ? <Link to={url}>{label} →</Link> :
    <a href={url} target="_blank" rel="noopener noreferrer">{label} ↗</a>;
}
