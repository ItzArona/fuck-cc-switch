import { useQuery } from "@tanstack/react-query";
import { settingsApi, type AppId } from "@/lib/api";
import { providersApi } from "@/lib/api/providers";
import {
  TOOL_APP_IDS,
  TOOL_NAMES,
  type ToolName,
} from "@/components/apps/useToolManagement";

/**
 * 本机已安装的应用集合。
 *
 * - 命令行工具：安装清单里有安装位置即视为已安装（和「应用」页的分组条件一致，
 *   不跑 --version，避免每次挂载都启动一堆子进程）。
 * - Claude Desktop / WorkBuddy / ZCode：没有命令可探，按后端的应用包 / 配置目录推断。
 *
 * 返回 null 表示还在探测；调用方应在此期间先按旧的可见应用列表渲染，避免启动闪烁。
 */
export function useInstalledApps(): Set<AppId> | null {
  const { data } = useQuery({
    queryKey: ["installed-apps"],
    queryFn: async (): Promise<AppId[]> => {
      const [reports, desktop, workbuddy, zcode] = await Promise.all([
        settingsApi.listToolInstallations([...TOOL_NAMES]),
        providersApi.getClaudeDesktopStatus(),
        settingsApi.getConfigStatus("workbuddy"),
        settingsApi.getConfigStatus("zcode"),
      ]);

      const ids = new Set<AppId>();
      for (const report of reports) {
        if (report.installs.length > 0) {
          const tool = report.tool as ToolName;
          if (tool in TOOL_APP_IDS) ids.add(TOOL_APP_IDS[tool]);
        }
      }
      if (desktop.installed) ids.add("claude-desktop");
      if (workbuddy.exists) ids.add("workbuddy");
      if (zcode.exists) ids.add("zcode");
      return [...ids];
    },
    staleTime: 30_000,
  });

  return data ? new Set(data) : null;
}