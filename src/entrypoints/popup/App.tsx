import React, { useEffect, useState } from 'react';
import {
  Zap,
  Cpu,
  Settings,
  CheckCircle2,
  AlertCircle,
  ExternalLink,
  Github,
  Activity,
  Eye,
  Timer,
} from 'lucide-react';
import { UserSettings, ExtensionResponse } from '../../types';
import { DEFAULT_SETTINGS, GITHUB_REPO_URL } from '../../constants';
import { resolveShortcut } from '../../utils/shortcutDefinitions';
import { browser } from 'wxt/browser';

export const App: React.FC = () => {
  const [settings, setSettings] = useState<UserSettings>(DEFAULT_SETTINGS);
  const [loading, setLoading] = useState<boolean>(true);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [isVideoPage, setIsVideoPage] = useState<boolean>(false);

  // Check current tab context; silently degrade when tabs API is unavailable.
  useEffect(() => {
    (async () => {
      try {
        const tabs = await browser.tabs.query({ active: true, currentWindow: true });
        const url = tabs?.[0]?.url || '';
        const isVideo =
          /^https?:\/\/(www\.)?bilibili\.com\/video\//.test(url) ||
          /^https?:\/\/(www\.)?bilibili\.com\/bangumi\/play\//.test(url);
        setIsVideoPage(isVideo);
      } catch {
        // No tabs permission or invalid context: keep the conservative fallback.
      }
    })();
  }, []);

  // Load current settings & listen for live changes
  useEffect(() => {
    (async () => {
      try {
        const res: ExtensionResponse<UserSettings> = await browser.runtime.sendMessage({
          type: 'GET_SETTINGS',
        });
        if (res && res.success && res.data) {
          setSettings(res.data);
        }
      } catch (e) {
        console.error('Failed to load settings:', e);
      } finally {
        setLoading(false);
      }
    })();

    const handleStorageChange = (changes: any) => {
      if (changes.user_settings?.newValue) {
        setSettings(changes.user_settings.newValue);
      }
    };
    if (browser.storage?.onChanged) {
      browser.storage.onChanged.addListener(handleStorageChange);
      return () => browser.storage.onChanged.removeListener(handleStorageChange);
    }
  }, []);

  const openOptionsPage = () => {
    if (browser.runtime?.openOptionsPage) {
      browser.runtime.openOptionsPage();
    } else {
      window.open(browser.runtime.getURL('/options.html'));
    }
  };

  const activeProvider =
    settings.providers.find((p) => p.id === settings.activeProviderId) ||
    settings.providers[0];

  const handleSwitchProvider = async (providerId: string) => {
    const target = settings.providers.find((p) => p.id === providerId);
    if (!target) return;

    const nextModel = target.selectedModel || target.models[0] || '';
    const updated: UserSettings = {
      ...settings,
      activeProviderId: providerId,
      activeModel: nextModel,
    };
    setStatusMessage(`✓ 已切换服务商：${target.name}`);

    await browser.runtime.sendMessage({
      type: 'SAVE_SETTINGS',
      payload: updated,
    });
  };

  const handleSwitchModel = async (model: string) => {
    const updated: UserSettings = {
      ...settings,
      activeModel: model,
      providers: settings.providers.map((p) =>
        p.id === activeProvider.id ? { ...p, selectedModel: model } : p
      ),
    };
    setSettings(updated);
    setStatusMessage(`✓ 已切换提炼模型：${model}（下次总结生效）`);
    await browser.runtime.sendMessage({
      type: 'SAVE_SETTINGS',
      payload: updated,
    });
  };

  const handleSwitchFlag = async (key: keyof UserSettings, currentVal: boolean) => {
    const nextVal = !currentVal;
    const updated: UserSettings = {
      ...settings,
      [key]: nextVal,
    };
    setSettings(updated);

    const label =
      key === 'autoSummarize'
        ? `已${nextVal ? '开启' : '关闭'}自动提炼`
        : key === 'showTimelineMarkers'
        ? `已${nextVal ? '开启' : '关闭'}进度条打点`
        : `已${nextVal ? '开启' : '关闭'}悬浮卡片`;
    const timing =
      key === 'autoSummarize' ? '下次打开视频生效' : '已实时同步至 B 站页面';
    setStatusMessage(`✓ ${label}（${timing}）`);

    await browser.runtime.sendMessage({
      type: 'SAVE_SETTINGS',
      payload: updated,
    });
  };

  const isDark = settings.theme !== 'light';

  if (loading) {
    return (
      <div
        className={`p-5 text-center text-xs ${
          isDark ? 'bg-slate-900 text-slate-400' : 'bg-white text-slate-500'
        }`}
      >
        加载配置中...
      </div>
    );
  }

  const isConfigured = Boolean(activeProvider?.apiKey);

  return (
    <div
      className={`p-4 space-y-3.5 w-[340px] select-none transition-colors ${
        isDark ? 'bg-[#0f172a] text-slate-200' : 'bg-white text-slate-800'
      }`}
    >
      {/* Header */}
      <div
        className={`flex items-center justify-between border-b pb-2.5 ${
          isDark ? 'border-slate-800' : 'border-slate-100'
        }`}
      >
        <div className="flex items-center gap-2">
          <img
            src="/icons/icon-48.png"
            alt="BiliFlow Logo"
            className="w-7 h-7 rounded-lg object-contain shadow-sm"
          />
          <div>
            <h1
              className={`text-sm font-bold flex items-center gap-1.5 ${
                isDark ? 'text-white' : 'text-slate-900'
              }`}
            >
              BiliFlow
              <span className="text-[10px] font-mono font-medium px-1.5 py-0.2 rounded-full bg-sky-500/15 text-sky-500">
                v2.5.0
              </span>
            </h1>
            <p className="text-[10px] text-slate-400">极速心流 · B站视频提炼</p>
          </div>
        </div>

        <div className="flex items-center gap-1">
          <a
            href={GITHUB_REPO_URL}
            target="_blank"
            rel="noopener noreferrer"
            className={`p-1.5 rounded-lg transition-colors cursor-pointer flex items-center justify-center ${
              isDark
                ? 'text-slate-400 hover:text-sky-400 hover:bg-slate-800'
                : 'text-slate-500 hover:text-sky-600 hover:bg-slate-100'
            }`}
            title="GitHub 开源项目 · 欢迎 Star 与提交反馈 / Issue"
            aria-label="GitHub 仓库"
          >
            <Github className="w-4 h-4" />
          </a>

          <button
            onClick={openOptionsPage}
            className={`p-1.5 rounded-lg transition-colors cursor-pointer flex items-center justify-center ${
              isDark
                ? 'text-slate-400 hover:text-white hover:bg-slate-800'
                : 'text-slate-500 hover:text-slate-900 hover:bg-slate-100'
            }`}
            title="打开设置中心"
            aria-label="打开设置中心"
          >
            <Settings className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Provider Quick Switcher */}
      <div className="space-y-1.5">
        <label className="text-xs font-medium text-slate-400 flex items-center justify-between">
          <span className="flex items-center gap-1.5">
            <ProviderLogo providerId={activeProvider.id} icon={activeProvider.icon} className="w-3.5 h-3.5" />
            <span>当前活跃服务商</span>
          </span>
          {isConfigured ? (
            <span className="inline-flex items-center gap-1 text-[10px] text-emerald-500 font-semibold">
              <CheckCircle2 className="w-3 h-3" /> Key 已就绪
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 text-[10px] text-amber-500 font-semibold">
              <AlertCircle className="w-3 h-3" /> 待填 Key
            </span>
          )}
        </label>
        <select
          value={settings.activeProviderId}
          onChange={(e) => handleSwitchProvider(e.target.value)}
          className={`w-full px-3 py-2 border rounded-xl text-xs focus:outline-none focus:border-sky-500 transition-colors ${
            isDark
              ? 'bg-slate-800/90 border-slate-700 text-white'
              : 'bg-slate-50 border-slate-200 text-slate-800'
          }`}
        >
          {settings.providers.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name}
            </option>
          ))}
        </select>
      </div>

      {/* Model Quick Switcher */}
      <div className="space-y-1.5">
        <label className="text-xs font-medium text-slate-400 flex items-center gap-1.5">
          <Cpu className="w-3.5 h-3.5 text-sky-500" />
          <span>主用提炼模型</span>
        </label>
        <select
          value={settings.activeModel || activeProvider.selectedModel}
          onChange={(e) => handleSwitchModel(e.target.value)}
          className={`w-full px-3 py-2 border rounded-xl text-xs font-mono focus:outline-none focus:border-sky-500 transition-colors ${
            isDark
              ? 'bg-slate-800/90 border-slate-700 text-white'
              : 'bg-slate-50 border-slate-200 text-slate-800'
          }`}
        >
          {activeProvider.models?.map((m) => (
            <option key={m} value={m}>
              {m}
            </option>
          ))}
        </select>
      </div>

      {/* Feature Flags Quick Toggles */}
      <div className="space-y-1.5">
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium text-slate-400">快捷开关</span>
          <span
            data-testid="popup-context"
            className={`inline-flex items-center gap-1 text-[10px] font-semibold ${
              isVideoPage ? 'text-emerald-500' : 'text-amber-500'
            }`}
          >
            <Zap className="w-3 h-3" />
            {isVideoPage ? '当前视频页实时热更新' : '将在打开 B 站视频时生效'}
          </span>
        </div>
        {(
          [
            { key: 'autoSummarize' as const, title: '自动提炼', Icon: Timer },
            { key: 'showTimelineMarkers' as const, title: '进度打点', Icon: Activity },
            { key: 'showHoverCard' as const, title: '悬浮卡片', Icon: Eye },
          ]
        ).map(({ key, title, Icon }) => {
          const checked = Boolean(settings[key]);
          return (
            <button
              key={key}
              type="button"
              data-testid={`popup-flag-${key}`}
              data-state={checked ? 'on' : 'off'}
              aria-label={`${title}：${checked ? '已开启' : '已关闭'}，点击切换`}
              aria-pressed={checked}
              onClick={() => handleSwitchFlag(key, checked)}
              className={`w-full flex items-center gap-2 px-2.5 py-2 rounded-xl border text-xs transition-all cursor-pointer ${
                isDark
                  ? checked
                    ? 'border-sky-500/40 bg-sky-950/20'
                    : 'border-slate-700/60 bg-slate-800/50'
                  : checked
                  ? 'border-sky-300 bg-sky-50'
                  : 'border-slate-200 bg-slate-50'
              }`}
            >
              <span
                className={`p-1 rounded-lg ${
                  checked
                    ? 'bg-sky-500/20 text-sky-500'
                    : isDark
                    ? 'bg-slate-700 text-slate-400'
                    : 'bg-slate-200 text-slate-500'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
              </span>
              <span className={isDark ? 'text-slate-200' : 'text-slate-800'}>{title}</span>
              <span
                className={`px-1.5 py-0.5 rounded-full text-[10px] font-semibold border ${
                  checked
                    ? isDark
                      ? 'bg-sky-500/15 text-sky-300 border-sky-500/30'
                      : 'bg-sky-100 text-sky-700 border-sky-200'
                    : isDark
                    ? 'bg-slate-700 text-slate-400 border-slate-600'
                    : 'bg-white text-slate-500 border-slate-200'
                }`}
              >
                {checked ? '已开启' : '已关闭'}
              </span>
              <span
                aria-hidden="true"
                className={`ml-auto w-9 h-5 rounded-full transition-all relative shrink-0 ${
                  checked ? 'bg-sky-500' : isDark ? 'bg-slate-600' : 'bg-slate-300'
                }`}
              >
                <span
                  className={`absolute top-0.5 left-0.5 w-4 h-4 rounded-full bg-white shadow-sm transition-transform ${
                    checked ? 'translate-x-4' : 'translate-x-0'
                  }`}
                />
              </span>
            </button>
          );
        })}
      </div>

      {statusMessage && (
        <div
          data-testid="popup-status"
          role="status"
          className={`flex items-center gap-1.5 px-2.5 py-2 rounded-xl border text-[11px] font-semibold animate-fade-in ${
            isDark
              ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
              : 'bg-emerald-50 border-emerald-200 text-emerald-700'
          }`}
        >
          <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
          <span>{statusMessage}</span>
        </div>
      )}

      {/* Big Action: Open Full Options Page */}
      <button
        onClick={openOptionsPage}
        className="w-full py-2.5 px-3.5 bg-gradient-to-r from-sky-500 to-cyan-500 hover:from-sky-400 hover:to-cyan-400 active:scale-[0.98] text-white font-semibold rounded-xl text-xs transition-all flex items-center justify-center gap-2 shadow-lg shadow-sky-500/20 cursor-pointer"
      >
        <Settings className="w-4 h-4" />
        <span>打开完整设置中心 (拉取模型/改快捷键)</span>
        <ExternalLink className="w-3 h-3" />
      </button>

      {/* Shortcut Quick Cheatsheet */}
      <div
        className={`p-2.5 border rounded-xl space-y-1.5 text-[10px] font-mono ${
          isDark
            ? 'bg-slate-800/40 border-slate-700/50 text-slate-400'
            : 'bg-slate-50 border-slate-200 text-slate-600'
        }`}
      >
        <div className="flex items-center justify-between">
          <span>呼出/隐藏 HUD:</span>
          <kbd
            className={`px-1.5 py-0.5 rounded border font-bold ${
              isDark
                ? 'bg-slate-800 border-slate-700 text-sky-400'
                : 'bg-white border-slate-200 text-sky-600'
            }`}
          >
            {resolveShortcut('toggle', settings)}
          </kbd>
        </div>
        <div className="flex items-center justify-between opacity-80">
          <span>1~9: 直达节点 · J/K: 上下选择 · Esc: 退出</span>
        </div>
      </div>

      {/* Footer Status Bar with GitHub Link */}
      <div className="flex items-center justify-between text-[10px] text-slate-400 pt-0.5 px-0.5">
        <span className="opacity-80">BYOK · 纯本地存储</span>
        <a
          href={GITHUB_REPO_URL}
          target="_blank"
          rel="noopener noreferrer"
          className={`inline-flex items-center gap-1 font-medium transition-colors cursor-pointer ${
            isDark ? 'text-slate-400 hover:text-sky-400' : 'text-slate-500 hover:text-sky-600'
          }`}
          title="GitHub 开源项目 · 欢迎 Star 与提交反馈 / Issue"
        >
          <Github className="w-3 h-3" />
          <span>Star & 反馈</span>
        </a>
      </div>
    </div>
  );
};
