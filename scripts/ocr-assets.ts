import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {resolve} from 'node:path';
import type {Plugin} from 'vite';
const files:Record<string,string>={
 'worker.min.js':'node_modules/tesseract.js/dist/worker.min.js',
 'tesseract-core-lstm.wasm.js':'node_modules/tesseract.js-core/tesseract-core-lstm.wasm.js',
 'tesseract-core-simd-lstm.wasm.js':'node_modules/tesseract.js-core/tesseract-core-simd-lstm.wasm.js',
 'tesseract-core-relaxedsimd-lstm.wasm.js':'node_modules/tesseract.js-core/tesseract-core-relaxedsimd-lstm.wasm.js',
 'eng.traineddata.gz':'node_modules/@tesseract.js-data/eng/4.0.0_best_int/eng.traineddata.gz',
 'kan.traineddata.gz':'node_modules/@tesseract.js-data/kan/4.0.0_best_int/kan.traineddata.gz',
};
// Change the runtime cache whenever any bundled engine or model changes.
export function ocrAssetRevision():string { const hash=createHash('sha256');for(const [name,path] of Object.entries(files)){hash.update(name);hash.update(readFileSync(resolve(path)));}return hash.digest('hex').slice(0,12); }
export function ocrAssets():Plugin {
 return {name:'local-ocr-assets',configureServer(server){server.middlewares.use((req,res,next)=>{const name=req.url?.split('?')[0].match(/^\/ocr\/([^/]+)$/)?.[1];if(!name || !Object.hasOwn(files,name))return next();try{const bytes=readFileSync(resolve(files[name]));res.setHeader('Content-Type',name.endsWith('.js')?'application/javascript':'application/octet-stream');res.end(bytes);}catch{res.statusCode=404;res.end();}});},generateBundle(){for(const [name,path] of Object.entries(files))this.emitFile({type:'asset',fileName:`ocr/${name}`,source:readFileSync(resolve(path))});}};
}
