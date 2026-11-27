import { useTranslation } from "react-i18next";
import type { SettingsFormState } from "@/hooks/useSettings";
import type { Settings } from "@/types";
import { CodexAuthSettings } from "@/components/settings/CodexAuthSettings";
import { CopilotVscodeSettings } from "@/components/settings/CopilotVscodeSettings";
import { APP_DISPLAY_NAME, AppGlyph } from "@/components/shell/AppGlyph";
import {
  SettingsBlock,
  SettingsCard,
  SettingsSwitchRow,
} from "@/components/settings/SettingsLayout";

interface AppConfigSectionProps {
  settings: SettingsFormState;
  savedSettings?: Settings;
  isSaving: boolean;
  onAutoSave: (updates: Partial<SettingsFormState>) => Promise<boolean>;
}

/**
 * 设置 → 应用配置：每个应用一节，放只属于它的开关和配置目录。
 * 目录改动要点「保存」才写入（各节自己的保存按钮，保存时一并写入所有改过的目录）。
 */
export function AppConfigSection({
  settings,
  savedSettings,
  isSaving,
  onAutoSave,
}: AppConfigSectionProps) {
  const { t } = useTranslation();

  const blockTitle = (app: "claude" | "codex") => (
    <span className="flex items-center gap-2">
      <AppGlyph app={app} size={16} badgeClassName="bg-app" />
      {APP_DISPLAY_NAME[app]}
    </span>
  );

  return (
    <>
      {(["claude", "codex"] as const).map((app) => (
        <SettingsBlock
          key={app}
          id={`app-config-${app}`}
          className="rounded-panel"
          title={blockTitle(app)}
        >
          <SettingsCard>
            {app === "claude" && (
              <>
                <SettingsSwitchRow
                  label={t("settings.enableClaudePluginIntegration")}
                  help={{
                    title: t("settings.enableClaudePluginIntegration"),
                    body: t(
                      "settings.enableClaudePluginIntegrationDescription"
                    ),
                  }}
                  checked={!!settings.enableClaudePluginIntegration}
                  onCheckedChange={(value) =>
                    void onAutoSave({ enableClaudePluginIntegration: value })
                  }
                />
                <SettingsSwitchRow
                  label={t("settings.skipClaudeOnboarding")}
                  help={{
                    title: t("settings.skipClaudeOnboarding"),
                    body: t("settings.skipClaudeOnboardingDescription"),
                  }}
                  checked={!!settings.skipClaudeOnboarding}
                  onCheckedChange={(value) =>
                    void onAutoSave({ skipClaudeOnboarding: value })
                  }
                />
              </>
            )}
            {app === "codex" && (
              <CodexAuthSettings
                settings={settings}
                onChange={onAutoSave}
                codexConfigDir={savedSettings?.codexConfigDir}
              />
            )}
          </SettingsCard>
        </SettingsBlock>
      ))}
      <CopilotVscodeSettings
        settings={settings}
        isSaving={isSaving}
        onAutoSave={onAutoSave}
      />
    </>
  );
}
