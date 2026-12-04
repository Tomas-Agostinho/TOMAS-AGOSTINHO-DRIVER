// Shared photo resolution for the home screen and profile.
function photoUrl(driver, api) {
  const photo = driver?.profilePhoto;
  const raw = typeof photo === 'string' ? photo : photo?.url || photo?.uri;
  if (!raw || typeof raw !== 'string') return '';
  const uri = raw.trim();
  if (!uri) return '';
  if (/^(https?:\/\/|data:image\/|file:\/\/|content:\/\/|blob:)/i.test(uri)) return uri;
  if (uri.startsWith('//')) return 'https:' + uri;
  if (/^[a-z][a-z0-9+.-]*:/i.test(uri)) return '';
  return api.replace(/\/$/, '') + '/' + uri.replace(/^\/+/, '');
}
function photoSource(uri, token, api) {
  if (!uri) return null;
  const source = {uri};
  // Never disclose the login token to an external image host.
  if (token && uri.startsWith(api.replace(/\/$/, '') + '/')) {
    source.headers = {Authorization: `Bearer ${token}`};
  }
  return source;
}
function imageDetails(base64) {
  if (base64.startsWith('/9j/')) return {mimeType:'image/jpeg',extension:'jpg'};
  if (base64.startsWith('iVBORw0KGgo')) return {mimeType:'image/png',extension:'png'};
  if (base64.startsWith('R0lGOD')) return {mimeType:'image/gif',extension:'gif'};
  // WEBP bytes start at offset 8, which is not a Base64 group boundary.
  const alphabet='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
  let bits=0,count=0,header='';
  for(const char of base64.slice(0,20)) {
    const value=alphabet.indexOf(char);
    if(value<0)break;
    bits=(bits<<6)|value;count+=6;
    if(count>=8){count-=8;header+=String.fromCharCode((bits>>count)&255)}
  }
  if (header.startsWith('RIFF') && header.slice(8,12)==='WEBP') return {mimeType:'image/webp',extension:'webp'};
  throw new Error('Selecione uma fotografia JPG, PNG, WebP ou GIF.');
}
function imageSize(base64) {
  return Math.floor(base64.length * 3 / 4) - (base64.endsWith('==') ? 2 : base64.endsWith('=') ? 1 : 0);
}
module.exports = {photoUrl,photoSource,imageDetails,imageSize};
