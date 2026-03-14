# Project Context

Tai lieu nay duoc viet nhu knowledge base cho AI va dev can hieu nhanh repo. Muc tieu la giam thoi gian re-discover architecture moi khi can tra loi cau hoi, them module, hoac sua runtime flow.

## Project identity

- Ten repo/frontend package: `shopfloor`.
- Ban chat: mot frontend shell cho kiosk/web app trong moi truong san xuat noi bo.
- Repo nay khong phai mot module nghiep vu don le; no la platform nho de host nhieu screen/module theo metadata runtime.
- Ngoai frontend, repo con chua `ShopFloorRun`, mot local Windows agent de dieu khien Chrome kiosk/web mode.
- Repo khong chua external backend business/API/Oracle proxy. Frontend chi tich hop voi no qua config.

## System boundaries

Can tach ro 3 phan:

### 1. Frontend app trong repo

Trach nhiem:

- render UI
- resolve runtime routes
- lazy-load screen modules
- goi external backend APIs
- log su kien local
- resolve device identity
- goi local kiosk agent khi can

Khong chiu trach nhiem:

- thuc thi Oracle procedure truc tiep
- quan ly browser process tren OS
- cung cap business API/backend

### 2. Local agent `ShopFloorRun` trong repo

Trach nhiem:

- mo/dong Chrome
- toggle kiosk/web mode
- host local HTTP API cho frontend
- cung cap thong tin machine/device co ban

Khong chiu trach nhiem:

- render frontend UI
- cung cap business data cho module san xuat

### 3. External backend ngoai repo

Trach nhiem duoc gia dinh:

- expose business APIs
- expose Oracle proxy API nhu `/api/call-procedure`
- expose `/api/client-ip` cho fallback device identity

Neu du lieu khong len, can luon kiem tra xem loi nam o frontend, local agent, hay external backend.

## Stack snapshot

### Frontend

- React 19
- TypeScript
- Vite
- React Router
- TanStack Query
- Dexie
- i18next
- Vite PWA
- Tailwind CSS v4

Nguon: `package.json`, `src/main.tsx`, `vite.config.ts`.

### Agent

- ASP.NET Core minimal app
- target framework `net10.0`

Nguon: `ShopFloorRun/ShopFloorRun.csproj`, `ShopFloorRun/Program.cs`.

## Boot sequence

### Frontend boot

1. `src/main.tsx` load fonts, i18n, CSS, providers.
2. `registerSW({ immediate: true })` dang ky service worker ngay khi boot.
3. `AppProviders` wrap query/provider infrastructure.
4. `AppRouter` mount top-level routes.

He qua:

- Day la PWA-capable frontend.
- App khoi dong voi cac provider global truoc khi vao module.

## Router model

### Top-level router

`src/app/router/AppRouter.tsx` co 3 nhom route chinh ben trong `AppShell`:

- `/__logs`
- `/device-config`
- `*` -> `RuntimeRoutes`

Hieu don gian:

- logs va device config la utility pages co dinh.
- tat ca screen nghiep vu di qua runtime routing.

### Runtime routing

`src/core/routes/RuntimeRoutes.tsx` la trung tam cua co che metadata-driven routing.

No lam cac viec sau:

1. load screen definitions qua `useScreenDefinitionsQuery()`
2. load entry alias routes qua `useEntryRoutesQuery()`
3. neu loading -> hien `LoadingState`
4. neu error -> hien `ErrorState`
5. render routes dong cho entries va screens

### Screen definitions vs entry aliases

`src/core/config/screens.json`

- dinh nghia screen route that
- gom `screenKey`, `route`, `title`, `isActive`

`src/core/config/entries.json`

- dinh nghia alias route than thien hoac route dac thu cho thiet bi/day chuyen
- gom `path`, `screenKey`, `routeParams`, `queryParams`

Mo hinh tinh than:

- screen = diem den chuan
- entry = shortcut runtime den screen

### Entry resolution flow

