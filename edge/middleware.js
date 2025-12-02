// 运行在 Cloudflare Workers，语法与 Service Worker 一致
export default {
    async fetch(request, env, ctx) {
      const url = new URL(request.url);
  
      // 1. 边缘中间件逻辑示例：简单鉴权
      const cookie = request.headers.get('cookie') || '';
      const isLogin = cookie.includes('token=');
  
      // 2. 未登录且访问 /admin 则直接在边缘拦截
      if (url.pathname.startsWith('/admin') && !isLogin) {
        return new Response('Forbidden at Edge\n', { status: 403 });
      }
  
      // 3. 把「边缘计算结果」通过请求头带给源站
      const newHdr = new Headers(request.headers);
      newHdr.set('x-edge-authenticated', isLogin ? '1' : '0');
  
      // 4. 回源（你的 Node 服务器）
      //    在 wrangler.toml 里配置 upstream = "http://1.2.3.4:8080"
      return fetch(new Request(request, { headers: newHdr }));
    },
  };