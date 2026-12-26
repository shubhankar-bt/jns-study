import {PageIntro} from '@/components/site-shell';
export function InfoPage({title,description,children}:{title:string;description:string;children:React.ReactNode}){return <main className="container info-page"><PageIntro eyebrow="JNS STUDY BANGLA" title={title} description={description}/>{children}</main>}
export function InfoSection({title,children}:{title:string;children:React.ReactNode}){return <section><h2>{title}</h2>{children}</section>}
