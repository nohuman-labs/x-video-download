// ==UserScript==
// @name         X（推特）视频下载按钮
// @namespace    https://github.com/nohuman-labs/x-video-download
// @homepageURL  https://github.com/nohuman-labs/x-video-download
// @version      0.2.0
// @description  在 X（Twitter）带视频的推文下方加一个“下载视频”按钮，点开后从 5 个下载工具里任选一个。脚本自己不发网络请求，也不读取账号数据。
// @match        https://x.com/*
// @match        https://twitter.com/*
// @match        https://mobile.twitter.com/*
// @grant        none
// @run-at       document-idle
// @license      MIT
// ==/UserScript==

(function () {
  'use strict';

  const MARK = 'data-xvd';
  const VIDEO_SELECTOR = '[data-testid="videoPlayer"], video';
  const STATUS_PATH = /^\/([^/]+)\/status\/(\d+)/;

  // mode："open" = 工具能从自己的网址参数读取推文链接，直接打开即可；
  //       "copy" = 工具不支持这种网址，先把推文链接复制到剪贴板，用户打开后粘贴。
  const TOOLS = [
    { name: 'Twitee', mode: 'open', url: (t) => 'https://twitee.co/downloader/result?kind=video&variant=video&url=' + encodeURIComponent(t) },
    { name: 'TwitterXZ', mode: 'copy', url: () => 'https://twitterxz.com/' },
    { name: 'X-Twitter-Downloader', mode: 'copy', url: () => 'https://x-twitter-downloader.com/zh-CN' },
    { name: 'iiilab', mode: 'open', url: (t) => 'https://twitter.iiilab.com/?url=' + encodeURIComponent(t) },
    { name: 'SaveTwitter', mode: 'copy', url: () => 'https://savetwitter.net/zh-cn3' }
  ];

  function toStatusUrl(link) {
    const match = link ? (link.getAttribute('href') || '').match(STATUS_PATH) : null;
    return match ? 'https://x.com/' + match[1] + '/status/' + match[2] : null;
  }

  // 视频可能属于被引用的推文；X 没有给出被引用推文的链接，这种情况直接跳过。
  function statusUrlOf(article, video) {
    const quoteCard = video.closest('div[role="link"]');
    if (quoteCard && article.contains(quoteCard)) {
      return toStatusUrl(quoteCard.querySelector('a[href*="/status/"]'));
    }
    const time = article.querySelector('a[href*="/status/"] time');
    return toStatusUrl(time ? time.closest('a') : null);
  }

  let openMenu = null;
  function closeMenu() {
    if (openMenu) { openMenu.remove(); openMenu = null; }
  }

  async function copyText(text) {
    try { await navigator.clipboard.writeText(text); return true; } catch (e) { return false; }
  }

  function makeItem(tool, tweetUrl) {
    const item = document.createElement('button');
    item.type = 'button';
    item.textContent = tool.name + (tool.mode === 'open' ? '' : '（复制链接后打开，粘贴即可）');
    item.style.cssText = 'display:block;width:100%;text-align:left;padding:6px 12px;border:0;background:none;color:inherit;font-size:13px;cursor:pointer;white-space:nowrap';
    item.addEventListener('click', async (event) => {
      event.stopPropagation();
      if (tool.mode === 'copy') {
        const ok = await copyText(tweetUrl);
        if (!ok) window.prompt('请复制这条推文链接：', tweetUrl);
      }
      window.open(tool.url(tweetUrl), '_blank', 'noopener,noreferrer');
      closeMenu();
    });
    return item;
  }

  function showMenu(anchor, tweetUrl) {
    closeMenu();
    const menu = document.createElement('div');
    menu.setAttribute('role', 'menu');
    menu.style.cssText = 'position:absolute;z-index:9999;min-width:220px;padding:4px 0;border-radius:8px;background:#fff;color:#0f1419;box-shadow:0 2px 12px rgba(0,0,0,.25)';
    TOOLS.forEach((tool) => menu.appendChild(makeItem(tool, tweetUrl)));
    const rect = anchor.getBoundingClientRect();
    menu.style.left = (rect.left + window.scrollX) + 'px';
    menu.style.top = (rect.bottom + window.scrollY + 4) + 'px';
    document.body.appendChild(menu);
    openMenu = menu;
  }

  function makeButton(tweetUrl) {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = '下载视频';
    button.title = '选择一个下载工具';
    button.style.cssText = 'display:inline-flex;align-items:center;margin-left:12px;padding:2px 10px;border:0;border-radius:999px;font-size:13px;line-height:20px;color:#fff;background:#1d9bf0;white-space:nowrap;cursor:pointer;flex-shrink:0';
    button.addEventListener('click', (event) => {
      event.stopPropagation();
      event.preventDefault();
      if (openMenu) { closeMenu(); return; }
      showMenu(button, tweetUrl);
    });
    return button;
  }

  function enhance(article) {
    if (article.hasAttribute(MARK)) return;
    const video = article.querySelector(VIDEO_SELECTOR);
    if (!video) return;
    const tweetUrl = statusUrlOf(article, video);
    const actionBar = article.querySelector('[role="group"]');
    if (!tweetUrl || !actionBar) return;
    article.setAttribute(MARK, '1');
    actionBar.appendChild(makeButton(tweetUrl));
  }

  function scan() {
    document.querySelectorAll('article[data-testid="tweet"]').forEach(enhance);
  }

  document.addEventListener('click', closeMenu);
  document.addEventListener('keydown', (event) => { if (event.key === 'Escape') closeMenu(); });
  new MutationObserver(scan).observe(document.body, { childList: true, subtree: true });
  scan();
})();
