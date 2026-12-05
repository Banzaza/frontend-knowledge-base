# HTTP

## http 常见的状态码有哪些

HTTP 状态码由三位数字组成，分为五大类：

*   **1xx（信息性状态码）**：表示接收的请求正在处理。
    *   `100 Continue`：继续，客户端应继续其请求。
    *   `101 Switching Protocols`：切换协议，常见于 WebSocket 握手。
*   **2xx（成功状态码）**：表示请求正常处理完毕。
    *   `200 OK`：请求成功。
    *   `201 Created`：已创建，成功请求并创建了新的资源。
    *   `204 No Content`：无内容，服务器成功处理，但未返回任何内容。
    *   `206 Partial Content`：部分内容，用于断点续传或分片下载（配合 `Range` 头）。
*   **3xx（重定向状态码）**：需要进行附加操作以完成请求。
    *   `301 Moved Permanently`：永久重定向。
    *   `302 Found`：临时重定向。
    *   `304 Not Modified`：未修改，命中协商缓存，客户端可继续使用本地缓存。
    *   `307 Temporary Redirect`：临时重定向（保持原请求方法）。
    *   `308 Permanent Redirect`：永久重定向（保持原请求方法）。
*   **4xx（客户端错误状态码）**：服务器无法处理请求。
    *   `400 Bad Request`：请求报文存在语法错误。
    *   `401 Unauthorized`：未认证（需要身份验证）。
    *   `403 Forbidden`：服务器拒绝访问（已认证但无权限）。
    *   `404 Not Found`：服务器上无法找到请求的资源。
    *   `405 Method Not Allowed`：请求方法不被允许。
*   **5xx（服务器错误状态码）**：服务器处理请求出错。
    *   `500 Internal Server Error`：服务器内部错误。
    *   `502 Bad Gateway`：网关错误，作为网关或代理的服务器从上游服务器收到了无效响应。
    *   `503 Service Unavailable`：服务不可用（通常是服务器超载或停机维护）。
    *   `504 Gateway Timeout`：网关超时，未能及时从上游服务器收到响应。

## http 状态码中 301，302和307有什么区别

*   **301 Moved Permanently（永久重定向）**：
    *   表示请求的资源已被永久移动到新位置（`Location` 响应头）。
    *   浏览器会缓存重定向结果，搜索引擎（SEO）也会将旧地址的权重转移到新地址。
    *   **注意**：在早期规范和浏览器实现中，非 GET/HEAD 请求（如 POST）在收到 301 后，重定向时可能会被浏览器改为 GET 请求。
*   **302 Found（临时重定向）**：
    *   表示资源临时移动到了新位置，浏览器默认不会缓存该重定向，SEO 仍保留旧地址。
    *   **注意**：与 301 类似，历史原因导致很多浏览器在收到 302 后，会将原 POST 请求改为 GET 请求再重定向。
*   **307 Temporary Redirect（临时重定向，严格保持方法）**：
    *   HTTP/1.1 引入，语义与 302 相同（临时重定向），但**严格规定不允许改变原请求的方法和请求体**（例如原请求是 POST，重定向后必须依然是 POST）。

## http 状态码 502 和 504 有什么区别

两者都发生在反向代理或网关架构（如 Nginx 转发请求给后端服务）中，区别在于上游服务器的响应状态：

*   **502 Bad Gateway（错误网关）**：网关/代理服务器成功连接到了上游服务器，或者尝试连接时失败，但上游服务器返回了**无效的响应**（例如后端进程崩溃、端口未监听、返回了不符合 HTTP 规范的报文、连接被意外重置等）。
*   **504 Gateway Timeout（网关超时）**：网关/代理服务器向上游服务器发送了请求，但在**规定的超时时间内没有收到任何响应**（例如后端数据库查询极慢、接口死循环或阻塞，超过了 Nginx 的 `proxy_read_timeout` 时间）。

## 简述 http 的缓存机制

HTTP 缓存分为**强缓存**和**协商缓存**两类，均通过 HTTP 响应头控制：

1.  **强缓存（不发请求，直接读本地缓存）**：
    *   浏览器先检查本地缓存是否过期，未过期则直接使用（状态码 `200`，标注 `from memory cache` 或 `from disk cache`）。
    *   控制字段：
        *   `Expires`（HTTP/1.0）：绝对过期时间，受客户端本地时间影响。
        *   `Cache-Control`（HTTP/1.1，优先级高于 `Expires`）：常用 `max-age=秒数`（相对时间）、`no-cache`、`no-store`、`public`、`private` 等。
2.  **协商缓存（发请求向服务器确认资源是否更新）**：
    *   当强缓存失效（或设置了 `Cache-Control: no-cache`）时，浏览器携带缓存标识向服务器发起请求。
    *   若资源未变化，服务器返回 `304 Not Modified`（无响应体），浏览器读取本地缓存；若已变化，返回 `200 OK` 及最新资源。
    *   控制字段（成对出现）：
        *   `Last-Modified`（响应头） / `If-Modified-Since`（请求头）：基于文件最后修改时间（精度为秒）。
        *   `ETag`（响应头） / `If-None-Match`（请求头）：基于文件内容生成的唯一标识（优先级高于 `Last-Modified`）。

## http proxy 的原理是什么

HTTP 代理（Proxy）是位于客户端和目标服务器之间的中间服务器，分为**正向代理**和**反向代理**：

*   **普通 HTTP 代理**：客户端将完整的请求（包括目标 URL）发给代理服务器，代理服务器解析目标地址后，代替客户端向目标服务器发起请求，拿到响应后再转发回客户端。
*   **HTTPS 隧道代理（HTTP CONNECT）**：由于 HTTPS 是端到端加密的，代理服务器无法直接解析内容。客户端会先向代理发送 `CONNECT target_host:443 HTTP/1.1` 请求；代理与目标服务器建立 TCP 连接后，返回 `200 Connection Established`；之后代理仅作为透明的 TCP 隧道，透传客户端与目标服务器之间的加密流量。

## 随着 http2 的发展，前端性能优化中的哪些传统方案可以被替代

