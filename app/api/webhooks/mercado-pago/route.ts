export async function POST(request:Request){
 try{
 const base=process.env.SERVICE_URL;if(!base)return new Response(null,{status:503});
 const target=new URL('/api/v1/webhooks/mercado-pago',base);target.search=new URL(request.url).search;
 const response=await fetch(target,{method:'POST',headers:{'x-signature':request.headers.get('x-signature')||'','x-request-id':request.headers.get('x-request-id')||''},signal:AbortSignal.timeout(15000),cache:'no-store',redirect:'error'});
 return new Response(null,{status:response.status});
 }catch{return new Response(null,{status:503});}
}
