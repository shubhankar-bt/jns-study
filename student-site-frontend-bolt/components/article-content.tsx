import {Fragment} from 'react';
// Plain text markup only: React escapes every text node, and links are HTTP(S) only.
function inline(line:string){return line.split(/(\*\*[^*]+\*\*|\*[^*]+\*|\[[^\]]+\]\(https?:\/\/[^\s)]+\))/g).map((part,i)=>{if(part.startsWith('**')&&part.endsWith('**'))return <strong key={i}>{part.slice(2,-2)}</strong>;if(part.startsWith('*')&&part.endsWith('*'))return <em key={i}>{part.slice(1,-1)}</em>;const link=part.match(/^\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)$/);if(link)return <a key={i} href={link[2]} rel="noopener noreferrer">{link[1]}</a>;return <Fragment key={i}>{part}</Fragment>});}
export function ArticleContent({content}:{content:string}) {
 const lines=content.split(/\r?\n/);const blocks:React.ReactNode[]=[];
 for(let i=0;i<lines.length;i++){const line=lines[i];if(!line.trim())continue;
 if(/^#{1,3} /.test(line)){blocks.push(line.startsWith('### ')?<h3 key={i}>{inline(line.slice(4))}</h3>:<h2 key={i}>{inline(line.replace(/^#{1,2} /,''))}</h2>);continue;}
 if(/^(- |\d+\. )/.test(line)){const start=i;const ordered=/^\d+\. /.test(line);const pattern=ordered?/^\d+\. /:/^- /;const items=[];while(i<lines.length&&pattern.test(lines[i])){items.push(<li key={i}>{inline(lines[i].replace(pattern,''))}</li>);i++;}i--;blocks.push(ordered?<ol key={start}>{items}</ol>:<ul key={start}>{items}</ul>);continue;}
 if(line.startsWith('> ')){blocks.push(<blockquote key={i}>{inline(line.slice(2))}</blockquote>);continue;}
 if(line.startsWith('|')&&/^\|[\s:|-]+\|$/.test(lines[i+1]??'')){const start=i;const cells=(s:string)=>s.slice(1).replace(/\|$/,'').split('|');const headers=cells(line);const rows=[];i+=2;while(i<lines.length&&lines[i].startsWith('|')){rows.push(<tr key={i}>{cells(lines[i]).map((c,j)=><td key={j}>{inline(c.trim())}</td>)}</tr>);i++;}i--;blocks.push(<div className="article-table-scroll" key={start}><table><thead><tr>{headers.map((c,j)=><th key={j}>{inline(c.trim())}</th>)}</tr></thead><tbody>{rows}</tbody></table></div>);continue;}
 blocks.push(<p key={i}>{inline(line)}</p>);
 }return <div className="article-content actual-content" lang={/[\u0980-\u09FF]/.test(content)?"bn":undefined}>{blocks}</div>;
}