HTTP/2 引入了**多路复用**、**头部压缩**和**二进制分帧**，使得 HTTP/1.1 时代为了突破“并发连接数限制”和“减少请求数”而做的一些优化手段不再必要，甚至可能产生反效果：

1.  **域名分片（Domain Sharding）**：HTTP/1.1 下浏览器对同域名限制 6~8 个并发连接，因此常把静态资源分散到多个子域名。HTTP/2 单连接即可多路复用，域名分片反而会增加 DNS 解析和 TCP/TLS 握手开销。
2.  **雪碧图（CSS Sprites）与图标合并**：HTTP/2 请求开销极低，不再需要把小图拼成一张大图（合并反而会破坏单张图片的缓存粒度）。
3.  **资源内联（Inlining）**：如将小图片转为 Base64、把 CSS/JS 直接内联到 HTML 中。内联会增大 HTML 体积且无法独立缓存，HTTP/2 下独立请求反而更利于缓存。
4.  **过度合并 JS/CSS 文件**：虽然适度打包仍有压缩率优势，但不再需要把所有代码打包成一个巨大的 `bundle.js`，拆分成更细粒度的 Chunk 在 HTTP/2 下可以并行加载且缓存命中率更高。

## http2 与 http1.1 有什么改进

1.  **二进制分帧层（Binary Framing）**：HTTP/1.1 是纯文本协议，HTTP/2 将所有传输的信息分割为更小的二进制帧（Frame），解析更高效、不易出错。
2.  **多路复用（Multiplexing）**：在同一个 TCP 连接上可以同时并发发送和接收多个请求和响应（通过 Stream ID 区分并重组），彻底解决了 HTTP/1.1 的应用层队首阻塞问题。
3.  **头部压缩（HPACK）**：使用静态表、动态表和哈夫曼编码压缩 HTTP 头部，大幅减少重复请求头（如 Cookie、User-Agent）带来的流量开销。
4.  **服务端推送（Server Push）**：服务器可以在客户端请求 HTML 时，主动将关联的 CSS/JS 等资源推送给客户端（注：因实际收益有限且易浪费带宽，Chrome 等现代浏览器已逐步废弃该特性）。
5.  **请求优先级（Stream Prioritization）**：客户端可以为不同的流设置权重和依赖关系，让服务器优先返回关键资源（如 CSS、首屏 JS）。

## 什么是 Basic Auth 和 Digest Auth

两者都是 HTTP 协议内置的基于质询-响应（Challenge-Response）的身份认证机制：

*   **Basic Auth（基本认证）**：
    *   流程：客户端请求受保护资源 -> 服务器返回 `401 Unauthorized` 和 `WWW-Authenticate: Basic realm="..."` -> 客户端将 `username:password` 用 **Base64 编码**后，通过 `Authorization: Basic <base64>` 请求头发送给服务器。
    *   缺点：Base64 是可逆编码，等同于明文传输，**必须配合 HTTPS 使用**。
*   **Digest Auth（摘要认证）**：
    *   流程：服务器在 `401` 响应中返回一个随机字符串 `nonce` -> 客户端使用哈希算法（如 MD5/SHA-256）对用户名、密码、`nonce`、HTTP 方法、URI 等信息进行摘要计算，将结果通过 `Authorization: Digest ...` 发给服务器 -> 服务器用同样方式计算并比对。
    *   特点：避免了密码在网络中明文传输，且通过 `nonce` 一定程度上防止重放攻击，但仍不如 HTTPS + Token/Session 安全。

## gzip 的原理是什么，如何配置

*   **原理**：Gzip 基于 **DEFLATE** 算法，结合了 **LZ77 算法**（查找并替换重复出现的字符串为“距离+长度”指针）和 **哈夫曼编码（Huffman Coding）**（对出现频率高的字符分配更短的二进制编码，频率低的分配更长的编码），从而大幅减小文本类资源的体积。
*   **配置方式（以 Nginx 为例）**：
    ```nginx
    http {
        gzip on;                          # 开启 gzip
        gzip_min_length 1k;               # 小于 1k 的文件不压缩
        gzip_comp_level 5;                # 压缩级别 1-9（越高压缩率越大，越耗 CPU，通常 4-6 最佳）
        gzip_types text/plain text/css application/javascript application/json image/svg+xml; # 指定压缩的 MIME 类型
        gzip_vary on;                     # 添加 Vary: Accept-Encoding 响应头，利于代理缓存
    }
    ```
    *注：前端构建工具（如 Vite/Webpack）也可在打包时预生成 `.gz` 文件，配合 Nginx 的 `gzip_static on;` 直接返回静态压缩包，节省服务器实时压缩的 CPU 开销。*

## 可以对图片开启 gzip 压缩吗，为什么

**不建议（通常不应该）对 JPEG、PNG、WebP、GIF 等常规位图图片开启 Gzip 压缩。**

原因如下：
1.  **压缩收益极低甚至变大**：主流图片格式本身已经采用了高效的专用有损或无损压缩算法（如 JPEG 的离散余弦变换、PNG 内部本身就使用了 DEFLATE 算法）。对已压缩的数据再做 Gzip，几乎无法再减小体积，反而可能因为加上 Gzip 头部而导致文件变大。
2.  **白白消耗性能**：服务器压缩和浏览器解压都需要消耗额外的 CPU 资源和时间，得不偿失。
3.  **例外情况**：**SVG**（`image/svg+xml`）本质上是 XML 纯文本文件，**非常适合**开启 Gzip 压缩。

## http 的请求报文与响应报文的格式是什么

HTTP/1.1 报文由**起始行、头部字段、空行、报文主体**四部分组成（每行以 `\r\n` 结尾）：

*   **请求报文（Request）**：
    ```http
    GET /index.html HTTP/1.1              <-- 请求行：方法 + URL + 协议版本
    Host: www.example.com                 <-- 请求头（Key: Value）
    User-Agent: Mozilla/5.0
    Accept: text/html
                                          <-- 空行（CRLF，分隔头部与主体）
    (可选的请求体，如 POST 的 JSON/表单数据)  <-- 请求体
    ```
