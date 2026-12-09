export async function POST(request:Request){
 if(process.env.NODE_ENV==='production')return Response.json({code:'DEMO_DISABLED'},{status:404});
 try{
 const base=process.env.SERVICE_URL;
 if(!base)return Response.json({code:'SERVICE_UNAVAILABLE'},{status:503});
 const body=await request.text();
 if(body.length>4096)return Response.json({code:'INVALID_REQUEST'},{status:400});
 const response=await fetch(new URL('/api/demo',base),{method:'POST',headers:{'Content-Type':'application/json'},body,cache:'no-store',signal:AbortSignal.timeout(5000)});
 return Response.json(await response.json(),{status:response.status,headers:{'Cache-Control':'no-store'}});
 }catch{return Response.json({code:'SERVICE_UNAVAILABLE'},{status:503});}
}
