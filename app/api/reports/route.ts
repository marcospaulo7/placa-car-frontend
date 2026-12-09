import {readSmallJson} from '../../../lib/server/request-body';
export async function POST(request:Request){
 const headers={'Cache-Control':'no-store','Referrer-Policy':'no-referrer','X-Robots-Tag':'noindex, nofollow'};
 try{
 const base=process.env.SERVICE_URL;if(!base)throw Error('UNAVAILABLE');
 const body=await readSmallJson(request);if(!body||typeof body.token!=='string'||!/^[A-Za-z0-9_-]{43}$/.test(body.token))return Response.json({code:'NOT_FOUND'},{status:404,headers});
 const response=await fetch(new URL('/api/v1/reports',base),{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({token:body.token}),cache:'no-store',redirect:'error',signal:AbortSignal.timeout(5000)});
 return Response.json(await response.json(),{status:response.status,headers});
 }catch{return Response.json({code:'UNAVAILABLE'},{status:503,headers});}
}