*   **响应报文（Response）**：
    ```http
    HTTP/1.1 200 OK                       <-- 状态行：协议版本 + 状态码 + 状态短语
    Content-Type: text/html; charset=utf-8 <-- 响应头
    Content-Length: 138
                                          <-- 空行（CRLF）
    <html><body>Hello World</body></html> <-- 响应体
    ```

## http 响应头中的 ETag 值是如何生成的

HTTP 规范并没有强制规定 ETag 的具体生成算法，只要能唯一标识资源的特定版本即可，不同服务器实现不同：

*   **Nginx**：默认由文件的**最后修改时间（mtime）的十六进制**和**文件大小（content-length）的十六进制**拼接而成，例如 `ETag: "5f3b8c10-2a4"`。
*   **Apache**：默认结合了文件的 `inode`、`mtime` 和 `size` 进行哈希或编码。
*   **Node.js（如 Express/Koa 的 `etag` 库）**：对于静态文件通常基于 `size` + `mtime`；对于动态生成的 Buffer/字符串，则会对内容计算 **SHA-1** 哈希并取 Base64。
*   **弱验证器与强验证器**：以 `W/` 开头（如 `W/"12345"`）表示弱 ETag（语义等价即可，不要求字节完全一致），否则为强 ETag（字节级完全一致）。

## 如果 http 响应头中 ETag 值改变了，是否意味着文件内容一定已经更改

**不一定。**

原因如下：
1.  **基于元数据的生成策略**：如 Nginx 默认使用 `mtime` + `size` 生成 ETag。如果执行了 `touch` 命令或重新保存了文件（内容完全没变），`mtime` 变了，ETag 就会改变。
2.  **集群部署差异**：在多台服务器组成的集群中，如果服务器使用 `inode`（如旧版 Apache）或各机器部署时间不同导致 `mtime` 不同，同一份文件在不同机器上生成的 ETag 也会不同。
3.  **内容编码变化**：同一份文件在开启 Gzip 与未开启 Gzip（或压缩级别改变）时，传输实体不同，ETag 也会改变。

## http 服务中静态文件的 Last-Modified 是根据什么生成的

是根据操作系统文件系统中该静态文件的**最后修改时间（`mtime`，Modification Time）**生成的，格式化为 GMT（格林威治标准时间）字符串，例如：`Last-Modified: Wed, 21 Oct 2025 07:28:00 GMT`。

## 既然 http 是无状态协议，那它是如何保持登录状态

HTTP 协议本身不保存上下文信息，工程上通常通过以下机制在无状态协议之上维持会话/登录状态：

1.  **Cookie + Session（服务端有状态）**：
    *   用户登录成功后，服务端在内存/Redis 中创建 Session 保存用户信息，并生成一个唯一的 `SessionID`。
    *   服务端通过 `Set-Cookie` 响应头将 `SessionID` 写入浏览器 Cookie。
    *   后续请求浏览器会自动携带该 Cookie，服务端据此查找对应的 Session 识别用户。
2.  **Token（如 JWT，服务端无状态）**：
    *   用户登录成功后，服务端使用密钥签发一个包含用户标识和过期时间的 Token（如 JWT）返回给前端。
    *   前端将其存储在 `localStorage`、`sessionStorage` 或 Cookie 中，每次请求通过请求头（如 `Authorization: Bearer <token>`）发送给服务端，服务端验证签名即可识别身份。

## https 是如何保证报文安全的

HTTPS = HTTP + TLS/SSL，它通过三大核心机制保证通信安全：

1.  **机密性（防窃听）**：使用**对称加密**（如 AES-GCM、ChaCha20）对传输的 HTTP 报文进行加密，即使数据被截获也无法解密。对称密钥则通过**非对称加密/密钥交换算法**（如 ECDHE、RSA）在 TLS 握手阶段安全协商得出。
2.  **完整性（防篡改）**：使用 **MAC（消息认证码）** 或 **AEAD（带关联数据的认证加密）** 对每条消息计算校验值，任何对密文的篡改都会导致校验失败并断开连接。
3.  **身份认证（防冒充/中间人攻击）**：通过**数字证书**和 **CA（证书颁发机构）信任链**验证服务器的真实身份，确保客户端连接的是目标服务器而非钓鱼/中间人服务器。

## 我们如何从 http 的报文中得知该服务使用的技术栈

可以通过查看 HTTP 响应头、Cookie 名称以及特定路径的响应特征来推断（出于安全考虑，生产环境通常会隐藏这些信息）：

*   **`Server` 响应头**：直接暴露 Web 服务器或反向代理软件及版本，如 `Server: nginx/1.18.0`、`Apache/2.4.41`、`cloudflare`。
*   **`X-Powered-By` 响应头**：常暴露后端语言或框架，如 `X-Powered-By: Express`、`PHP/8.1.0`、`ASP.NET`、`Next.js`。
*   **`Set-Cookie` 中的 Session 名称**：
    *   `JSESSIONID` -> Java (Tomcat/Spring)
    *   `PHPSESSID` -> PHP
    *   `ASP.NET_SessionId` -> .NET
    *   `connect.sid` -> Node.js (Express)
*   **特定响应头**：如 `X-AspNet-Version`、`X-Drupal-Cache`、`X-Runtime`（常见于 Ruby on Rails）。

## 在发送 http 请求报文时，Host 是必要的吗

*   **HTTP/1.1 中是必须的**：如果请求报文缺少 `Host` 头，服务器必须返回 `400 Bad Request`。原因是一个物理服务器（同一个 IP）上往往通过**虚拟主机（Virtual Host）**托管了多个不同域名的网站，服务器必须依靠 `Host` 头来判断客户端到底想访问哪个站点。
*   **HTTP/1.0 中不是必须的**。
*   **HTTP/2 和 HTTP/3 中**：由伪头部字段 `:authority` 替代（或兼容 `Host`）。

## http 响应头中如果 content-type 为 application/octet-stream，则代表什么意思

`application/octet-stream` 表示**未知的二进制流数据**（即通用的二进制文件）。

