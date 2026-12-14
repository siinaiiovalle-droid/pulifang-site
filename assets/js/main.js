/* 铺立方站点交互：移动端菜单、FAQ 折叠、轻动画 */
(function () {
  'use strict';

  // 移动端菜单
  var toggle = document.querySelector('.menu-toggle');
  var links = document.querySelector('.nav-links');
  if (toggle && links) {
    toggle.addEventListener('click', function () {
      links.classList.toggle('open');
      toggle.setAttribute('aria-expanded', links.classList.contains('open') ? 'true' : 'false');
    });
    links.addEventListener('click', function (e) {
      if (e.target.tagName === 'A') links.classList.remove('open');
    });
  }

  // FAQ 折叠
  document.querySelectorAll('.faq-q').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var item = btn.closest('.faq-item');
      var isOpen = item.classList.contains('open');
      document.querySelectorAll('.faq-item.open').forEach(function (it) {
        it.classList.remove('open');
        it.querySelector('.faq-q').setAttribute('aria-expanded', 'false');
      });
      if (!isOpen) {
        item.classList.add('open');
        btn.setAttribute('aria-expanded', 'true');
      }
    });
  });

  // 滚动进入动画（简洁 fade-up）
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.style.opacity = '1';
          entry.target.style.transform = 'translateY(0)';
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.08 });
    document.querySelectorAll('.value-card, .biz-card, .step-card, .model-card, .tl-item').forEach(function (el, i) {
      el.style.opacity = '0';
      el.style.transform = 'translateY(14px)';
      el.style.transition = 'opacity .5s ease ' + (i % 6 * 0.04) + 's, transform .5s ease ' + (i % 6 * 0.04) + 's';
      io.observe(el);
    });
  }

  // 图片预取：慢网络下浏览器自带的懒加载距离太短，用户滚到时图还没到。
  // 提前 2500px 就把图片切成 eager，让下载和滚动同时进行。
  if ('IntersectionObserver' in window) {
    var pre = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var img = entry.target.tagName === 'IMG' ? entry.target : entry.target.querySelector('img');
        if (img) img.loading = 'eager';
        pre.unobserve(entry.target);
      });
    }, { rootMargin: '2500px 0px' });
    document.querySelectorAll('picture').forEach(function (el) { pre.observe(el); });
  }

  // Service Worker：接管静态资源缓存，回访时图片/CSS/JS 直接本地命中。
  // 用当前脚本自身的地址推导站点前缀，根目录与 business/ 子目录都能正确注册。
  // 注意：document.currentScript 只在脚本同步执行时可用，必须在 IIFE 里先抓住。
  var selfScript = document.currentScript;
  if ('serviceWorker' in navigator && selfScript) {
    var swBase = selfScript.src.replace(/assets\/js\/main\.js.*$/, '');
    window.addEventListener('load', function () {
      navigator.serviceWorker.register(swBase + 'sw.js').catch(function () {});
    });
  }

  // 演示表单：仅本地反馈，不提交
  var form = document.getElementById('demo-form');
  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var msg = document.getElementById('form-msg');
      if (msg) {
        msg.textContent = '已收到演示提交（本站为展示站点，正式上线后请接入真实接口）。';
        msg.classList.remove('hidden');
      }
      form.reset();
    });
  }
})();
