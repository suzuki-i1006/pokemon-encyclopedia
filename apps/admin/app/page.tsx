"use client";

import { type CSSProperties, useEffect, useMemo, useState } from "react";

type ThemeMode = "auto" | "light" | "dark";

type NostalgiaPack = {
  value: string;
  label: string;
};

type AdminConfig = {
  title: string;
  defaultGeneration: string;
  defaultLanguage: "ja" | "en";
  defaultTheme: ThemeMode;
  defaultColor: string;
  defaultShiny: boolean;
  nostalgiaPack: string;
  featuredIds: string;
};

const STORAGE_KEY = "pokemon-admin-dashboard-config-v1";

const GEN_OPTIONS = [
  { value: "1", label: "第1世代" },
  { value: "2", label: "第2世代" },
  { value: "3", label: "第3世代" },
  { value: "4", label: "第4世代" },
  { value: "5", label: "第5世代" },
  { value: "6", label: "第6世代" },
  { value: "7", label: "第7世代" },
  { value: "8", label: "第8世代" },
  { value: "9", label: "第9世代" },
];

const COLOR_OPTIONS = [
  { value: "", label: "指定なし" },
  { value: "blue", label: "青系" },
  { value: "pink", label: "ピンク系" },
  { value: "black", label: "黒系" },
  { value: "red", label: "赤系" },
  { value: "green", label: "緑系" },
  { value: "yellow", label: "黄系" },
  { value: "purple", label: "紫系" },
  { value: "brown", label: "茶系" },
  { value: "gray", label: "灰系" },
  { value: "white", label: "白系" },
];

const PACK_OPTIONS: NostalgiaPack[] = [
  { value: "", label: "ノスタルジーパックなし" },
  { value: "redblue", label: "初代（赤・青）" },
  { value: "yellow", label: "初代（イエロー）" },
  { value: "goldsilver", label: "金銀" },
  { value: "rubysapphire", label: "ルビー・サファイア" },
  { value: "diamondpearl", label: "ダイヤモンド・パール" },
  { value: "blackwhite", label: "ブラック・ホワイト" },
  { value: "xylg", label: "XY・ルガルア" },
  { value: "sunmoon", label: "サン・ムーン" },
  { value: "swordshield", label: "ソード・シールド" },
  { value: "scarletviolet", label: "スカーレット・バイオレット" },
];

const DEFAULT_CONFIG: AdminConfig = {
  title: "ポケモン図鑑ミッション",
  defaultGeneration: "1",
  defaultLanguage: "ja",
  defaultTheme: "auto",
  defaultColor: "",
  defaultShiny: false,
  nostalgiaPack: "",
  featuredIds: "",
};

function loadConfig(): AdminConfig {
  if (typeof window === "undefined") {
    return DEFAULT_CONFIG;
  }

  const raw = window.localStorage.getItem(STORAGE_KEY);
  if (!raw) {
    return DEFAULT_CONFIG;
  }

  try {
    const parsed = JSON.parse(raw) as Partial<AdminConfig>;

    return {
      ...DEFAULT_CONFIG,
      ...parsed,
    };
  } catch {
    return DEFAULT_CONFIG;
  }
}

