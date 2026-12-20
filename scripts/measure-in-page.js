// 在下载工具的结果页，打开浏览器开发者工具的控制台运行。列出下载选项；如果链接带 ?token=（JWT），解码出其中的源文件地址；
// 再把最高一档的链接加载进 <video> 元素约 4 秒，读取尺寸、时长和已解码的音视频字节数（不下载整段视频）。
const links=[...document.querySelectorAll('a')].filter(a=>/download|下载|mp4|mp3|image|图片/i.test(a.innerText)&&a.href&&!a.href.includes(location.host+'/'));
const opts=links.map(a=>a.innerText.trim());
const top=links[0]; let host='',payload=null;
if(top){const u=new URL(top.href);host=u.host+u.pathname;const t=u.searchParams.get('token');if(t){try{payload=JSON.parse(atob(t.split('.')[1].replace(/-/g,'+').replace(/_/g,'/')));}catch(e){payload='decode-fail'}}}
let vid=null;
if(top){vid=await new Promise(r=>{const v=document.createElement('video');v.muted=true;v.preload='auto';v.src=top.href;v.onloadedmetadata=async()=>{try{await v.play()}catch(e){};setTimeout(()=>{r({w:v.videoWidth,h:v.videoHeight,dur:v.duration,audioDecodedBytes:v.webkitAudioDecodedByteCount,videoDecodedBytes:v.webkitVideoDecodedByteCount});v.pause();v.src=''},4000)};v.onerror=()=>r({err:v.error&&v.error.code});setTimeout(()=>r({timeout:true}),20000)})}
JSON.stringify({opts,host,payload:payload&&{filename:payload.filename,url:payload.url&&payload.url.split('?')[0]},vid})