*   浏览器收到该 `Content-Type` 时，通常**不会尝试在页面内直接渲染预览**，而是会触发**文件下载**行为。
*   实际开发中，常配合 `Content-Disposition: attachment; filename="example.zip"` 响应头一起使用，以指定下载保存的默认文件名。

## http 向 https 做重定向应该使用哪个状态码

*   **301 Moved Permanently** 或 **308 Permanent Redirect**（永久重定向）：
    *   推荐用于长期全站 HTTPS 化，浏览器和搜索引擎会记住 HTTPS 地址。
    *   如果有非 GET 请求（如 API 的 POST 请求）可能误打到 HTTP，使用 **308** 可以确保重定向时请求方法和 Body 不丢失；普通网页访问使用 **301** 即可。
*   **更佳实践：配合 HSTS**：开启 `Strict-Transport-Security` 响应头后，浏览器在收到首次 HTTPS 响应后，后续访问该域名会直接在客户端内部触发 **307 Internal Redirect** 升级为 HTTPS，连第一次明文 HTTP 请求都省去了，彻底防止 SSL 剥离攻击。

## http 响应头中的 Date 与 Last-Modified 有什么不同，网站部署时需要注意什么

*   **区别**：
    *   `Date`：表示**当前 HTTP 响应报文生成并发送的时间**（服务器当前系统时间）。
    *   `Last-Modified`：表示**被请求的资源本身最后一次被修改的时间**。
*   **网站部署时需要注意什么**：
    1.  **服务器时钟同步（NTP）**：确保所有集群服务器的系统时间准确且同步，否则会导致 `Date`、`Expires` 和缓存有效期计算错乱。
    2.  **集群文件时间一致性**：多机部署时，如果各机器构建或解压时间不一致，会导致同一份静态文件的 `Last-Modified` 不同，进而引起协商缓存失效（反复返回 200 而非 304）。建议在构建阶段统一打包并保留文件时间戳，或优先依赖内容哈希（文件指纹 + 强缓存）。
    3.  **合理性校验**：`Last-Modified` 不应晚于 `Date`（否则部分代理或浏览器会认为时间异常而忽略缓存）。

## http 1.1 中的 keep-alive 有什么作用

HTTP/1.0 默认采用“短连接”，即每发起一个 HTTP 请求都要经历一次完整的 TCP 三次握手和四次挥手，开销极大。

HTTP/1.1 默认开启了 `Connection: keep-alive`（**持久连接 / 长连接**）：
*   允许客户端与服务器在**同一个 TCP 连接上顺序发送和接收多个 HTTP 请求/响应**，无需每次请求都重新建立和断开 TCP 连接。
*   显著减少了 TCP 握手、TLS 握手以及 TCP 慢启动带来的延迟，降低了服务器和客户端的 CPU 与内存开销。

## 当在浏览器中看到某资源使用了 http2 后，使用 curl 为什么看到的仍是 http 1.1

常见原因有以下几点：
1.  **curl 版本过低或未编译 HTTP/2 支持**：旧版 curl 未链接 `nghttp2` 库，无法支持 HTTP/2（可通过 `curl --version` 查看 `Features` 中是否包含 `HTTP2`）。
2.  **curl 默认策略或未指定参数**：部分环境下的 curl 默认使用 HTTP/1.1，需要显式加上 `--http2` 参数。
3.  **协议不是 HTTPS（缺少 ALPN 协商）**：浏览器只支持基于 HTTPS 的 HTTP/2（h2），通过 TLS 握手时的 **ALPN** 扩展自动协商升级；如果 curl 请求的是 `http://`（明文），大多数服务器不支持 `h2c`（明文 HTTP/2），因此会回退到 HTTP/1.1。
4.  **中间代理降级**：本地终端配置了仅支持 HTTP/1.1 的代理（如 `http_proxy` 环境变量）。

## 什么是队首阻塞，如何解决，原理如何

**队首阻塞（Head-of-Line Blocking，简称 HOL Blocking）**是指在队列中，如果排在最前面的数据包/请求因为某种原因被阻塞（如耗时过长或丢包），导致排在它后面的所有数据包/请求都无法被处理或交付。

它发生在两个层面：

1.  **HTTP/1.1 应用层队首阻塞**：
    *   **原因**：在同一个 TCP 连接上，HTTP/1.1 要求请求和响应必须按顺序一问一答（即使开启 Pipelining，响应也必须按顺序返回）。如果第一个请求响应很慢，后面的请求就必须干等。
    *   **解决**：HTTP/2 通过**二进制分帧**和**多路复用**解决。将每个请求/响应拆分为带 `Stream ID` 的帧，乱序并发传输，接收端再按 `Stream ID` 重组，互不阻塞。
2.  **TCP 传输层队首阻塞（HTTP/2 仍存在）**：
    *   **原因**：HTTP/2 底层仍基于单个 TCP 连接。TCP 是面向字节流的可靠传输协议，如果网络中丢失了某一个 TCP 数据包，操作系统内核必须等待该包重传成功，才能把后续已经到达的数据交给上层应用，导致同一条 TCP 连接上的所有 HTTP/2 流全部被阻塞。
    *   **解决**：**HTTP/3** 放弃 TCP，改用基于 **UDP 的 QUIC 协议**。QUIC 在传输层实现了多路复用，每个流（Stream）独立进行丢包检测和重传，某个流丢包不会阻塞其他流的交付。

## 简述你们前端项目中资源的缓存配置策略

现代前端项目（如 React/Vue SPA）通常采用**“HTML 协商缓存 + 静态资源（JS/CSS/图片）强缓存 + 文件内容哈希”**的组合策略：

1.  **入口文件（`index.html`）**：
    *   配置：`Cache-Control: no-cache`（或 `max-age=0, must-revalidate`），配合 `ETag` / `Last-Modified`。
    *   原因：HTML 文件名固定，必须每次向服务器确认是否有新版本发布，确保用户能及时拿到最新的资源引用。