export default function AdminHome() {
  const [config, setConfig] = useState<AdminConfig>(DEFAULT_CONFIG);
  const [message, setMessage] = useState("");

  useEffect(() => {
    setConfig(loadConfig());
  }, []);

  const saveConfig = () => {
    if (typeof window === "undefined") {
      return;
    }

    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(config));
    setMessage("保存しました");
    setTimeout(() => setMessage(""), 1800);
  };

  const resetConfig = () => {
    if (typeof window === "undefined") {
      return;
    }

    window.localStorage.removeItem(STORAGE_KEY);
    setConfig(DEFAULT_CONFIG);
    setMessage("初期化しました");
    setTimeout(() => setMessage(""), 1800);
  };

  const shareUrl = useMemo(() => {
    const params = new URLSearchParams();
    params.set("generation", config.defaultGeneration);
    params.set("lang", config.defaultLanguage);
    params.set("theme", config.defaultTheme);
    if (config.defaultColor) {
      params.set("color", config.defaultColor);
    }
    if (config.defaultShiny) {
      params.set("shiny", "1");
    }
    if (config.nostalgiaPack) {
      params.set("nostalgia", config.nostalgiaPack);
    }

    if (config.featuredIds.trim()) {
      params.set("q", config.featuredIds.trim());
      params.set("type", "featured");
    }

    return `http://localhost:3000/?${params.toString()}`;
  }, [config]);

  const copyShareUrl = async () => {
    await navigator.clipboard.writeText(shareUrl);
    setMessage("リンクをコピーしました");
    setTimeout(() => setMessage(""), 1800);
  };

  const copyConfigJson = async () => {
    await navigator.clipboard.writeText(JSON.stringify(config, null, 2));
    setMessage("JSONをコピーしました");
    setTimeout(() => setMessage(""), 1800);
  };

  const handleChange = <K extends keyof AdminConfig>(key: K, value: AdminConfig[K]) => {
    setConfig((prev) => ({
      ...prev,
      [key]: value,
    }));
  };

  return (
    <main style={{ maxWidth: 980, margin: "40px auto", padding: 24 }}>
      <h1 style={{ fontSize: 28, marginBottom: 8 }}>Pokémon 管理画面</h1>
      <p style={{ color: "#475569", marginBottom: 24 }}>
        ノスタルジーや配色、表示初期値をここで管理して、図鑑ページの運用をコントロールできます。
      </p>

      <section
        style={{
          border: "1px solid #e2e8f0",
          borderRadius: 16,
          padding: 20,
          marginBottom: 24,
          display: "grid",
          gap: 16,
        }}
      >
        <h2 style={{ fontSize: 20, marginBottom: 4 }}>基本設定</h2>

        <label style={{ display: "grid", gap: 6 }}>
          <span style={{ fontWeight: 600 }}>サイトタイトル</span>
          <input
            value={config.title}
            onChange={(event) => handleChange("title", event.target.value)}
            placeholder="ポケモン図鑑ミッション"
            style={{
              border: "1px solid #cbd5e1",
              borderRadius: 8,
              padding: "10px 12px",
              fontSize: 16,
            }}
          />
        </label>

        <label style={{ display: "grid", gap: 6 }}>
          <span style={{ fontWeight: 600 }}>デフォルト世代</span>
          <select
            value={config.defaultGeneration}
            onChange={(event) => handleChange("defaultGeneration", event.target.value)}
            style={{ height: 40, borderRadius: 8 }}
          >
            {GEN_OPTIONS.map((item) => (
              <option key={item.value} value={item.value}>
                {item.label}
              </option>
            ))}
          </select>
        </label>

        <label style={{ display: "grid", gap: 6 }}>
          <span style={{ fontWeight: 600 }}>言語</span>
          <select
            value={config.defaultLanguage}
            onChange={(event) => handleChange("defaultLanguage", event.target.value as "ja" | "en")}
            style={{ height: 40, borderRadius: 8 }}
          >
            <option value="ja">日本語</option>
            <option value="en">English</option>
          </select>
        </label>

        <label style={{ display: "grid", gap: 6 }}>
          <span style={{ fontWeight: 600 }}>テーマ</span>
          <select
            value={config.defaultTheme}
            onChange={(event) => handleChange("defaultTheme", event.target.value as ThemeMode)}
            style={{ height: 40, borderRadius: 8 }}
          >
            <option value="auto">システム連動</option>
            <option value="light">ライト</option>
            <option value="dark">ダーク</option>
          </select>
        </label>

        <label style={{ display: "grid", gap: 6 }}>
          <span style={{ fontWeight: 600 }}>初期色フィルタ</span>
          <select
            value={config.defaultColor}
            onChange={(event) => handleChange("defaultColor", event.target.value)}
            style={{ height: 40, borderRadius: 8 }}
          >
            {COLOR_OPTIONS.map((item) => (
              <option key={item.value} value={item.value}>
                {item.label}
              </option>
            ))}
          </select>
        </label>

        <label style={{ display: "grid", gap: 6 }}>
          <span style={{ fontWeight: 600 }}>ノスタルジーパック</span>
          <select
            value={config.nostalgiaPack}
            onChange={(event) => handleChange("nostalgiaPack", event.target.value)}
            style={{ height: 40, borderRadius: 8 }}
          >
            {PACK_OPTIONS.map((item) => (
              <option key={item.value} value={item.value}>
                {item.label}
              </option>
            ))}
          </select>
        </label>

        <label style={{ display: "grid", gap: 6, alignItems: "start" }}>
          <span style={{ fontWeight: 600 }}>今日の注目ID（カンマ区切り）</span>
          <input
            value={config.featuredIds}
            onChange={(event) => handleChange("featuredIds", event.target.value)}
            placeholder="例: 25,6,9"
            style={{
              border: "1px solid #cbd5e1",
              borderRadius: 8,
              padding: "10px 12px",
              fontSize: 16,
            }}
          />
          <small style={{ color: "#64748b" }}>
            空白なら未指定。今は「q」に流用して簡易の候補入力として使えます。
          </small>
        </label>

        <label style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <input
            type="checkbox"
            checked={config.defaultShiny}
            onChange={(event) => handleChange("defaultShiny", event.target.checked)}
          />
          <span style={{ fontWeight: 600 }}>デフォルトで色違いモード</span>
        </label>
      </section>

      <div
        style={{
          display: "flex",
          gap: 12,
          alignItems: "center",
          marginBottom: 24,
          flexWrap: "wrap",
        }}
      >
        <button
          onClick={saveConfig}
          style={buttonStyle("#0f172a", "#ffffff")}
          type="button"
        >
          保存
        </button>
        <button
          onClick={resetConfig}
          style={buttonStyle("#f1f5f9", "#0f172a")}
          type="button"
        >
          リセット
        </button>
        <button onClick={copyConfigJson} style={buttonStyle("#0ea5e9", "#ffffff")} type="button">
          JSONをコピー
        </button>
        <button onClick={copyShareUrl} style={buttonStyle("#10b981", "#ffffff")} type="button">
          プレビューリンクをコピー
        </button>
        <a
          href={shareUrl}
          style={{
            ...buttonStyle("#e11d48", "#ffffff"),
            display: "inline-flex",
            alignItems: "center",
            textDecoration: "none",
          }}
          target="_blank"
          rel="noreferrer"
        >
          Pokédexを開く
        </a>
      </div>

      {message ? <p style={{ color: "#059669", marginBottom: 20 }}>{message}</p> : null}

      <section
        style={{
          border: "1px solid #e2e8f0",
          borderRadius: 16,
          padding: 20,
          background: "#f8fafc",
        }}
      >
        <h3 style={{ marginBottom: 8 }}>生成URL</h3>
        <p
          style={{
            whiteSpace: "pre-wrap",
            wordBreak: "break-all",
            color: "#334155",
            fontFamily: "monospace",
            fontSize: 12,
          }}
        >
          {shareUrl}
        </p>
        <p style={{ marginTop: 12, color: "#64748b" }}>
          ※ 管理画面の設定はローカル保存のため、この端末内でのみ有効です。
        </p>
      </section>
    </main>
  );
}

function buttonStyle(bg: string, fg: string): CSSProperties {
  return {
    background: bg,
    color: fg,
    borderRadius: 8,
    border: "none",
    padding: "10px 14px",
    fontWeight: 600,
    cursor: "pointer",
  };
}
