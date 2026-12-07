export const API_BASE_URL =
  process.env.EXPO_PUBLIC_API_URL?.trim().replace(/\/+$/, "") ?? "";

export async function requestJson(path: string, signal?: AbortSignal): Promise<unknown> {
  if (!API_BASE_URL) {
    throw new Error(
      "请先在 .env.local 配置 EXPO_PUBLIC_API_URL，然后重新加载 App。",
    );
  }

  const controller = new AbortController();
  const abort = () => controller.abort();
  signal?.addEventListener("abort", abort, { once: true });
  if (signal?.aborted) controller.abort();
  const timeout = setTimeout(() => controller.abort(), 10000);

  try {
    const response = await fetch(`${API_BASE_URL}${path}`, {
      headers: { Accept: "application/json" },
      signal: controller.signal,
    });
    if (!response.ok) {
      // 错误响应与成功天气数据的结构不同，先读取后端的中文提示。
      // 网关也可能返回 HTML 或空内容，此时使用状态码对应的兜底文案。
      const errorData: unknown = await response.json().catch(() => null);
      const fallbackMessage =
        response.status === 400
          ? "请求参数不正确，请检查后重试。"
          : response.status === 502
            ? "服务暂时不可用，请稍后重试"
            : `后端返回 HTTP ${response.status}，请稍后重试。`;

      const message =
        typeof errorData === "object" &&
        errorData !== null &&
        "message" in errorData &&
        typeof errorData.message === "string" &&
        errorData.message.trim()
          ? errorData.message.trim()
          : fallbackMessage;

      throw new Error(message);
    }
    return await response.json();
  } catch (error) {
    if (signal?.aborted) throw error;
    if (controller.signal.aborted) {
      throw new Error(
        "请求超时，请检查后端是否启动、手机与电脑是否处于同一局域网。",
      );
    }
    if (error instanceof TypeError) {
      throw new Error(
        "无法连接后端，请检查地址、网络和电脑防火墙；真机不能使用 localhost。",
      );
    }
    throw error;
  } finally {
    clearTimeout(timeout);
    signal?.removeEventListener("abort", abort);
  }
}
