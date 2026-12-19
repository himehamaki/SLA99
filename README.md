# SLA99

システム運用のリソース配分、教育、突発障害、リリースをテーマにしたブラウザゲームのプロトタイプです。HTML、CSS、JavaScriptのみで動作し、ビルドやnpmのインストールは不要です。

## Ubuntuで起動

GitとPython 3が必要です。未インストールの場合は、`sudo apt update && sudo apt install git python3` でインストールしてください。

```bash
git clone https://github.com/himehamaki/SLA99.git
cd SLA99
python3 -m http.server 4173 --bind 127.0.0.1
```

同じUbuntu端末のブラウザで <http://127.0.0.1:4173/> を開いてください。終了するときは、サーバーを起動した端末で `Ctrl+C` を押します。

### 同じネットワーク内の別端末から開く場合

信頼できるネットワークでのみ、次のように起動します。

```bash
python3 -m http.server 4173 --bind 0.0.0.0
```

別端末のブラウザで `http://<Ubuntu端末のIPアドレス>:4173/` を開いてください。IPアドレスはUbuntu端末で `hostname -I` を実行して確認できます。ファイアウォールを使用している場合は、信頼できるネットワークからのTCPポート4173への接続を許可する必要があります。

Pythonの簡易HTTPサーバーには認証やHTTPSがないため、インターネットへの公開には使用しないでください。公開する場合はNginxなどのWebサーバーとHTTPSを使用してください。

## 注意事項

- 現在は試作版で、基本設計書のすべてのゲームルールは実装されていません。
- ゲームの進行状況は保存されず、ページを再読み込みすると初期状態に戻ります。
