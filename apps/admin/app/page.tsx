export default function Home() {
  return (
    <main style={{ maxWidth: 800, margin: "80px auto", padding: 24 }}>
      <h1>管理画面 (admin)</h1>
      <p>
        ここは admin アプリです。将来、図鑑に表示するデータの補助設定やフラグ管理
        などを作る場所にします。
      </p>
      <ul style={{ marginTop: 16, lineHeight: 1.8 }}>
        <li>表示除外ポケモン設定</li>
        <li>タグ・カテゴリ管理</li>
        <li>表示順・入替ルール管理</li>
      </ul>
      <p style={{ marginTop: 24 }}>
        PokeAPI 側の取得は、`@pokemon-encyclopedia/poke-client` 共有パッケージで
        行う想定です。
      </p>
    </main>
  );
}
