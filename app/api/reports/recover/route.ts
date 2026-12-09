import {isTrustedOrigin} from '../../../../lib/server/request-origin';
import {readSmallJson} from '../../../../lib/server/request-body';
export async function POST(request:Request){
 const headers={'Cache-Control':'no-store'};
 try{
 if(!isTrustedOrigin(request.headers.get('origin')))return Response.json({code:'FORBIDDEN'},{status:403,headers});
 const body=await readSmallJson(request);
 if(!body||typeof body.orderId!=='string'||body.orderId.length!==36||typeof body.email!=='string'||body.email.length>254)return Response.json({code:'INVALID_REQUEST'},{status:400,headers});
 const base=process.env.SERVICE_URL;if(!base)throw Error();
 const response=await fetch(new URL('/api/v1/reports/recover',base),{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({orderId:body.orderId,email:body.email}),signal:AbortSignal.timeout(5000),cache:'no-store',redirect:'error'});
 return Response.json(await response.json(),{status:response.status,headers});
 }catch{return Response.json({code:'UNAVAILABLE'},{status:503,headers});}
}
