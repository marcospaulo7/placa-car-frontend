import {cookies} from 'next/headers';
export async function POST(request:Request){
 const headers={'Cache-Control':'no-store'};
 try{
 if(!process.env.APP_BASE_URL||request.headers.get('origin')!==process.env.APP_BASE_URL)return Response.json({code:'FORBIDDEN'},{status:403,headers});
 const session=(await cookies()).get('placa_session')?.value;
 if(!session)return Response.json({code:'UNAUTHORIZED'},{status:401,headers});
 const body=await request.json();
 if(typeof body.orderId!=='string'||body.orderId.length!==36)return Response.json({code:'INVALID_REQUEST'},{status:400,headers});
 const base=process.env.SERVICE_URL;if(!base)throw Error();
 const response=await fetch(new URL('/api/v1/reports/recover',base),{method:'POST',headers:{'Content-Type':'application/json','x-placa-session':session},body:JSON.stringify({orderId:body.orderId}),signal:AbortSignal.timeout(15000),cache:'no-store'});
 return Response.json(await response.json(),{status:response.status,headers});
 }catch{return Response.json({code:'UNAVAILABLE'},{status:503,headers});}
}
