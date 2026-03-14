# ShopFloorRun Plan (.NET 10)

## Muc tieu

- Giu cach mo `Chrome --kiosk` nhu hien tai.
- `ShopFloor` frontend van chi co 1 giao dien duy nhat.
- Double click dong ho trong `DigitalTwinHeaderBar` se dong browser hien tai.
- Double click title trong `DigitalTwinHeaderBar` se chuyen doi giua:
  - browser kiosk
  - browser thuong
- Mot app nen `.NET 10` ten `ShopFloorRun` se nhan lenh local va dieu khien Chrome.

## Kien truc de xuat

```text
Windows login
  -> ShopFloorRun.exe auto start
    -> mo Chrome theo StartupMode
    -> host HTTP local API tai 127.0.0.1:4567

ShopFloor frontend
  -> double click dong ho
     -> POST /close-browser
  -> double click title
     -> POST /toggle-browser-mode

ShopFloorRun
  -> dong browser hien tai
  -> hoac dong browser hien tai va mo lai o mode con lai
```

## Vi sao chon background app thay vi Windows Service

- Chay cung user session nen dieu khien Chrome de hon.
- Don gian de auto-start bang Startup folder.
- Debug nhanh hon service.

## Cau truc project hien tai

```text
ShopFloorRun/
  Program.cs
  appsettings.json
  Models/
    BrowserMode.cs
    RunOptions.cs
  Services/
    ChromeProcessManager.cs
    StartupHostedService.cs
  Web/
    KioskApiEndpoints.cs
```

## Config hien tai

`ShopFloorRun/appsettings.json`

```json
{
  "Run": {
    "ChromePath": "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
    "AppUrl": "http://localhost:5173/launch/digital-twin",
    "Port": 4567,
    "AuthToken": "shopfloor-local-secret",
    "StartupMode": "Kiosk",
    "KioskUserDataDir": "C:\\ShopFloor\\chrome-kiosk-profile",
    "WebUserDataDir": "C:\\ShopFloor\\chrome-web-profile",
    "KillDelayMs": 300,
    "LaunchDelayMs": 500
  }
}
```

## Chrome launch strategy

### Kiosk mode

```text
chrome.exe --kiosk --disable-infobars --no-first-run --disable-session-crashed-bubble --autoplay-policy=no-user-gesture-required --user-data-dir="C:\ShopFloor\chrome-kiosk-profile" http://localhost:5173/launch/digital-twin
```

### Web mode

```text
chrome.exe --user-data-dir="C:\ShopFloor\chrome-web-profile" http://localhost:5173/launch/digital-twin
```

## HTTP local API hien tai

Bind duy nhat tai:

- `http://127.0.0.1:4567`

### Endpoints

- `GET /health`
- `POST /close-browser`
- `POST /toggle-browser-mode`
- `POST /restart-kiosk`

### Auth

Tat ca `POST` yeu cau:

```http
Authorization: Bearer shopfloor-local-secret
```

## API contract hien tai

### `GET /health`

Response:

```json
{
  "status": "ok",
  "mode": "kiosk",
  "browserRunning": true,
  "chromePid": 12345
}
```

### `POST /close-browser`

Response:

```json
{
  "success": true,
  "mode": "stopped"
}
```

### `POST /toggle-browser-mode`

Response:

```json
{
  "success": true,
  "mode": "web"
}
```

### `POST /restart-kiosk`

Response:

```json
{
  "success": true,
  "mode": "kiosk"
}
```

## Flow hien tai

### Startup

- `ShopFloorRun` doc config.
- Tu tao profile folders neu can.
- Mo Chrome theo `StartupMode`.
- Khoi dong local HTTP API.

### Close browser

- Frontend double click dong ho.
- `POST /close-browser` duoc gui den agent.
- Agent dong browser hien tai va set mode `stopped`.

### Toggle browser mode

- Frontend double click title.
- `POST /toggle-browser-mode` duoc gui den agent.
- Neu dang `kiosk` -> agent dong kiosk va mo web.
- Neu dang `web` -> agent dong web va mo kiosk.

## Frontend integration hien tai

Trong `ShopFloor` frontend:

- `src/core/agent/shopfloor-run-client.ts`
  - `requestCloseBrowser()`
  - `requestToggleBrowserMode()`
- `DigitalTwinHeaderBar`
  - double click clock -> `/close-browser`
  - double click title -> `/toggle-browser-mode`

## Ket qua da test

Da test truc tiep tren may local:

- `GET /health` tra duoc mode va PID
- `POST /close-browser` dong browser hien tai thanh cong
- `POST /toggle-browser-mode` chuyen duoc:
  - `stopped -> kiosk`
  - `kiosk -> web`

## Viec can lam tiep neu dua vao van hanh

1. Tao shortcut/Startup entry de `ShopFloorRun` tu chay khi login
2. Quy dinh ro browser nao la browser do agent quan ly
3. Neu can, them file log rieng ra `%LocalAppData%\\ShopFloor\\logs`
4. Neu can, them tray icon admin cho `ShopFloorRun`
