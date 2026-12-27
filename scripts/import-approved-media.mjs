// Local import only. An explicit permission statement and a matching SHA-256
// are required for each inventoried image or video. Never downloads raw media.
import {readFile,mkdir,writeFile,realpath,lstat} from "node:fs/promises";
import path from "node:path";
import {createHash} from "node:crypto";
const [dir,allowlist]=process.argv.slice(2);
if(!dir||!allowlist)throw Error("Usage: node scripts/import-approved-media.mjs <local-media-dir> <approval.json>");
const source=await realpath(dir);
const manifest=JSON.parse(await readFile("src/features/recovered/data/asset-inventory.json","utf8"));
const known=new Map(manifest.assets.map(a=>[a.sourcePath.split("/").at(-1),a.type]));
const approval=JSON.parse(await readFile(allowlist,"utf8"));
if(!Array.isArray(approval))throw Error("Approval file must be an array");
const manifestPath="src/features/recovered/data/approved-media.json";
const approved=JSON.parse(await readFile(manifestPath,"utf8"));
const target=path.resolve("public/recovery-media");await mkdir(target,{recursive:true});
if(await realpath(target)!==target)throw Error("Unsafe destination");
const digest=data=>createHash("sha256").update(data).digest("hex");
for(const item of approval){
  const {file,sha256,width,height,permission}=item,type=known.get(file);
  if(!type||!/^[a-zA-Z0-9_.-]+\.(webp|png|jpg|jpeg|mp4)$/i.test(file)||typeof permission!=="string"||permission.trim().length<8||!Number.isInteger(width)||!Number.isInteger(height)||width<1||height<1||!(/^[0-9a-f]{64}$/i.test(sha256)))throw Error("Invalid approval entry");
  if((type==="video")!==file.toLowerCase().endsWith(".mp4"))throw Error("Asset type mismatch");
  const input=path.join(source,file),stat=await lstat(input);
  if(!stat.isFile()||stat.isSymbolicLink()||stat.size>(type==="video"?80:20)*1024*1024)throw Error("Unsafe input: "+file);
  const data=await readFile(input);
  if(digest(data)!==sha256.toLowerCase())throw Error("Hash mismatch: "+file);
  const out=path.join(target,file);
  try{await writeFile(out,data,{flag:"wx"})}catch(e){if(e.code!=="EEXIST")throw e;const s=await lstat(out);if(!s.isFile()||s.isSymbolicLink()||digest(await readFile(out))!==digest(data))throw Error("Existing destination differs: "+file)}
  approved[file]={path:"/recovery-media/"+file,width,height,type};
}
await writeFile(manifestPath,JSON.stringify(approved,null,2)+"\n");
console.log("Approved asset manifest now contains "+Object.keys(approved).length+" files.");
