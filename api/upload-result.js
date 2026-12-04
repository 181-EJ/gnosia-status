import { put } from '@vercel/blob';
import { createHash } from 'node:crypto';
export default async function handler(req,res){
 const allowed=['https://181-ej.github.io','https://gnosia-status.vercel.app'];
 const origin=req.headers.origin;
 if(allowed.includes(origin))res.setHeader('Access-Control-Allow-Origin',origin);
 res.setHeader('Vary','Origin');
 res.setHeader('Access-Control-Allow-Methods','POST, OPTIONS');
 res.setHeader('Access-Control-Allow-Headers','Content-Type');
 if(req.method==='OPTIONS')return res.status(204).end();
 if(req.method!=='POST'||!allowed.includes(origin))return res.status(403).end();
 try{
 const b=typeof req.body==='string'?JSON.parse(req.body):req.body;
 if(typeof b?.png!=='string'||b.png.length>4000000||!/^[A-Za-z0-9+/=]+$/.test(b.png))return res.status(400).end();
 const png=Buffer.from(b.png,'base64');
 if(png.length<33||png.length>3000000||png.subarray(0,8).toString('hex')!=='89504e470d0a1a0a'||png.readUInt32BE(16)>2500||png.readUInt32BE(20)>2500)return res.status(400).end();
 const hash=createHash('sha256').update(png).digest('hex');
 const blob=await put('results/'+hash+'.png',png,{access:'public',contentType:'image/png',addRandomSuffix:false,allowOverwrite:true,cacheControlMaxAge:31536000});
 return res.status(200).json({image:blob.url});
 }catch{return res.status(503).json({error:'Image storage unavailable'});}
}
