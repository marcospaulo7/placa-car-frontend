import type {MetadataRoute} from 'next';
export default function robots():MetadataRoute.Robots{
 const closed={rules:{userAgent:'*',disallow:'/'}};
 if(process.env.PUBLIC_INDEXING_ENABLED!=='true')return closed;
 try{
 const base=new URL(process.env.APP_BASE_URL||'');
 if(base.protocol!=='https:')return closed;
 return {rules:{userAgent:'*',allow:'/',disallow:['/api/','/report','/checkout','/demo']},sitemap:new URL('/sitemap.xml',base).href};
 }catch{return closed;}
}
