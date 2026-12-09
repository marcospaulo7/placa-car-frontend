export async function POST(request:Request){
 const headers={'Cache-Control':'no-store'};
 try{
 if(!process.env.APP_BASE_URL||request.headers.get('origin')!==process.env.APP_BASE_URL)return Response.json({code:'FORBIDDEN'},{status:403,headers});
 const raw=await request.text();if(raw.length>4096)return Response.json({code:'INVALID_REQUEST'},{status:400,headers});
 const body=JSON.parse(raw);
 if(typeof body.orderId!=='string'||body.orderId.length!==36||typeof body.email!=='string'||body.email.length>254)return Response.json({code:'INVALID_REQUEST'},{status:400,headers});
 const base=process.env.SERVICE_URL;if(!base)throw Error();
 const response=await fetch(new URL('/api/v1/reports/recover',base),{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({orderId:body.orderId,email:body.email}),signal:AbortSignal.timeout(5000),cache:'no-store'});
 return Response.json(await response.json(),{status:response.status,headers});
 }catch{return Response.json({code:'UNAVAILABLE'},{status:503,headers});}
}