2.  **带内容哈希的静态资源（如 `app.a1b2c3d4.js`、`style.9f8e7d.css`、图片/字体）**：
    *   配置：`Cache-Control: public, max-age=31536000, immutable`（强缓存 1 年）。
    *   原因：构建工具（Webpack/Vite）会根据文件内容生成 Hash 放在文件名中。只要文件内容不变，浏览器直接读本地缓存；一旦内容更新，文件名随之改变，HTML 会请求全新的 URL，天然避开旧缓存。
3.  **不带哈希的动态资源或配置文件（如 `config.json`、`favicon.ico`）**：
    *   配置：`Cache-Control: no-cache` 或较短的 `max-age`（如 5 分钟）。

## no-cache 与 no-store 的区别是什么

两者都用于 `Cache-Control` 响应头，但语义完全不同：

*   **`no-cache`**：**可以缓存**，但在使用本地缓存之前，**必须先向源服务器发起协商缓存验证**（携带 `If-None-Match` 或 `If-Modified-Since`）。如果服务器返回 `304`，则继续使用本地缓存；否则使用新响应。
*   **`no-store`**：**彻底禁止缓存**。浏览器和任何中间代理（如 CDN）都不得在磁盘或内存中存储该请求或响应的任何内容，每次都必须向服务器重新获取完整数据（常用于包含高度敏感信息的接口，如银行余额、个人隐私数据）。

## https 中如何保证证书是可信任的

HTTPS 依靠 **PKI（公钥基础设施）** 和 **CA 信任链**来验证证书的可信度，浏览器验证流程如下：

1.  **内置根证书**：操作系统和浏览器在出厂时，会预先内置一批全球公认权威 CA（根证书颁发机构）的**根证书**（包含根 CA 的公钥）。
2.  **验证数字签名（信任链回溯）**：服务器发来站点证书（及中间 CA 证书）。浏览器用上一级 CA 的公钥解密当前证书的**数字签名**，得到摘要 A；同时用相同的哈希算法对证书明文内容计算摘要 B。若 A == B，说明证书未被篡改且确实由该 CA 签发。此过程逐级向上验证，直到匹配到本机信任的**根证书**。
3.  **校验附加信息**：
    *   **域名匹配**：证书中的 `Subject Alternative Name (SAN)` 或 `CN` 是否与当前访问的域名一致。
    *   **有效期**：当前系统时间是否在证书的 `Not Before` 和 `Not After` 之间。
    *   **吊销状态**：通过 CRL 或 OCSP 检查证书是否已被吊销。

## CSP 是干什么用的了

**CSP（Content Security Policy，内容安全策略）**是一种额外的安全层，通过 HTTP 响应头 `Content-Security-Policy`（或 HTML `<meta>` 标签）配置，主要用于**检测和削弱特定类型的攻击，尤其是 XSS（跨站脚本攻击）和数据注入攻击**。

核心作用：
*   **限制资源加载来源**：通过白名单机制指定哪些域名的脚本（`script-src`）、样式（`style-src`）、图片（`img-src`）、接口（`connect-src`）允许被加载执行。
*   **禁止危险行为**：默认禁止执行内联脚本（如 `<script>...</script>`、`onclick="..."`）以及 `eval()` 等动态代码执行。
*   **防止点击劫持**：通过 `frame-ancestors` 指令限制页面是否允许被其他网站嵌入 `<iframe>`。
*   **违规上报**：支持通过 `report-uri` / `report-to` 将违规行为上报给服务器，便于安全监控。

## http2 中的首部压缩的实现原理是什么

HTTP/2 使用 **HPACK** 算法实现头部压缩，主要包含三个核心技术：

1.  **静态字典表（Static Table）**：协议预定义了 61 个最常见的头部字段（如 `:method: GET`、`:status: 200` 等），传输时只需发送对应的索引号（1~2 字节）即可。
2.  **动态字典表（Dynamic Table）**：客户端和服务器在当前连接中各自维护一份相同的动态表。首次发送自定义或不在静态表中的头部（如 `Cookie`、`Authorization`）时，将其存入动态表；后续请求再发送相同头部时，只需传输它在动态表中的索引号。
3.  **哈夫曼编码（Huffman Coding）**：对于不在字典表中的字符串值，使用静态哈夫曼编码表进行二进制压缩传输，进一步减小体积。

## http 请求头中的 X-Forwarded-For 代表什么意思

`X-Forwarded-For`（简称 XFF）是一个事实标准的 HTTP 请求头，用于**在经过多层代理（如 CDN、负载均衡、Nginx 反向代理）后，识别最原始客户端的真实 IP 地址**。

*   **格式**：`X-Forwarded-For: <client>, <proxy1>, <proxy2>`
*   **工作原理**：每经过一层代理，代理服务器会将上一跳的 IP 追加到该请求头的末尾。因此最左边通常是原始客户端 IP。
*   **安全注意**：该请求头很容易被客户端伪造，后端在获取真实 IP 时，只能信任受控代理（如自己的 Nginx）追加的字段，不可盲目轻信最左侧的值。

## base64 由哪64个字符构成

标准 Base64 编码使用以下 64 个可打印 ASCII 字符（索引 0 ~ 63）：

*   **26 个大写英文字母**：`A` - `Z`（0 ~ 25）
*   **26 个小写英文字母**：`a` - `z`（26 ~ 51）
*   **10 个阿拉伯数字**：`0` - `9`（52 ~ 61）
*   **2 个符号**：`+`（62）和 `/`（63）

*注：此外还使用 `=` 作为末尾的填充字符（Padding），当原始字节数不是 3 的倍数时补齐。*

## 关于 cors 的响应头有哪些

CORS（跨源资源共享）相关的核心响应头如下：

