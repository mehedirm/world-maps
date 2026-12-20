import { useState } from 'react';
import { Download, RotateCcw } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';
import type { TranslationDictionary } from '../translations/en';
import type { AtlasPreferences } from '../types/atlas';

interface SettingsViewProps {
  t: TranslationDictionary;
  preferences: AtlasPreferences;
  onUpdate: <K extends keyof AtlasPreferences>(key: K, value: AtlasPreferences[K]) => void;
  onReset: () => void;
  onReturnToMap: () => void;
}

export function SettingsView({
  t,
  preferences,
  onUpdate,
  onReset,
  onReturnToMap,
}: SettingsViewProps) {
  const [resetMessage, setResetMessage] = useState(false);
  const [showIOSGuide, setShowIOSGuide] = useState(false);
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();

  const handleReset = () => {
    onReset();
    setResetMessage(true);
    window.setTimeout(() => setResetMessage(false), 2600);
  };

  return (
    <div className="flex-1 min-h-0 overflow-y-auto bg-slate-50 dark:bg-slate-950">
      <div className="max-w-3xl mx-auto px-5 sm:px-8 py-8 space-y-8">
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-5">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight text-slate-900 dark:text-slate-50">
              {t.settings.title}
            </h1>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
              {t.settings.subtitle}
            </p>
          </div>
          <div className="flex items-center gap-2">
            {!isInstalled && isInstallable && (
              <button
                type="button"
                onClick={install}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-md bg-sky-700 hover:bg-sky-800 dark:bg-sky-600 dark:hover:bg-sky-500 text-white transition-colors whitespace-nowrap"
              >
                <Download className="w-3.5 h-3.5" />
                {t.actions.installApp}
              </button>
            )}
            {!isInstalled && !isInstallable && isIOS && (
              <button
                type="button"
                onClick={() => setShowIOSGuide(true)}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200"
              >
                <Download className="w-3.5 h-3.5" />
                {t.actions.installApp}
              </button>
            )}
            <button
              type="button"
              onClick={onReturnToMap}
              className="px-3.5 py-2 text-xs font-medium rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors whitespace-nowrap"
            >
              {t.actions.returnToMap}
            </button>
          </div>
        </div>

        {/* Language & Appearance */}
        <section className="space-y-4">
          <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            {t.settings.appearanceGroup}
          </h2>
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-md divide-y divide-slate-200 dark:divide-slate-800">
            <div className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <div className="text-sm font-medium text-slate-900 dark:text-slate-100">
                  {t.settings.languageLabel}
                </div>
                <div className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
                  {t.settings.languageDesc}
                </div>
              </div>
              <div className="inline-flex p-0.5 rounded-md bg-slate-100 dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700/80 self-start sm:self-auto shrink-0">
                <button
                  type="button"
                  onClick={() => onUpdate('language', 'en')}
                  className={`px-3 py-1.5 text-xs font-medium rounded-sm transition-colors whitespace-nowrap ${
                    preferences.language === 'en'
                      ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-50 shadow-xs'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                  }`}
                >
                  English
                </button>
                <button
                  type="button"
                  onClick={() => onUpdate('language', 'bn')}
                  className={`px-3 py-1.5 text-xs font-medium rounded-sm transition-colors whitespace-nowrap ${
                    preferences.language === 'bn'
                      ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-50 shadow-xs'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                  }`}
                >
                  বাংলা
                </button>
              </div>
            </div>

            <div className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <div className="text-sm font-medium text-slate-900 dark:text-slate-100">
                  {t.settings.themeLabel}
                </div>
                <div className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
                  {t.settings.themeDesc}
                </div>
              </div>
              <div className="inline-flex p-0.5 rounded-md bg-slate-100 dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700/80 self-start sm:self-auto shrink-0">
                <button
                  type="button"
                  onClick={() => onUpdate('theme', 'light')}
                  className={`px-3 py-1.5 text-xs font-medium rounded-sm transition-colors whitespace-nowrap ${
                    preferences.theme === 'light'
                      ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-50 shadow-xs'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                  }`}
                >
                  {t.settings.themeLight}
                </button>
                <button
                  type="button"
                  onClick={() => onUpdate('theme', 'dark')}
                  className={`px-3 py-1.5 text-xs font-medium rounded-sm transition-colors whitespace-nowrap ${
                    preferences.theme === 'dark'
                      ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-50 shadow-xs'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                  }`}
                >
                  {t.settings.themeDark}
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* Map Preferences */}
        <section className="space-y-4">
          <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            {t.settings.mapGroup}
          </h2>
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-md divide-y divide-slate-200 dark:divide-slate-800">
            <div className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <label
                  htmlFor="default-zoom-slider"
                  className="text-sm font-medium text-slate-900 dark:text-slate-100"
                >
                  {t.settings.defaultZoomLabel}
                </label>
                <div className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
                  {t.settings.defaultZoomDesc}
                </div>
              </div>
              <div className="flex items-center gap-3 shrink-0">
                <input
                  id="default-zoom-slider"
                  type="range"
                  min={1.5}
                  max={5}
                  step={0.5}
                  value={preferences.defaultZoom}
                  onChange={(e) => onUpdate('defaultZoom', Number(e.target.value))}
                  className="w-32 accent-sky-700 dark:accent-sky-400"
                />
                <span className="text-xs font-mono tabular-nums text-slate-700 dark:text-slate-200 w-10 text-right">
                  {preferences.defaultZoom.toFixed(1)}
                </span>
              </div>
            </div>

            <ToggleRow
              label={t.settings.showGraticuleLabel}
              description={t.settings.showGraticuleDesc}
              checked={preferences.showGraticule}
              onChange={(val) => onUpdate('showGraticule', val)}
            />
            <ToggleRow
              label={t.settings.showMajorParallelsLabel}
              description={t.settings.showMajorParallelsDesc}
              checked={preferences.showMajorParallels}
              onChange={(val) => onUpdate('showMajorParallels', val)}
            />
            <ToggleRow
              label={t.settings.showPhysicalMarkersLabel}
              description={t.settings.showPhysicalMarkersDesc}
              checked={preferences.showPhysicalMarkers}
              onChange={(val) => onUpdate('showPhysicalMarkers', val)}
            />
            <ToggleRow
              label={t.settings.showLabelsLabel}
              description={t.settings.showLabelsDesc}
              checked={preferences.showLabels}
              onChange={(val) => onUpdate('showLabels', val)}
            />
            <ToggleRow
              label={t.settings.showOnlineTilesLabel}
              description={t.settings.showOnlineTilesDesc}
              checked={preferences.showOnlineTiles}
              onChange={(val) => onUpdate('showOnlineTiles', val)}
            />
          </div>
        </section>

        {/* Data Sources */}
        <section className="space-y-4">
          <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            {t.settings.dataGroup}
          </h2>
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-md p-4 space-y-2.5">
            <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-400">
              {t.settings.dataPolicyBody}
            </p>
            <div className="text-xs text-slate-500 dark:text-slate-400">
              {t.settings.sourcesList}
            </div>
          </div>
        </section>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            {t.actions.resetPreferences}
          </button>
          {resetMessage && (
            <span role="status" className="text-xs text-sky-700 dark:text-sky-400">
              {t.settings.resetDone}
            </span>
          )}
        </div>
      </div>

      {showIOSGuide && (
        <div className="fixed inset-0 z-[600] flex items-center justify-center bg-slate-950/50 p-4">
          <div className="w-full max-w-sm rounded-md bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 shadow-xl space-y-3">
            <h3 className="text-base font-semibold text-slate-900 dark:text-slate-50">
              {preferences.language === 'bn' ? 'iPhone / iPad-এ ইনস্টল' : 'Install on iPhone / iPad'}
            </h3>
            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              {preferences.language === 'bn'
                ? '১. Safari টুলবারে Share বোতামে ট্যাপ করুন।\n২. Add to Home Screen নির্বাচন করুন।'
                : '1. Tap the Share button in the Safari toolbar. 2. Scroll down and tap Add to Home Screen.'}
            </p>
            <button
              type="button"
              onClick={() => setShowIOSGuide(false)}
              className="w-full py-2 text-xs font-medium rounded-md bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-slate-100"
            >
              {t.actions.close}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function ToggleRow({
  label,
  description,
  checked,
  onChange,
}: {
  label: string;
  description: string;
  checked: boolean;
  onChange: (value: boolean) => void;
}) {
  return (
    <div className="p-4 flex items-center justify-between gap-4">
      <div>
        <div className="text-sm font-medium text-slate-900 dark:text-slate-100">{label}</div>
        <div className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">{description}</div>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors focus-visible:outline-2 focus-visible:outline-sky-600 ${
          checked ? 'bg-sky-700 dark:bg-sky-500' : 'bg-slate-300 dark:bg-slate-700'
        }`}
      >
        <span
          className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-xs transition-transform ${
            checked ? 'translate-x-5' : 'translate-x-0'
          }`}
        />
      </button>
    </div>
  );
}
