import {Client} from '../outputs/kiku-ai/node_modules/@gradio/client/dist/index.js';
import {readFile} from 'node:fs/promises';
import {homedir} from 'node:os';
import path from 'node:path';

const token=(await readFile(path.join(homedir(),'.cache/huggingface/token'),'utf8')).trim();
if(!process.env.HF_OWNER)throw new Error('Set HF_OWNER to your Hugging Face username.');
const client=await Client.connect(process.env.HF_OWNER+'/Score-Studio-API',{token});
try {
  const result=await client.predict('/youtube_import',['https://youtu.be/u10U7BHQQ2Y']);
  const [audio,metadata]=result.data;
  console.log(JSON.stringify({audio:!!audio,metadata:JSON.parse(metadata)}));
} finally {
  client.close();
}
