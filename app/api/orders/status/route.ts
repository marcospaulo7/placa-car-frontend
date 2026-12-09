import {isTrustedOrigin} from '../../../../lib/server/request-origin';
import {readSmallJson} from '../../../../lib/server/request-body';
import {cookies} from 'next/headers';
export async function POST(request:Request){
 const headers={'Cache-Control':'no-store'};
 try{
 if(!isTrustedOrigin(request.headers.get('origin')))return Response.json({code:'FORBIDDEN'},{status:403,headers});
 const session=(await cookies()).get('placa_session')?.value;
 if(!session||!/^[A-Za-z0-9_-]{43}$/.test(session))return Response.json({code:'UNAUTHORIZED'},{status:401,headers});
 const body=await readSmallJson(request);
 if(!body||typeof body.orderId!=='string'||body.orderId.length!==36)return Response.json({code:'INVALID_REQUEST'},{status:400,headers});
 if(!process.env.SERVICE_URL)throw Error();
 const response=await fetch(new URL('/api/v1/orders/status',process.env.SERVICE_URL),{method:'POST',headers:{'Content-Type':'application/json','x-placa-session':session},body:JSON.stringify({orderId:body.orderId}),cache:'no-store',redirect:'error',signal:AbortSignal.timeout(5000)});
 return Response.json(await response.json(),{status:response.status,headers});
 }catch{return Response.json({code:'UNAVAILABLE'},{status:503,headers});}
}