*   `Access-Control-Allow-Origin`：**必须**。指定允许跨域访问的源（如 `https://example.com` 或 `*`）。
*   `Access-Control-Allow-Methods`：预检请求（OPTIONS）响应中，指定允许的 HTTP 方法（如 `GET, POST, PUT, DELETE`）。
*   `Access-Control-Allow-Headers`：预检请求响应中，指定允许携带的自定义请求头（如 `Content-Type, Authorization`）。
*   `Access-Control-Allow-Credentials`：布尔值（`true`），表示是否允许浏览器在跨域请求中携带凭据（如 Cookie、HTTP 认证）。*注意：设为 `true` 时，`Allow-Origin` 不能为 `*`。*
*   `Access-Control-Expose-Headers`：指定除默认安全头外，哪些响应头可以暴露给前端 JS（如 `xhr.getResponseHeader()`）读取。
*   `Access-Control-Max-Age`：指定本次预检请求的结果能够被浏览器缓存的秒数，在此期间不再重复发送 OPTIONS 请求。

## 如何避免 CDN 为 PC 端缓存移动端页面

如果 PC 端和移动端共用同一个 URL，服务端通过 `User-Agent` 动态返回不同版本的 HTML，CDN 默认只按 URL 作为缓存 Key，就会导致“移动端用户先访问，CDN 缓存了移动页，后续 PC 用户也拿到移动页”的串页问题。

解决方案：
1.  **响应头添加 `Vary: User-Agent`**：告知 CDN 根据请求头中的 `User-Agent` 区分缓存（但 UA 种类繁多，容易导致 CDN 缓存命中率大幅下降）。
2.  **在 CDN 边缘节点配置设备类型识别**：现代 CDN（如阿里云、Cloudflare）支持根据 UA 将设备归一化为 `PC` / `Mobile` 两个标签，并将该标签加入**缓存 Key**，既避免串页又保证高命中率。
3.  **域名或路径分离（最彻底）**：PC 端用 `www.example.com`，移动端用 `m.example.com`，从 URL 层面彻底隔离缓存。
4.  **响应式设计**：PC 与移动端返回同一份 HTML，通过 CSS 媒体查询适配不同屏幕。

## 在 node 端如何向服务器上传文件

在 Node.js 中向远端服务器上传文件，通常使用 `multipart/form-data` 格式，结合流（Stream）避免大文件占满内存：

1.  **使用原生 `fetch` + `FormData`（Node 18+）**：
    ```js
    import fs from 'node:fs';

    const fileBlob = await fs.openAsBlob('./test.png');
    const formData = new FormData();
    formData.append('file', fileBlob, 'test.png');

    const res = await fetch('https://example.com/upload', {
      method: 'POST',
      body: formData,
    });
    ```
2.  **使用 `axios` + `form-data` 库（传统/流式大文件）**：
    ```js
    const fs = require('fs');
    const axios = require('axios');
    const FormData = require('form-data');

    const form = new FormData();
    form.append('file', fs.createReadStream('./test.png'));

    await axios.post('https://example.com/upload', form, {
      headers: form.getHeaders(), // 自动带上包含 boundary 的 Content-Type
    });
    ```

## 什么情况下会发送 OPTIONS 请求

在浏览器发起**跨域请求**时，如果该请求属于**非简单请求（Preflighted Request）**，浏览器会在正式请求前自动发送一个 `OPTIONS` 预检请求，询问服务器是否允许该跨域操作。

满足以下**任意一条**即会触发 `OPTIONS` 预检请求：
1.  **请求方法**不是 `GET`、`HEAD`、`POST` 之一（例如 `PUT`、`DELETE`、`PATCH`）。
2.  **请求头**包含了除 CORS 安全列表之外的自定义头部（例如 `Authorization`、`X-Requested-With`、`X-Custom-Header`）。
3.  **`Content-Type`** 的值不属于以下三种之一：
    *   `text/plain`
    *   `multipart/form-data`
    *   `application/x-www-form-urlencoded`
    *   *（因此常见的 `application/json` 跨域请求一定会触发 OPTIONS 预检）*
4.  请求中的 `XMLHttpRequestUpload` 对象注册了事件监听器（如上传进度监听），或请求中使用了 `ReadableStream` 对象。

## CORS 如果需要指定多个域名怎么办

HTTP 规范规定 `Access-Control-Allow-Origin` 响应头**只能包含一个具体的源（Origin）或者 `*`**，不支持用逗号分隔写多个域名。

**解决办法**：在服务端（或 Nginx）维护一个**域名白名单**，动态匹配请求头中的 `Origin`：
1.  服务端读取请求头 `Origin`。
2.  判断该 `Origin` 是否在允许的白名单数组中。
3.  如果在白名单内，则动态设置响应头：`Access-Control-Allow-Origin: <请求中的 Origin>`。
4.  **关键细节**：同时必须设置响应头 `Vary: Origin`，防止 CDN 或浏览器缓存了针对 A 域名的 CORS 响应并错误地返回给 B 域名。

## 既然 cors 配置可以做跨域控制，那可以防止 CSRF 攻击吗

**不能完全防止。**

原因如下：
1.  **CORS 只拦截响应，不阻止简单请求的发送**：CSRF 攻击的核心是诱导用户在已登录状态下向目标网站发送**写操作请求**（例如通过隐藏 `<form>` 提交 `POST` 表单，或 `<img>` 发起 `GET` 请求）。这类“简单请求”不会触发 OPTIONS 预检，浏览器会直接携带用户的 Cookie 将请求发给服务器并执行，即使浏览器事后因 CORS 策略拦截了响应，攻击也已经成功了。
2.  **预防 CSRF 的正确手段**：使用 **SameSite Cookie**、校验 **CSRF Token**、校验 **`Origin` / `Referer`** 请求头、以及使用 `application/json` 配合自定义请求头（强制触发预检）。

## http2 中 server push 与 websocket 有什么区别

| 维度 | HTTP/2 Server Push | WebSocket |
| :--- | :--- | :--- |
| **通信方向** | 单向（仅服务器向客户端推送静态资源） | **全双工双向通信**（客户端和服务端可随时互发消息） |
| **触发条件** | 必须依附于客户端发起的某个 HTTP 请求（如请求 HTML 时顺带推送 CSS） | 建立长连接后，服务端可随时主动推送，无需客户端先发请求 |
| **数据类型** | 面向 HTTP 资源（带完整 HTTP 头，可存入浏览器 HTTP 缓存） | 面向实时应用数据（文本/二进制帧，不走 HTTP 缓存） |
| **应用场景** | 减少页面加载 RTT（现已基本被 `103 Early Hints` 和 `<link rel="preload">` 替代） | 实时聊天、股票行情、在线协作、多人游戏 |

