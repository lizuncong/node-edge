// 运行在 Cloudflare Workers，语法与 Service Worker 一致
export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);

    // 1. 边缘中间件逻辑示例：简单鉴权
    const cookie = request.headers.get("cookie") || "";
    const isLogin = cookie.includes("token=");

    // 2. 未登录且访问 /admin 则直接在边缘拦截
    if (url.pathname.startsWith("/admin") && !isLogin) {
      return new Response("Forbidden at Edge by lzc\n", { status: 403 });
    }

    // 3. 把「边缘计算结果」通过请求头带给源站
    const newHdr = new Headers(request.headers);
    newHdr.set("x-edge-authenticated", isLogin ? "1" : "0");

    // 4. 回源（你的 Node 服务器）
    //    在 wrangler.toml 里配置 upstream = "http://1.2.3.4:8080"
    // return fetch(new Request(request, { headers: newHdr }));

    // 4. 通过 Cloudflare Tunnel 回源到你本地 Node 服务
    //    env.UPSTREAM 形如 "https://xxx-yyy-zzz.trycloudflare.com"
    const upstreamBase = "https://designed-comp-iowa-packages.trycloudflare.com"
    const upstreamUrl = new URL(url.pathname + url.search, upstreamBase);

    const newRequest = new Request(upstreamUrl.toString(), {
      method: request.method,
      headers: newHdr,
      body: request.body,
      redirect: "follow",
    });

    const resp = await fetch(newRequest);
    // 克隆响应，并追加/修改头部
    const newResp = new Response(resp.body, {
      status : resp.status,
      statusText: resp.statusText,
      headers: new Headers(resp.headers),
    });
    newResp.headers.set("x-my-time", `${Date.now()}`);
    // 也可以一次性加多个：
    // newResp.headers.set("server-timing", "cfEdge;dur=1,cfOrigin;dur=88");

    return newResp;
  },
};
