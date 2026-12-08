import {appOrigin} from '@/lib/auth';
export const runtime='nodejs';

/** Cliente OAuth da extensão. Pede só quem é a pessoa, para a transcrição contar na cota dela. */
export function GET(){
 const origin=appOrigin();
 return Response.json({
  client_id:origin+'/oauth/partitura',client_name:'Orfeu Partitura',client_uri:origin,
  redirect_uris:[origin+'/auth/extension'],
  token_endpoint_auth_method:'none',grant_types:['authorization_code'],response_types:['code'],
  scope:'openid profile',
 },{headers:{'Cache-Control':'public, max-age=300'}});
}
