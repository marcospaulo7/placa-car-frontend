import {isTrustedOrigin} from '../../../lib/server/request-origin';
import {readSmallBody} from '../../../lib/server/request-body';
import {cookies} from 'next/headers';
export async function POST(request:Request){
 const headers={'Cache-Control':'no-store'};
 try{
 const session=(await cookies()).get('placa_session')?.value;
 if(!session||!/^[A-Za-z0-9_-]{43}$/.test(session))return Response.json({code:'UNAUTHORIZED'},{status:401,headers});
 if(!isTrustedOrigin(request.headers.get('origin')))return Response.json({code:'FORBIDDEN'},{status:403,headers});
 const authorization=request.headers.get('authorization');
 if(authorization&&!/^Bearer [a-f0-9]{64}$/.test(authorization))return Response.json({code:'OWNER_ACCESS_REQUIRED'},{status:403,headers});
 const base=process.env.SERVICE_URL;if(!base)throw Error();
 const body=await readSmallBody(request);if(!body)return Response.json({code:'INVALID_ORDER'},{status:400,headers});
 const response=await fetch(new URL('/api/v1/orders',base),{method:'POST',headers:{'Content-Type':'application/json','x-placa-session':session,...(authorization?{Authorization:authorization}:{})},body,cache:'no-store',redirect:'error',signal:AbortSignal.timeout(15000)});
 return Response.json(await response.json(),{status:response.status,headers});
 }catch{return Response.json({code:'UNAVAILABLE'},{status:503,headers});}
}
