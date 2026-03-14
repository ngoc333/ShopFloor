# ShopFloor

ShopFloor la mot nen tang giao dien noi bo cho mo hinh kiosk/web trong moi truong san xuat. Repo nay khong dong vai tro mot man hinh duy nhat; no cung cap mot frontend co the nap module theo cau hinh runtime, ket noi den backend ben ngoai, va phoi hop voi mot local agent de dieu khien trinh duyet kiosk tren Windows.

## Project scope

- Frontend app: ung dung React + TypeScript + PWA de hien thi cac module van hanh noi bo.
- Local kiosk agent: `ShopFloorRun`, mot ung dung `.NET 10` chay local de mo/doi che do Chrome kiosk.
- External backend: he thong API/Oracle proxy nam ngoai repo, duoc frontend goi qua `VITE_API_BASE_URL`.

Noi cach khac, repo nay la mot shell ung dung co the hosting nhieu screen/module khac nhau. Cac module hien co chi la vi du trien khai, khong phai dinh nghia co dinh cua toan bo project.

## High-level architecture

```text
Windows machine
  -> ShopFloorRun (.NET local agent)
     -> starts Chrome in kiosk/web mode
     -> exposes local HTTP API on 127.0.0.1

Chrome / Browser
  -> ShopFloor frontend (React + Vite + PWA)
     -> loads runtime route metadata from JSON
     -> lazy-loads registered screens/modules
     -> calls external backend via VITE_API_BASE_URL
     -> optionally calls ShopFloorRun for kiosk actions

External backend
  -> business APIs / Oracle proxy APIs
  -> not implemented in this repo
```

## Core ideas

### 1. Runtime-configured screens

Thay vi hard-code toan bo route trong router, project dung 2 lop metadata:

- `src/core/config/screens.json`: danh sach screen route that.
- `src/core/config/entries.json`: danh sach alias route de map nhanh den screen.

Vi du:

- screen route that: `/dsf-nos/:lineCode`
- alias route: `/dsf-nos-014`

Khi nguoi dung vao alias route, app se resolve metadata va redirect sang route that voi params/query params tu cau hinh runtime.

### 2. Frontend shell + feature modules

App duoc chia thanh cac lop:

- `src/app/`: khoi dong app, providers, top-level router.
- `src/core/`: infrastructure nhu routing, API client, logging, connectivity, device identity.
- `src/features/`: cac module/man hinh nghiep vu.
- `src/shared/`: component va utility tai su dung.

### 3. Kiosk-aware deployment

Project ho tro 2 cach van hanh:

- web mode: chay frontend nhu mot web app thong thuong.
- kiosk mode: frontend duoc mo bang Chrome do `ShopFloorRun` quan ly.

Frontend co the gui lenh local den agent de dong browser, doi qua lai giua kiosk/web, hoac restart kiosk.

## Main components

### Frontend app

Cong nghe chinh:

- React 19
- TypeScript
- Vite
- React Router
- TanStack Query
- Dexie
- i18next
- Vite PWA

Chuc nang nen tang hien co:

- runtime routing theo metadata
- lazy loading screen modules
- local logging va export logs
- device identity resolution
- connectivity banner / online-offline tracking
- shell co the an/hien header tuy theo route

### ShopFloorRun

`ShopFloorRun` la local agent chay tren Windows:

- doc config tu `ShopFloorRun/appsettings.json`
- mo Chrome voi che do `Kiosk` hoac `Web`
- host HTTP API local tai `127.0.0.1:<Port>`
- tra ve thong tin may/device qua `GET /health`
- nhan lenh browser control qua cac `POST` endpoint

Project nay dac biet huu ich khi man hinh can tu dong mo khi login Windows hoac can khoa UI trong kiosk mode.

### External backend

Frontend mong doi mot backend ben ngoai cung cap API tai `VITE_API_BASE_URL`, vi du:

- business APIs
- Oracle procedure proxy APIs
- client IP resolution

Repo nay khong chua service do, nen khi phat trien local can hieu ro phan nao co the chay mock, phan nao can he thong live.

## Current modules

Nhung module hien co trong repo chi la vi du cho co che module-based cua he thong:

- `digital-twin`
- `dsf-nos`
- `logs`
- `device-config`

Ban co the them screen/module moi bang cach:

1. tao page trong `src/features/`
2. dang ky lazy import trong `src/core/screens/screen-registry.tsx`
3. them metadata vao `src/core/config/screens.json`
4. tuy chon them alias vao `src/core/config/entries.json`

## Local development

### Requirements

- Node.js va npm
- .NET 10 SDK neu can chay `ShopFloorRun`
- Chrome neu can test kiosk/web switching local
- backend/API access neu module cua ban can live data

### Frontend setup

1. Cai dependencies:

```bash
npm install
```

2. Tao file env local tu mau:

```bash
copy .env.example .env
```

3. Chay dev server:

```bash
npm run dev
```

4. Build production bundle:

