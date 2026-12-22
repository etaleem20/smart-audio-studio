/* PCM WAV encoder: independent of the speech engine. */
(function(root){
 const rate=16000, maxBytes=256*1024*1024;
 function pcm(samples,sourceRate,speed=1){
  if(!samples?.length||!Number.isFinite(sourceRate)||sourceRate<=0)throw Error('Invalid audio');
  const step=sourceRate/rate*Math.max(.65,Math.min(1.5,speed)),n=Math.max(1,Math.round(samples.length/step));
  if(n*2>maxBytes)throw Error('Audio exceeds size limit');
  const bytes=new ArrayBuffer(n*2),v=new DataView(bytes);
  for(let i=0;i<n;i++){const x=Math.min(samples.length-1,i*step),j=Math.floor(x),f=x-j;let s=samples[j]*(1-f)+samples[Math.min(j+1,samples.length-1)]*f;
   if(!Number.isFinite(s))throw Error('Invalid generated sample');s=Math.max(-1,Math.min(1,s));v.setInt16(i*2,Math.round(s*(s<0?32768:32767)),true)}
  return bytes;
 }
 function header(size){
  if(!Number.isSafeInteger(size)||size<0||size%2||size>maxBytes)throw Error('Invalid WAV size');
  const b=new ArrayBuffer(44),v=new DataView(b);function str(i,x){for(let j=0;j<x.length;j++)v.setUint8(i+j,x.charCodeAt(j))}
  str(0,'RIFF');v.setUint32(4,size+36,true);str(8,'WAVE');str(12,'fmt ');v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);v.setUint32(24,rate,true);v.setUint32(28,rate*2,true);v.setUint16(32,2,true);v.setUint16(34,16,true);str(36,'data');v.setUint32(40,size,true);return b;
 }
 root.StudioWav={rate,maxBytes,pcm,header};if(typeof module!=='undefined')module.exports=root.StudioWav;
})(globalThis);
