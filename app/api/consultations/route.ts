import {isTrustedOrigin} from '../../../lib/server/request-origin';
import {readSmallJson} from '../../../lib/server/request-body';
import {cookies} from 'next/headers';
import {randomBytes} from 'node:crypto';
export async function POST(request:Request){
 const headers={'Cache-Control':'no-store'};
 if(!process.env.SERVICE_URL)return Response.json({code:'SERVICE_UNAVAILABLE'},{status:503,headers});
 if(!isTrustedOrigin(request.headers.get('origin')))return Response.json({code:'FORBIDDEN'},{status:403,headers});
 const authorization=request.headers.get('authorization');
 if(authorization&&!/^Bearer [a-f0-9]{64}$/.test(authorization))return Response.json({code:'OWNER_ACCESS_REQUIRED'},{status:403,headers});
 try{
 const body=await readSmallJson(request);
 if(!body||typeof body.plate!=='string'||body.plate.length>12||typeof body.key!=='string'||!/^[A-Za-z0-9_-]{16,128}$/.test(body.key))return Response.json({code:'INVALID_REQUEST'},{status:400,headers});
 const jar=await cookies();
 let session=jar.get('placa_session')?.value;
 if(!session||!/^[A-Za-z0-9_-]{43}$/.test(session)){
 session=randomBytes(32).toString('base64url');
 jar.set('placa_session',session,{httpOnly:true,secure:process.env.NODE_ENV==='production',sameSite:'lax',path:'/',maxAge:86400});
 }
 const response=await fetch(new URL('/api/v1/consultations',process.env.SERVICE_URL),{method:'POST',headers:{'Content-Type':'application/json','x-placa-session':session,...(authorization?{Authorization:authorization}:{})},body:JSON.stringify({plate:body.plate,key:body.key}),signal:AbortSignal.timeout(45000),cache:'no-store',redirect:'error'});
 return Response.json(await response.json(),{status:response.status,headers});
 }catch{return Response.json({code:'SERVICE_UNAVAILABLE'},{status:503,headers});}
}
