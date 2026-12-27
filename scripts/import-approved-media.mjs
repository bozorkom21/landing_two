// Local import only: place lawfully reusable original assets in a directory,
// then explicitly declare each approved filename and its SHA-256 in a JSON file.
// This tool performs no remote downloads and does not transfer protected data.
import { readFile,mkdir,writeFile,realpath,lstat } from "node:fs/promises";
import path from "node:path";
import { createHash } from "node:crypto";
const [dir,allowlist]=process.argv.slice(2);
if(!dir||!allowlist)throw Error("Usage: node scripts/import-approved-media.mjs <local-media-dir> <approval.json>");
const source=await realpath(dir);
const manifest=JSON.parse(await readFile("src/features/recovered/data/asset-inventory.json","utf8"));
const known=new Set(manifest.assets.filter(a=>a.type==="image").map(a=>a.sourcePath.split("/").at(-1)));
const approval=JSON.parse(await readFile(allowlist,"utf8"));
const approved={};
const target=path.resolve("public/recovery-media");await mkdir(target,{recursive:true});
for(const item of approval){
  const {file,sha256,width,height,permission}=item;
  if(!known.has(file)||!/^[a-zA-Z0-9_.-]+\.(webp|png|jpg|jpeg)$/i.test(file)||typeof permission!=="string"||permission.trim().length<8||!Number.isInteger(width)||!Number.isInteger(height)||width<1||height<1)throw Error("Invalid approval entry: "+file);
  const input=path.join(source,file),stat=await lstat(input);
  if(!stat.isFile()||stat.isSymbolicLink()||stat.size>20*1024*1024)throw Error("Unsafe input: "+file);
  const data=await readFile(input);
  if(createHash("sha256").update(data).digest("hex")!==sha256)throw Error("Hash mismatch: "+file);
  const out=path.join(target,file);
  await writeFile(out,data,{flag:"wx"});
  approved[file]={path:"/recovery-media/"+file,width,height};
}
await writeFile("src/features/recovered/data/approved-media.json",JSON.stringify(approved,null,2)+"\n");
console.log("Imported "+Object.keys(approved).length+" explicitly approved image files.");