Khi user vao mot alias path, `EntryRouteResolver` se:

1. doc metadata cua entry
2. map `screenKey` sang screen route that
3. inject route params va query params
4. redirect sang route cuoi cung bang `navigate(..., { replace: true })`

Do do, neu mot alias route sai, thuong can kiem tra:

- `entries.json`
- `screens.json`
- helper build route trong `src/core/navigation/build-route.ts`

### Screen registry

`src/core/screens/screen-registry.tsx` la whitelist screen duoc phep load.

Dieu quan trong:

- Them screen moi phai cap nhat ca registry va metadata.
- Co metadata ma khong co registry -> screen khong render duoc.
- Co registry ma khong co metadata -> khong co route runtime de truy cap.

## Shell behavior

`src/app/shell/AppShell.tsx` la shell bao quanh toan bo app.

Trach nhiem:

- resolve device identity qua `useDeviceId`
- theo doi online/offline qua `useConnectivity`
- ghi log khi network state thay doi
- quyet dinh co an hay hien shell chrome

Logic an shell chrome hien tai:

- an header/banner tren route bat dau bang `/digital-twin`
- an tren `/dsf-nos`
- an tren `/__logs`

Y nghia:

- mot so screen duoc xem nhu full-screen operational views.
- utility pages hoac route moi co the can xem lai rule nay neu can header.

## Data access model

### Shared rules

- Frontend khong nen goi Oracle procedure truc tiep; no goi qua backend API/proxy.
- TanStack Query duoc dung lam data orchestration layer.
- Convention feature-level hien tai thuong la:
  - `*.api.ts`
  - `*.hooks.ts`
  - `*.types.ts`

### API config surface

`src/core/api/api-config.ts` la noi tap trung doc env:

- `baseUrl`
- `timeoutMs`
- `useMockApi`
- `fallbackToMockOnApiError`
- `digitalTwinDbName`
- `dsfNosDbName`

Can hieu rang mot so gia tri ten bien dang feature-specific vi repo hien co cac module mau cu the. Ve kien truc, day la config cho external data sources cua module.

### HTTP client

`src/core/api/http-client.ts` la shared HTTP layer.

Ky vong khi sua:

- dat timeout xu ly tai day
- giu logging/telemetry lien quan request tai lop core neu co the
- tranh duplicate fetch logic o feature component

### Oracle client

`src/core/api/oracle-client.ts` wrap external contract `/api/call-procedure`.

Dieu can nho:

- frontend dang biet kha nhieu ve package/procedure names
- day la giai doan bootstrap nhanh, khong phai ideal architecture dai han
- huong mong muon sau nay la business endpoints typed ro hon

## Module pattern

Module hien tai trong `src/features/` dong vai tro vi du reference implementation.

### Cach hieu dung

- `digital-twin` va `dsf-nos` la current modules, khong phai gioi han cua platform.
- dung chung architecture cua chung de xay module moi.

### Nhung diem dang hoc tu module hien co

- cach dat `api.ts` + `hooks.ts` + `types.ts`
- cach component page doc route params va render full-screen operational layout
- cach log / query / modal / overlay duoc tai su dung

### Dieu khong nen suy dien tu module hien co

- khong nen mac dinh moi module deu dung Oracle procedures
- khong nen mac dinh moi module deu co mock mode
- khong nen mac dinh ten DB env hien tai la ten chuan cho moi module tuong lai

## Device identity model

Code chinh: `src/core/device/device-service.ts`.

Muc tieu:

- xac dinh mot `deviceId` hop ly cho may dang chay app
- uu tien thong tin tu local agent neu co
- cho phep user ghi de bang web config page
- van co fallback neu khong co agent/backend day du

### Nguon du lieu theo thu tu uu tien

1. configured identity luu trong localStorage
2. `ShopFloorRun` qua `GET http://127.0.0.1:4567/health`
3. fallback bang generated ID + IP tu external backend `/api/client-ip`

