# 今日页面与接口接入

## 当前范围

- `src/app/(tabs)/index.tsx` 定义今日页面，负责页面状态、导航和区块编排。天气区（含温差提醒）、穿搭推荐、图表和弹层在 `src/components/today/` 下各自实现。
- iOS / Android / Web 统一使用 Expo Router Tabs 和 `SoftTabBar`，展示哑光胶囊导航，选中项为凹陷效果。
- 当前天气、城市查询和逐小时气温来自 Java 后端。
- 穿搭卡是示例内容，不声称读取了历史体感或调用推荐接口。
- “记录今日穿搭”可以编辑体感和备注，仅保存在当前页面组件的内存中；重载或页面卸载后清空，没有上传、拍照或长期存储。
- `home`（记录）与 `profile`（我的）统一为同风格的基础页面，记录页提供返回今日的入口；尚未接入历史记录和个人账户功能。

## 新拟态视觉规范

- 背景与表面统一为 `#e8edf2`，主文字 `#252d38`，少量深绿 `#155c47` 用于重点信息。
- `src/theme/today.ts` 集中定义颜色与双向光影：左上白色高光，右下蓝灰扩散阴影；输入框、温差胶囊、选中项使用内阴影。
- `SoftButton` 以 120ms 透明度过渡切换凸起/凹陷光影层，内容不位移，遵循系统减少动态效果设置。
- 天气图标采用 Ionicons 线性图标；穿搭缩略图复用本地卫衣图片，不新增图片服务。
- 今日编排为天气总览 → 记录入口 → 穿搭示例与体感反馈 → 24 小时横向曲线。没有添加无接口支持的七日预报、拍照识别或历史匹配入口。
- 原生 `boxShadow` 需要新架构；Android 外阴影支持 9+，内阴影支持 10+，更低版本保留文字、图标与状态色。

## 后端接入位置

`src/services/weather.ts` 中的 `weatherService` 请求后端并适配页面数据。

```ts
interface WeatherService {
  getTodayWeather(city: City, signal?: AbortSignal): Promise<TodayWeather>;
  getHourlyWeather(city: City, signal?: AbortSignal): Promise<HourlyForecast>;
  searchCities(query: string, signal?: AbortSignal): Promise<City[]>;
}
```

当前天气使用 `/api/weather`，逐小时天气使用 `/api/weather/hourly`，两者按经纬度查询。城市搜索使用 `/api/cities`。

接入时，将后端响应转换成 `src/types/weather.ts` 中的视图模型：

| 字段 | 页面用途 / 单位 |
| --- | --- |
| `city.id`, `city.name`, `city.region` | 后端真实城市标识、展示名称、省份 / 地区；默认城市标识也需替换 |
| `date` | 城市当天日期，`YYYY-MM-DD` |
| `condition`, `conditionLabel` | `sunny` / `cloudy` / `rainy` 及中文天气文案 |
| `temperature`, `feelsLike`, `high`, `low` | 摄氏度 |
| `humidity`, `precipitationProbability` | 0–100 的百分比数值 |
| `windSpeed` | km/h；后端如果提供 m/s，需要乘以 3.6 |
| 逐小时气温 | 独立请求返回 24 个点，`time` 为城市当地时间，`temperature` 为摄氏度或缺测值 `null` |

曲线支持横向滚动，缺测时会断开。逐小时请求失败可在该区块重试，顶部天气可以继续显示。

搜索查询有 250ms 防抖，输入变化、切换城市及关闭弹层时会取消旧请求。真实实现请把 `signal` 传入 `fetch`，检查 HTTP 状态并转换响应；不要吞掉错误后返回示例天气。错误由界面展示重试入口。

## 图片资产

使用内置 ImageGen 生成，已缩至不超过 512px 长边，随项目本地打包，不依赖外部图片服务。

| 文件 | 最终提示词概要 |
| --- | --- |
| `assets/images/outfits/sweatshirt.png` | 米白圆领卫衣完整正面产品照，浅粉背景，柔和光线，无人物、文字、Logo |
| `assets/images/outfits/windbreaker.png` | 橄榄绿连帽拉链防风外套，正面完整单品摄影，暖白背景，无人物、文字、Logo |
| `assets/images/outfits/jeans.png` | 深靛蓝直筒牛仔裤完整正面平铺，暖沙色背景，柔和棚拍光线，无人物、文字、Logo |
| `assets/images/weather/partly-cloudy.png` | 暖黄太阳在蓝白圆润云朵后，柔和立体光影，真实透明背景，无文字、轮廓和面孔 |

## 本地检查

```sh
npx expo lint
npx tsc --noEmit
npx expo start
```

新增 `react-native-svg` 用于温度曲线，通过 `expo install` 安装 SDK 58 兼容版本。新增 ESLint 配置和对应开发依赖，使项目的 lint 命令可执行。