## 简述下 TLS 握手过程

以最经典的 **TLS 1.2（ECDHE 密钥交换）** 为例，需要 **2-RTT**（两次往返）：

1.  **ClientHello（客户端 -> 服务端）**：发送支持的 TLS 版本、密码套件列表、一个客户端随机数（`Client Random`）。
2.  **ServerHello + Certificate + ServerKeyExchange + ServerHelloDone（服务端 -> 客户端）**：
    *   选定 TLS 版本和密码套件，返回服务端随机数（`Server Random`）。
    *   发送服务器数字证书。
    *   发送服务端 ECDHE 公钥参数（带签名防篡改），并宣告阶段结束。
3.  **ClientKeyExchange + ChangeCipherSpec + Finished（客户端 -> 服务端）**：
    *   客户端验证证书合法性。
    *   生成客户端 ECDHE 公钥发给服务端；此时客户端已能通过双方 ECDHE 参数算出预主密钥（`Pre-Master Secret`），再结合两个随机数生成最终的**对称会话密钥**。
    *   发送 `ChangeCipherSpec` 通知后续通信开始加密，并发送加密的 `Finished` 报文供服务端验证。
4.  **ChangeCipherSpec + Finished（服务端 -> 客户端）**：
    *   服务端同样算出对称会话密钥，验证客户端的 `Finished`。
    *   返回 `ChangeCipherSpec` 和加密的 `Finished`。握手完成，开始加密传输 HTTP 数据。

*注：TLS 1.3 优化了流程，只需 **1-RTT**（会话复用时甚至可达 **0-RTT**）。*

## 简单介绍一下 RSA 算法

RSA 是一种经典的**非对称加密算法**（1977 年由 Rivest、Shamir、Adleman 提出），其安全性基于**大整数质因数分解的计算困难性**。

*   **核心原理**：
    1.  随机选择两个大素数 $p$ 和 $q$，计算乘积 $n = p \times q$，以及欧拉函数 $\phi(n) = (p-1)(q-1)$。
    2.  选择一个与 $\phi(n)$ 互质的整数 $e$ 作为公钥指数，构成**公钥 $(e, n)$**。
    3.  计算 $e$ 关于 $\phi(n)$ 的模反元素 $d$（满足 $e \times d \equiv 1 \pmod{\phi(n)}$），构成**私钥 $(d, n)$**。
*   **加解密**：
    *   加密：$c = m^e \bmod n$
    *   解密：$m = c^d \bmod n$
*   **特点与用途**：公钥公开，私钥保密。既可用于**加密**（公钥加密、私钥解密），也可用于**数字签名**（私钥签名、公钥验签）。但计算开销大，通常只用于握手阶段加密密钥或签名，不用于加密大量业务数据。

## https 层可以做哪些性能优化

1.  **升级到 TLS 1.3**：将完整握手从 2-RTT 缩短为 1-RTT，并支持 0-RTT 会话恢复。
2.  **开启会话复用（Session Resumption）**：使用 Session ID 或 Session Ticket，老用户重连时跳过完整非对称加密计算。
3.  **开启 OCSP Stapling（OCSP 装订）**：由服务器定期向 CA 获取证书状态并随握手一并下发，避免客户端额外发起 OCSP 网络请求。
4.  **使用 ECC（椭圆曲线）证书替代 RSA 证书**：在同等安全强度下，ECC 密钥更短（256 位 ECC $\approx$ 3072 位 RSA），签名和握手计算速度更快、证书体积更小。
5.  **开启硬件加速与优选加密套件**：使用支持 AES-NI 指令集的 CPU，优先选择 `ECDHE` + `AES-GCM` 或 `ChaCha20-Poly1305`（移动端无 AES-NI 时更快）。
6.  **开启 HSTS**：避免 HTTP 到 HTTPS 的重定向耗时。

## ECDHE 与 RSA 有何区别

两者在 TLS 中都可用于密钥交换，主要区别如下：

1.  **前向安全性（Forward Secrecy）**：
    *   **RSA 不具备前向安全性**：客户端用服务器公钥加密 `Pre-Master Secret` 发给服务端。一旦服务器私钥未来泄露，黑客可以解密之前截获的所有历史加密流量。
    *   **ECDHE 具备完美前向安全性（PFS）**：每次握手都会临时生成一对新的椭圆曲线公私钥（Ephemeral），握手结束后即销毁。即使服务器长期私钥泄露，历史流量也无法被解密。
2.  **性能与握手延迟**：
    *   ECDHE 密钥更短、计算更快；且支持 TLS 1.2 的 False Start 以及 TLS 1.3 的 1-RTT 握手（TLS 1.3 已彻底废除静态 RSA 密钥交换）。

## https 中证书的格式化信息有哪些

HTTPS 数字证书遵循 **X.509** 标准，包含以下核心字段：

*   **版本（Version）**与**序列号（Serial Number）**：证书版本号（通常 v3）及 CA 分配的唯一编号。
*   **签名算法（Signature Algorithm）**：CA 签发该证书所用的算法（如 `sha256WithRSAEncryption`）。
*   **颁发者（Issuer）**：签发该证书的 CA 机构信息。
*   **有效期（Validity）**：包含生效时间（`Not Before`）和过期时间（`Not After`）。
*   **主体（Subject）**：证书持有者信息（如组织名、通用名 CN）。
*   **主体公钥信息（Subject Public Key Info）**：服务器的公钥及对应的算法。
*   **扩展字段（Extensions）**：如 `SAN`（Subject Alternative Name，支持绑定的多个域名/泛域名）、密钥用途、CRL/OCSP 查询地址等。
*   **CA 数字签名（Signature Value）**：CA 用自己私钥对上述所有信息哈希后生成的签名。

## https 连接时如何保证证书没被废弃掉

在证书到期前，如果私钥泄露，CA 会将其吊销。客户端验证证书是否被废弃主要通过以下机制：