### Storage keys quan trong

- `shopfloor.device-identity`
- `shopfloor.device-uid`

### Nguon identity co the gap

- `shopfloor-run`
- `configured-web`
- `web-fallback`

Neu co bug lien quan den device ID, can xac dinh dang o source nao truoc.

## Logging model

Code chinh:

- `src/core/logging/logger.ts`
- `src/core/logging/log-store.ts`
- `src/core/logging/log-db.ts`
- `src/core/logging/LogsPage.tsx`

Tom tat:

- log duoc luu local bang IndexedDB qua Dexie
- app co man hinh `/__logs` de xem, loc, auto-refresh, export, clear logs
- logging khong chi la console aid; no la mot utility page thuc thu cho troubleshooting tren may

Gia tri cua he thong nay:

- huu ich cho kiosk/debug tren may tai hien truong
- giup truy vet API event, network event, screenKey, route, duration

## Connectivity model

`useConnectivity` + `ConnectivityBanner` theo doi online/offline state.

`AppShell` ghi log moi lan network state doi.

Y nghia van hanh:

- app co quan tam den mat ket noi thuc te
- logs co the la nguon chinh de giai thich tai sao UI dung fallback/mock hoac khong load du lieu

## Internationalization

Project co i18n va load trong `src/main.tsx` qua `src/core/i18n/i18n`.

Thuc te hien tai:

- co ho tro `vi` va `en`
- ngon ngu duoc luu/phuc hoi client-side

Neu them text moi, kiem tra namespace/translation map thay vi hard-code string neu do la text user-facing lap lai.

## PWA behavior

`registerSW({ immediate: true })` cho thay service worker duoc dang ky ngay khi app boot.

He qua:

- can can than voi cache behavior khi debug build/deploy
- neu thay UI khong cap nhat sau deploy, service worker co the la mot huong dieu tra

## ShopFloorRun integration

### Agent topology

`ShopFloorRun` la ASP.NET Core minimal app trong thu muc rieng.

Main wiring:

- `Program.cs` configure options, services, CORS, local URL binding
- `StartupHostedService` khoi dong browser theo config
- `ChromeProcessManager` quan ly lifecycle cua Chrome
- `KioskApiEndpoints.cs` expose local HTTP API
- `MachineInfoService` lay thong tin may

### Default contract hien tai

- base URL: `http://127.0.0.1:4567`
- auth token: `shopfloor-local-secret`

POST endpoints:

- `/close-browser`
- `/toggle-browser-mode`
- `/restart-kiosk`

Health endpoint:

- `/health`

### Frontend coupling hien tai

`src/core/agent/shopfloor-run-client.ts` hard-code ca base URL lan token.

Day la mot coupling quan trong:

- doi `Run.Port` hoac `Run.AuthToken` trong `ShopFloorRun/appsettings.json`
- frontend se hong goi agent neu file client khong duoc cap nhat tuong ung

Neu can giam coupling, huong hop ly la dua cac gia tri nay vao env/runtime config.

### CORS note

`ShopFloorRun` chi allow local Vite origins nhu `http://localhost:5173` va `http://127.0.0.1:5173`.

Neu doi dev server origin/port, agent co the chan request browser-side.

## External dependency assumptions

Day la cac hop dong khong nam trong repo nhung frontend dang mong doi:

- `VITE_API_BASE_URL/api/call-procedure`
- `VITE_API_BASE_URL/api/client-ip`

Dieu nay co nghia:

- repo nay khong tu cung tu cap du lieu live
- test local thanh cong hay khong phu thuoc manh vao he thong ngoai repo

## File map

Neu can tra loi nhanh mot cau hoi, day la noi nen mo dau tien.

### App startup

- `src/main.tsx`
- `src/app/providers/AppProviders.tsx`
- `src/app/router/AppRouter.tsx`

### Runtime routing

