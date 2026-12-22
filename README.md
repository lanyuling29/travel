# 2026 闽粤7天6晚纯享大环线

14 人家庭包车暖冬纯享版旅游攻略网页（纯静态前端应用，无需后端密钥即可构建部署）。

## 功能亮点
- **D1–D7 每日行程**：独立封面图、酒店/景点/餐饮节点缩略图与展开大图、一键展开/收起、一键高德地图导航、自动定位当天日期。
- **动态方案切换**：D1 晚《印象大红袍》方案 A / B 联动预算总价与行前清单；D6 支持「仅逛汕头市区 / 加上南澳岛环岛」切换。
- **沿途 7 城必吃榜**：涵盖建瓯、武夷山、泰宁、长汀、南靖土楼、潮州、汕头口碑老字号与必点菜，支持关键词搜索与导航。
- **交互式大环线地图**：点击任意站点查看里程、车程、参考气温、过夜酒店与当地配图。
- **预算与 AA 记账**：已修正司机补贴（¥1,720）并按公式实时计算成人与学生/儿童人均；支持记录实际花费并一键复制账单发微信群。
- **行前清单 & 通讯录**：进度条、自定义增删待办、可编辑司机与 3 家已订酒店信息（含一键拨号/复制地址）、长辈大字模式与打印/导出 PDF。

> 说明：清单勾选、AA 记账、通讯录补充信息均保存在用户各自手机浏览器的 `localStorage` 中，不依赖外部数据库，也无需配置 API Key。

---

## 通过 GitHub 部署到香港服务器

### 第一步：推送到公开 GitHub 仓库
在 AI Studio 中点击 **GitHub** 按钮，新建并连接一个 **Public（公开）** 仓库完成同步（仓库内不含任何密钥或私人信息，已包含全部 17 张本地配图）。

### 第二步：在服务器 SSH 中执行一键部署
将 `<你的仓库地址>` 替换为你的 GitHub 仓库 URL（例如 `https://github.com/你的用户名/仓库名.git`）：

```bash
git clone <你的仓库地址> /opt/minyue2026 && cd /opt/minyue2026 && bash deploy.sh
```

如果脚本提示找不到 Nginx 目录，可先查一下现有网站路径再手动传入：

```bash
grep -RhoE '^\s*root\s+[^;]+' /etc/nginx/sites-enabled /etc/nginx/conf.d /etc/nginx/nginx.conf 2>/dev/null
bash deploy.sh /你的实际网站目录
```

部署完成后即可通过 `http://35.215.148.218/2026travel.html` 访问。

### 第三步：以后改动后一键更新
```bash
cd /opt/minyue2026 && bash deploy.sh
```

### 建议顺手加上的 Nginx 优化
在对应的 `server { ... }` 配置块里加入：

```nginx
charset utf-8;
gzip on;
gzip_types text/plain text/css application/javascript application/json image/svg+xml;

location ~* \.(jpg|jpeg|png|js|css|webmanifest)$ {
    expires 30d;
    add_header Cache-Control "public, immutable";
}
```

保存后执行 `sudo nginx -t && sudo systemctl reload nginx`。
