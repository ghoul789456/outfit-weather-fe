# 今日页面与接口接入

## 当前范围

- `src/app/(tabs)/index.tsx` 定义今日页面，负责页面状态、导航和区块编排。天气区、穿搭推荐、温差提醒、图表和弹层在 `src/components/today/` 下各自实现。
- iOS / Android 继续使用 NativeTabs；Web 单独使用 Expo Router Tabs，以展示底部导航。
- 天气、城市查询、逐小时数据目前来自本地演示服务。所有城市使用同一组示例天气，不代表真实天气。
- 穿搭卡是示例内容，不声称读取了历史体感或调用推荐接口。
- “记录今日穿搭”可以编辑体感和备注，仅保存在当前页面组件的内存中；重载或页面卸载后清空，没有上传、拍照或长期存储。
- `home`（记录）与 `profile`（我的）保留项目原来的占位页面，不在本次今日页面的实现范围内。

## 后端接入位置

修改 `src/services/weather.ts` 导出的 `weatherService`，实现 `WeatherService` 接口即可，无需改页面。

```ts
interface WeatherService {
  getTodayWeather(city: City, signal?: AbortSignal): Promise<TodayWeather>;
  searchCities(query: string, signal?: AbortSignal): Promise<City[]>;
}
```

实际接口 URL、参数名、鉴权方式、响应外层结构还未提供，因此没有猜测路径或自动请求未确认的服务器。

接入时，将后端响应转换成 `src/types/weather.ts` 中的视图模型：

| 字段 | 页面用途 / 单位 |
| --- | --- |
| `city.id`, `city.name`, `city.region` | 后端真实城市标识、展示名称、省份 / 地区；默认城市标识也需替换 |
| `date` | 城市当天日期，`YYYY-MM-DD` |
| `condition`, `conditionLabel` | `sunny` / `cloudy` / `rainy` 及中文天气文案 |
| `temperature`, `feelsLike`, `high`, `low` | 摄氏度 |
| `humidity`, `precipitationProbability` | 0–100 的百分比数值 |
| `windSpeed` | km/h；后端如果提供 m/s，需要乘以 3.6 |
| `hourly` | 可选数组，`time` 为 `HH:mm`，`temperature` 为摄氏度 |

如果今日天气接口不包含逐小时预报，保持 `hourly` 未定义，页面会显示“暂无逐小时预报”，无需补造数据。真实模式下应同时移除演示提示，或改成实际数据来源和更新时间。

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
