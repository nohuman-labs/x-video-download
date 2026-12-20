// 适用于“下载”按钮是 <button>、没有 href 的网站：临时拦截 a.click / window.open / fetch / XHR，
// 点击第一个下载按钮，只记录目标地址（主机和路径），不会真正开始下载。在结果页的浏览器控制台运行。
window.__cap=[];
const hp=s=>{try{const u=new URL(String(s),location.href);return u.host+u.pathname.slice(0,110)+(u.search?' [q:'+[...u.searchParams.keys()].join(',')+']':'')}catch(e){return 'x'}};
HTMLAnchorElement.prototype.click=function(){window.__cap.push('a.click '+hp(this.href)+' dl='+this.getAttribute('download'))};
window.open=(u)=>{window.__cap.push('open '+hp(u));return null};
window.fetch=(u)=>{window.__cap.push('fetch '+hp(typeof u==='string'?u:u.url));return Promise.reject(new Error('blocked'))};
XMLHttpRequest.prototype.open=function(m,u){window.__cap.push('xhr '+hp(u));throw new Error('blocked')};
[...document.querySelectorAll('button')].filter(b=>/^(Download|下载)$/.test(b.innerText.trim()))[0].click();
await new Promise(r=>setTimeout(r,2500));
JSON.stringify(window.__cap)
