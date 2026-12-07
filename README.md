# Welcome to your Expo app 👋

This is an [Expo](https://expo.dev) project created with [`create-expo-app`](https://www.npmjs.com/package/create-expo-app).

## Get started

### App 与本地 Java 后端联调

1. 启动旁边的 `outfit-weather` Java 项目，确保
   `GET /api/weather?latitude=30.57&longitude=104.07` 返回包含 `current` 的天气 JSON（默认端口 8080）。
2. 将 `.env.example` 复制为 `.env.local`，把 `EXPO_PUBLIC_API_URL` 改为
   `http://电脑的局域网IP:8080`，例如 `http://192.168.124.6:8080`。
   用 `ipconfig` 查看当前 Wi-Fi 的 IPv4 地址；切换网络后可能需要更新。
3. 手机与电脑连接同一 Wi-Fi，运行 `npx expo start`，用 Expo Go 打开 App，
   在“我的”页进入“后端接口联调”，点击“获取天气”。显示实际温度、体感温度等数据即联调成功。

真机上的 `localhost` 指手机自身，不能用来访问电脑。Android 官方模拟器可用
`http://10.0.2.2:8080`。修改环境配置后完整重新加载 App。
`EXPO_PUBLIC_` 配置会被打包进客户端，只放公开的接口地址，不放密钥。

连接失败时，先在手机浏览器访问 `http://电脑IP:8080/api/weather?latitude=30.57&longitude=104.07`。
若也无法访问，检查后端监听地址、Wi-Fi 的设备隔离和 Windows 防火墙的 Java/8080
入站权限（仅放行可信的专用网络）。Expo tunnel 只转发开发服务，不会转发 Java 接口。
网页版还需要后端允许对应网页来源的 CORS；原生 App 不受浏览器 CORS 限制。
本地 HTTP 用于开发联调，正式部署使用 HTTPS。

接口联调页（`/backend-test`）支持输入 2～100 个字符搜索城市，点击候选城市后按其经纬度获取天气。
搜索接口为 `GET /api/cities?keyword=成都`，城市列表展示所属地区以区分同名城市。
搜索无结果或失败会显示提示；切换城市失败时保留并标明原城市天气，可点击“重试”。

联调页的天气请求位于 `src/services/weather-api.ts`，城市搜索位于 `src/services/cities.ts`。
共用的 `src/services/api.ts` 处理接口地址、10 秒超时和后端中文错误提示。
“今日”首页进入时自动请求真实天气；搜索弹窗使用真实城市接口，并按选择结果的经纬度更新天气。
`src/services/weather.ts` 将后端字段转换为页面数据：`apparentTemperature` 对应体感温度，
`maxTemperature`/`minTemperature` 对应最高/最低温，天气代码转换为中文和图标。
下拉可刷新，失败时显示后端提示并保留上次成功的数据及其城市。接口未提供逐小时数据时显示空态，穿搭建议仍为示例。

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
