const http = require('http');
const PORT = process.env.PORT || 8080;

const server = http.createServer((req, res) => {
  // 读取边缘函数塞进来的头
  const edgeAuth = req.headers['x-edge-authenticated'] === '1';
  const xforwardedfor = req.headers['x-forwarded-for'] || '';
  if (req.url === '/') {
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
    res.end(`Hello from Node! autha - ${Date.now()}- ${xforwardedfor} -${edgeAuth}\n`);
    return;
  }

  if (req.url === '/admin') {
    // 边缘已经放过，这里不用再鉴权，直接给后台内容
    res.writeHead(200, { 'Content-Type': 'text/plain' });
    res.end('Admin Dashboard —— no auth\n');
    return;
  }

  res.writeHead(404);
  res.end('Not Found');
});

server.listen(PORT, () => {
  console.log(`Node server listening on ${PORT}`);
});