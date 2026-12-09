import type {MetadataRoute} from 'next';
export default function sitemap():MetadataRoute.Sitemap{
 if(process.env.PUBLIC_INDEXING_ENABLED!=='true')return [];
 try{
 const base=new URL(process.env.APP_BASE_URL||'');
 if(base.protocol!=='https:')return [];
 return [{url:new URL('/',base).href}];
 }catch{return [];}
}