1.  **CRL（Certificate Revocation List，证书吊销列表）**：CA 定期发布一份包含所有已吊销证书序列号的黑名单文件，客户端下载并检查。缺点是文件可能很大，且有更新延迟。
2.  **OCSP（Online Certificate Status Protocol，在线证书状态协议）**：客户端向证书中指定的 CA OCSP 服务器发送实时查询请求，确认该证书状态。缺点是增加了握手延迟，且会向 CA 暴露用户访问记录。
3.  **OCSP Stapling（OCSP 装订）**：目前最推荐的方案。由 Web 服务器定期向 CA 获取带签名的 OCSP 响应，在 TLS 握手时直接附带发给客户端，既实时又无额外延迟和隐私问题。
4.  **浏览器内置黑名单**：如 Chrome 的 CRLSet、Firefox 的 OneCRL，针对高危吊销证书由浏览器直接推送更新。

## TLS1.3 相比 TLS1.2 有何不同

1.  **更快的握手速度**：
    *   完整握手从 **2-RTT 缩减为 1-RTT**（客户端在 `ClientHello` 中直接猜测并带上密钥交换参数 `key_share`）。
    *   支持 **0-RTT** 会话恢复（重连时首包即可携带加密的业务数据，但需注意防重放攻击）。
2.  **更高的安全性（精简密码套件）**：
    *   彻底移除了不安全的旧算法（如 RSA 静态密钥交换、CBC 模式、RC4、SHA-1、MD5、压缩等）。
    *   强制要求**前向安全性**（仅保留 ECDHE / DHE 密钥交换）和 **AEAD** 加密模式。
3.  **更多的握手消息被加密**：在 TLS 1.3 中，`ServerHello` 之后的所有握手消息（包括服务器证书）都会被加密传输，增强了隐私保护。

## 在 wireshark 中如何抓包 https/http2

HTTPS/HTTP2 流量是加密的，Wireshark 默认只能看到密文，需要配置密钥日志来解密：

1.  **配置环境变量导出 TLS 密钥**：
    *   在操作系统中设置环境变量 `SSLKEYLOGFILE`，指向一个本地文件路径（如 `/Users/me/sslkey.log`）。
    *   Chrome、Firefox 或 curl 在发起 HTTPS 请求时，会自动将每次会话的对称密钥写入该文件。
2.  **在 Wireshark 中加载密钥文件**：
    *   打开 Wireshark -> `Preferences`（首选项） -> `Protocols` -> `TLS`。
    *   在 `(Pre)-Master-Secret log filename` 中选择刚才的 `sslkey.log` 文件。
3.  **抓包与过滤**：
    *   重启浏览器并访问目标网站，Wireshark 即可实时解密 HTTPS 流量，并在过滤器中输入 `http2` 查看解密后的 HTTP/2 帧和头部信息。

## 在 TLS 层如何优化网站性能

*(注：此题与“https 层可以做哪些性能优化”高度重合，侧重传输与握手层总结如下)*

1.  **协议升级**：启用 **TLS 1.3**（1-RTT / 0-RTT）。
2.  **会话复用**：开启 **TLS Session Ticket** 与 **Session Cache**，多机部署时需同步 Ticket 加密密钥。
3.  **证书优化**：采用 **ECC 证书**（体积小、验签快），并配置完整的证书链（避免客户端自行下载中间证书）。
4.  **开启 OCSP Stapling**：消除客户端查询证书吊销状态的额外 RTT。
5.  **调整 TLS Record Size（动态记录大小）**：初始阶段使用较小的 TLS 记录块（如 1400 字节，适配单个 TCP MSS），避免首屏数据因等待凑齐 16KB 记录块而产生延迟；连接稳定后再调大以提升吞吐量。
6.  **开启 TCP Fast Open（TFO）** 配合 TLS 1.3 进一步压缩建连耗时。

## DV、OV、EV 类的证书有何区别

三者在**加密强度上完全相同**，区别仅在于 **CA 对申请者身份审核的严格程度**以及证书中展示的身份信息：

*   **DV（Domain Validated，域名型证书）**：
    *   **审核方式**：仅验证申请者对域名的所有权（如 DNS 解析记录或上传验证文件），几分钟即可自动签发（如 Let's Encrypt 免费证书）。
    *   **适用场景**：个人博客、测试环境、中小型网站。
*   **OV（Organization Validated，企业型证书）**：
    *   **审核方式**：除域名所有权外，CA 还会人工核验企业的营业执照、办公地址、电话等真实性。证书详情中会显示企业名称。
    *   **适用场景**：企业官网、政务网站、一般商业站点。
*   **EV（Extended Validation，增强型证书）**：
    *   **审核方式**：最高级别的严格人工审查（核验企业法律存在性、物理地址、授权人等），签发周期长、费用高。
    *   **适用场景**：银行、金融支付、大型电商等对信任度要求极高的平台。

## https 中是如何进行身份认证的

HTTPS 的身份认证主要针对**服务器身份**（防止中间人冒充），部分高安全场景也支持双向认证（mTLS）：

1.  **单向认证（常见）**：
    *   服务器在 TLS 握手时发送自己的**数字证书**。
    *   客户端通过内置的根 CA 证书逐级验证该证书的**数字签名**、**有效期**、**域名匹配度**和**吊销状态**，确认证书真实合法。
    *   服务器在握手阶段使用证书对应的**私钥**对握手参数进行签名，客户端用证书里的**公钥**验签成功，从而证明对方确实拥有该证书对应的私钥，完成身份认证。
2.  **双向认证（mTLS）**：
    *   服务端同样会要求客户端发送客户端证书，并验证其合法性，常见于金融接口、企业内网及微服务网格（Service Mesh）。

## http 状态码 401 和 403 有什么区别

*   **401 Unauthorized（未认证）**：表示客户端**没有提供有效的身份凭证**（如未登录、Token 缺失或已过期），服务器不知道“你是谁”。客户端重新登录后通常可以解决。
*   **403 Forbidden（禁止访问）**：表示服务器**已经识别了你的身份**（或不需要