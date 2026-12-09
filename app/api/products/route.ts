export async function GET(){
 const headers={'Cache-Control':'no-store'};
 try{
 const base=process.env.SERVICE_URL;if(!base)throw Error();
 const response=await fetch(new URL('/api/v1/products',base),{cache:'no-store',redirect:'error',signal:AbortSignal.timeout(5000)});
 return Response.json(await response.json(),{status:response.status,headers});
 }catch{return Response.json({code:'UNAVAILABLE'},{status:503,headers});}
}