- `src/core/routes/RuntimeRoutes.tsx`
- `src/core/routes/EntryRouteResolver.tsx`
- `src/core/config/screens.json`
- `src/core/config/entries.json`
- `src/core/screens/screen-registry.tsx`

### Device identity

- `src/core/device/device-service.ts`
- `src/core/device/useDeviceId.ts`
- `src/core/device/DeviceConfigPage.tsx`

### Logging and diagnostics

- `src/core/logging/logger.ts`
- `src/core/logging/log-store.ts`
- `src/core/logging/LogsPage.tsx`

### Navigation

- `src/core/navigation/useAppNavigation.ts`
- `src/core/navigation/useNavigationHistory.ts`
- `src/core/navigation/navigation-history.ts`
- `src/core/navigation/build-route.ts`

### Shared API layer

- `src/core/api/api-config.ts`
- `src/core/api/http-client.ts`
- `src/core/api/oracle-client.ts`

### Local kiosk agent

- `ShopFloorRun/Program.cs`
- `ShopFloorRun/appsettings.json`
- `ShopFloorRun/Services/ChromeProcessManager.cs`
- `ShopFloorRun/Services/StartupHostedService.cs`
- `ShopFloorRun/Web/KioskApiEndpoints.cs`

## Change guide

### Neu can them module moi

1. Tao feature folder trong `src/features/`.
2. Dat `api.ts`, `hooks.ts`, `types.ts`, `pages/` theo convention neu hop ly.
3. Dang ky lazy import trong `screen-registry.tsx`.
4. Them screen metadata trong `screens.json`.
5. Them alias trong `entries.json` neu can deep link operational.
6. Kiem tra shell/header behavior neu route can full-screen.

### Neu can sua route runtime

Kiem tra theo thu tu:

1. `screens.json`
2. `entries.json`
3. `EntryRouteResolver.tsx`
4. `build-route.ts`
5. `useAppNavigation.ts`

### Neu can sua browser kiosk behavior

Kiem tra:

1. `ShopFloorRun/appsettings.json`
2. `ShopFloorRun/Services/ChromeProcessManager.cs`
3. `ShopFloorRun/Web/KioskApiEndpoints.cs`
4. `src/core/agent/shopfloor-run-client.ts`
5. component UI dang goi lenh agent

### Neu can sua device identity

Kiem tra:

1. localStorage state
2. `GET /health` cua agent
3. `/api/client-ip` tu external backend
4. `DeviceConfigPage`
5. `device-service.ts`

### Neu can debug data khong len

Hoi lan luot:

1. route co resolve dung screen khong?
2. module dang dung mock hay live?
3. `VITE_API_BASE_URL` co dung khong?
4. external backend co san sang khong?
5. query hook co bi error/fallback khong?
6. logs local trong `/__logs` noi gi?

## Known gaps and technical debt

- Frontend dang biet nhieu ve Oracle procedure naming; day la coupling tam thoi.
- Cac env/data source hien tai mang ten feature-specific, chua thanh abstraction tong quat.
- Agent client hard-code local token/base URL.
- Khong co tai lieu deployment end-to-end day du trong repo.
- Khong co external backend implementation trong repo, nen local reproduction khong luon day du.
- Co tai lieu plan cu trong `docs/kiosk-agent-http-plan.md`; can doi chieu voi implementation hien tai neu thay thong tin launch URL/flow khac nhau.

## Working assumptions for future AI assistance

- Hieu repo nay nhu mot runtime-configured operational UI shell, khong phai mot single-purpose app.
- Xem cac module hien tai la examples cua platform pattern.
- Luon tach bug theo 3 lop: frontend shell, local kiosk agent, external backend.
- Khi user hoi “project nay hoat dong the nao”, uu tien mo ta architecture tong quat truoc, module cu the sau.
- Khi user hoi ve mot feature/module, kiem tra no co phai convention chung cua platform hay chi la implementation example.
- Khi user hoi “vi sao local chay khong du data”, nho rang repo nay phu thuoc vao he thong ngoai repo.