```bash
npm run build
```

5. Preview build:

```bash
npm run preview
```

### ShopFloorRun setup

Chay local agent:

```bash
dotnet run --project ShopFloorRun/ShopFloorRun.csproj
```

Khi chay, agent se:

- bind local API theo `Run.Port`
- mo Chrome theo `Run.StartupMode`
- su dung URL frontend trong `Run.AppUrl`

Neu ban chi lam viec voi UI shell, route metadata, hoac nhung module co mock data, ban co the khong can chay `ShopFloorRun`.

## Environment variables

Frontend doc env tu `.env` / `.env.local`.

| Variable | Purpose | Default/example |
| --- | --- | --- |
| `VITE_API_BASE_URL` | base URL cua external backend | `http://vjweb.dskorea.com:9090` |
| `VITE_API_TIMEOUT_MS` | timeout cho HTTP client | `30000` |
| `VITE_USE_MOCK_API` | bat mock mode cho cac module co ho tro | `true` trong file mau |
| `VITE_FALLBACK_TO_MOCK_ON_API_ERROR` | fallback sang mock neu live API loi | `true` |
| `VITE_DIGITAL_TWIN_DB_NAME` | ten DB/pool cho module can du lieu digital twin | `LMES` |
| `VITE_DSF_NOS_DB_NAME` | ten DB/pool cho module can du lieu DSF NOS | `SEPHIROTH` |

Luu y:

- khong phai moi module deu co mock mode.
- gia tri env phan anh hop dong hien tai voi backend ben ngoai.

## ShopFloorRun configuration

Config local agent nam trong `ShopFloorRun/appsettings.json`.

| Key | Purpose |
| --- | --- |
| `Run.DeviceId` | device ID uu tien su dung neu muon gan co dinh cho may |
| `Run.ChromePath` | duong dan den Chrome |
| `Run.AppUrl` | URL frontend ma agent se mo |
| `Run.Port` | port local API |
| `Run.AuthToken` | bearer token yeu cau cho cac POST command |
| `Run.StartupMode` | `Kiosk` hoac `Web` |
| `Run.KioskUserDataDir` | profile folder cho kiosk mode |
| `Run.WebUserDataDir` | profile folder cho web mode |
| `Run.KillDelayMs` | delay sau khi dong browser |
| `Run.LaunchDelayMs` | delay truoc khi mo browser moi |

Mac dinh hien tai:

- local API: `http://127.0.0.1:4567`
- launch URL: `http://localhost:5173/digital-twin`
- bearer token: `shopfloor-local-secret`

## Local kiosk API

`ShopFloorRun` hien expose cac endpoint:

- `GET /health`
- `POST /close-browser`
- `POST /toggle-browser-mode`
- `POST /restart-kiosk`

Tat ca `POST` request yeu cau header:

```http
Authorization: Bearer <Run.AuthToken>
```

Frontend client hien dang mac dinh dong bo voi config nay trong `src/core/agent/shopfloor-run-client.ts`. Neu doi `Port` hoac `AuthToken` ben agent, can dam bao frontend cung cap nhat theo.

## Project structure

```text
.
|-- README.md
|-- docs/
|   |-- kiosk-agent-http-plan.md
|   `-- project-context.md
|-- public/
|-- src/
|   |-- app/
|   |-- core/
|   |-- features/
|   `-- shared/
|-- ShopFloorRun/
|   |-- Models/
|   |-- Services/
|   `-- Web/
|-- package.json
`-- vite.config.ts
```

## How to extend the project

### Them screen/module moi

- tao page va logic trong `src/features/<module>/`
- dang ky screen trong `src/core/screens/screen-registry.tsx`
- them route metadata trong `src/core/config/screens.json`
- neu can deep-link than thien, them alias trong `src/core/config/entries.json`

### Them integration moi

- dat HTTP client dung chung trong `src/core/api/`
- giu feature layer o `api.ts`, `hooks.ts`, `types.ts`
- uu tien mapping data tai feature layer thay vi lam rop business logic trong component

## Deployment notes

- Frontend build output nam trong `dist/`.
- `ShopFloorRun` co the duoc dung nhu launcher local tren may Windows.
- External backend phai san sang truoc neu module cua ban khong co mock mode.
- Cau hinh auto-start Windows, phat hanh executable, va van hanh thuc te cua agent nen duoc xac dinh rieng theo moi truong trien khai.

## Known limitations

- Repo nay khong chua external backend/API server.
- Mot so module hien tai phu thuoc live Oracle-backed API.
- Frontend agent client dang hard-code local base URL va token thay vi doc tu env/config runtime.
- Tai lieu agent chi tiet nhat hien nam trong `docs/kiosk-agent-http-plan.md`.

## Docs for humans vs AI

- Ban dang doc `README.md`: tai lieu tong quan de bat ky ai cung hieu project.
- Neu can hieu sau kien truc, flow, dependency, va diem can luu y khi sua code, doc `docs/project-context.md`.
