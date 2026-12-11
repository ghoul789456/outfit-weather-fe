# Welcome to your Expo app 👋

This is an [Expo](https://expo.dev) project created with [`create-expo-app`](https://www.npmjs.com/package/create-expo-app).

## Get started

### App 与本地 Java 后端联调

1. 启动旁边的 `outfit-weather` Java 项目，确保
   `GET /api/weather?latitude=30.57&longitude=104.07` 返回天气 JSON（默认端口 8080）。
2. 将 `.env.example` 复制为 `.env.local`，把 `EXPO_PUBLIC_API_URL` 改为
   `http://电脑的局域网IP:8080`，例如 `http://192.168.124.6:8080`。
   用 `ipconfig` 查看当前 Wi-Fi 的 IPv4 地址；切换网络后可能需要更新。
3. 手机与电脑连接同一 Wi-Fi，运行 `npx expo start`，用 Expo Go 打开 App，
   在“今日”页确认当前气温、体感温度等数据已加载，再点击城市名试着搜索和切换城市。

真机上的 `localhost` 指手机自身，不能用来访问电脑。Android 官方模拟器可用
`http://10.0.2.2:8080`。修改环境配置后完整重新加载 App。
`EXPO_PUBLIC_` 配置会被打包进客户端，只放公开的接口地址，不放密钥。

连接失败时，先在手机浏览器访问 `http://电脑IP:8080/api/weather?latitude=30.57&longitude=104.07`。
若也无法访问，检查后端监听地址、Wi-Fi 的设备隔离和 Windows 防火墙的 Java/8080
入站权限（仅放行可信的专用网络）。Expo tunnel 只转发开发服务，不会转发 Java 接口。
网页版还需要后端允许对应网页来源的 CORS；原生 App 不受浏览器 CORS 限制。
本地 HTTP 用于开发联调，正式部署使用 HTTPS。

“今日”页支持输入 2～100 个字符搜索城市。搜索接口为 `GET /api/cities?keyword=成都`，
城市列表展示所属地区以区分同名城市，选择后按经纬度更新天气。

天气请求位于 `src/services/weather.ts`，城市搜索请求位于 `src/services/cities.ts`。
共用的 `src/services/api.ts` 处理接口地址、10 秒超时和后端中文错误提示。
`src/services/weather.ts` 将后端字段转换为页面数据：`apparentTemperature` 对应体感温度，
`maxTemperature`/`minTemperature` 对应最高/最低温，天气代码转换为中文和图标。
下拉可刷新，失败时显示后端提示并保留上次成功的数据及其城市。逐小时气温通过 `/api/weather/hourly` 获取，以城市当地时间显示当天 00:00 至 23:00，曲线支持横向滚动，缺测时保留断点。穿搭建议仍为示例。

「今日」页在启动和从后台返回时检查前台定位。授权后先显示上次位置的天气缓存，再核对当前位置。
位置相距不足 3 公里时复用原查询地点，当前天气和逐小时预报分别在 15 分钟和 60 分钟内复用。
授权后定位失败时使用上次位置，没有可用定位时使用默认城市。
手动选择城市在本次运行期间优先，可通过城市选择弹窗的「使用当前位置」切回自动定位。

1. Install dependencies

   ```bash
   npm install
   ```

2. Start the app

   ```bash
   npx expo start
   ```

In the output, you'll find options to open the app in a

- [development build](https://docs.expo.dev/develop/development-builds/introduction/)
- [Android emulator](https://docs.expo.dev/workflow/android-studio-emulator/)
- [iOS simulator](https://docs.expo.dev/workflow/ios-simulator/)
- [Expo Go](https://expo.dev/go), a limited sandbox for trying out app development with Expo

You can start developing by editing the files inside the **src/app** directory. This project uses [file-based routing](https://docs.expo.dev/router/introduction).

## Get a fresh project

When you're ready, run:

```bash
npm run reset-project
```

This command will move the starter code to the **example** directory and create a blank **src/app** directory where you can start developing.

### Other setup steps

- To set up ESLint for linting, run `npx expo lint`, or follow our guide on ["Using ESLint and Prettier"](https://docs.expo.dev/guides/using-eslint/)
- If you'd like to set up unit testing, follow our guide on ["Unit Testing with Jest"](https://docs.expo.dev/develop/unit-testing/)
- Learn more about the TypeScript setup in this template in our guide on ["Using TypeScript"](https://docs.expo.dev/guides/typescript/)

## Learn more

To learn more about developing your project with Expo, look at the following resources:

- [Expo documentation](https://docs.expo.dev/): Learn fundamentals, or go into advanced topics with our [guides](https://docs.expo.dev/guides).
- [Learn Expo tutorial](https://docs.expo.dev/tutorial/introduction/): Follow a step-by-step tutorial where you'll create a project that runs on Android, iOS, and the web.

## Join the community

Join our community of developers creating universal apps.

- [Expo on GitHub](https://github.com/expo/expo): View our open source platform and contribute.
- [Discord community](https://chat.expo.dev): Chat with Expo users and ask questions.
