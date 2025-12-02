const http = require('http');
const PORT = process.env.PORT || 8080;

const server = http.createServer((req, res) => {
  // 读取边缘函数塞进来的头
  const edgeAuth = req.headers['x-edge-authenticated'] === '1';

  if (req.url === '/') {
    res.writeHead(200, { 'Content-Type': 'text/plain' });
    res.end(`Hello from Node! 边缘已鉴权：${edgeAuth}\n`);
    return;
  }

  if (req.url === '/admin') {
    // 边缘已经放过，这里不用再鉴权，直接给后台内容
    res.writeHead(200, { 'Content-Type': 'text/plain' });
    res.end('Admin Dashboard —— 只有边缘鉴权通过才会到这里\n');
    return;
  }

  res.writeHead(404);
  res.end('Not Found');
});

server.listen(PORT, () => {
  console.log(`Node server listening on ${PORT}`);
});