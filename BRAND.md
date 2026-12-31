# Kgisora 网页标识

定稿保存在 `public/brand/`。默认使用不带 space 的带框字标。所有 SVG 均已转为路径，保留月白底，离线显示无需加载字体。

| 文件 | 用途 | PNG 尺寸 |
| --- | --- | --- |
| `kgisora.svg` | 页头主标，建议显示宽度 143 px，高度自适应 | 1180 × 404 |
| `kgisora-plain.svg` | 容器已有边框时使用 | 1180 × 404 |
| `kgisora-monogram.svg` | 方形头像、窄屏导航中的独立 K | 656 × 656 |
| `favicon.svg` | 标签页小图标，省略边框 | 128 × 128 |

各 SVG 均有同名 PNG。另有多尺寸 `favicon.ico`。主标和无框版比例相同，替换时可沿用原有尺寸。

## 网页引用

以下示例适用于与 `brand/` 同级的 HTML 文件，可在本地直接打开。使用本地服务器时，若站点根目录对应 `public/`，也可使用 `/brand/` 开头的路径。

```html
<link rel="icon" href="./brand/favicon.ico">
<link rel="icon" type="image/svg+xml" href="./brand/favicon.svg">
```

```html
<img src="./brand/kgisora.svg" width="143" height="49" alt="Kgisora">
```

主色为朱砂红 `#B44E42` 和松柏绿 `#397358`，底色为月白 `#EDF5FA`，边框为藏蓝 `#16283F`。
