# GEARBOx front end application prototype

A simple prototype for the GEARBOx's client-side application, powered by [React](https://reactjs.org/) and [Tailwind CSS](https://tailwindcss.com/).

The primary goal of this prototype is to facilitate the GEARBOx development team's efforts to iterate on different ideas for designing and implementing user interface to the GEARBOx service. The GEARBOx project is still at its early stage, and the scope of this prototype UI application is currently limited to modeling the client-side interactions without sending requests to GEARBOx back end services.

For more information on the GEARBOx project, please refer to materials on [this shared folder by Box](https://uchicago.app.box.com/folder/61411306153) (permission required).

This project was bootstrapped with [Create React App](https://github.com/facebook/create-react-app).

## Environment Variables

Address autocomplete is served by `gearbox-middleware` at
`/gearbox-middleware/address-autocomplete`, which proxies Geoapify server side. The
browser never receives the Geoapify API key, so no key is needed here for local
development or in production. The key is configured on the middleware instead.

### Production deployment endpoint (`DEPLOY_PRODUCTION_DATA_URL`)

The admin "deploy staged trials to production" action POSTs to this one
endpoint (the matching service's `/gearbox/deploy-prod-data`), which copies the
staged data files to the production bucket. There is no separate refresh call:
the production middleware polls the bucket and reloads by itself, typically
within a few minutes. This is a runtime setting: the container env var of the
same name is written into `runtime-config.js` by `dockerStart.sh` and read from
`window.RUNTIME_CONFIG` in `src/api/productionDeployment.ts`. If it is empty,
the action fails with "Production deployment endpoint is not configured."

- **Gen3 deployment:** set `deploy_production_data_url` in the `global` block
  of the manifest (e.g. `/gearbox/deploy-prod-data`). `portal-deploy.yaml` in
  cloud-automation passes it to the pod. Use a path reachable from the portal's
  origin (e.g. a relative path through the gateway); a URL on another domain
  would need CORS.
- **Local development:** set it in `public/runtime-config.js`.

### Admin tools (`ENABLE_ADMIN_TOOLS`)

The admin tools (the "Admin" menu entry and the `/admin` pages) use the
gearbox-matching service (`/gearbox/*`), which is not deployed in every
environment. They are on by default; set the container env var
`ENABLE_ADMIN_TOOLS=false` where that service is not deployed. The menu entry
is then hidden and `/admin` redirects to the home page. Only the string
`false` (any case) turns them off; unset or empty keeps them on. It is a
runtime setting written into `runtime-config.js` by `dockerStart.sh` (read in
`src/adminTools.ts`), so a container restart is enough.

Independently of the setting, a failure while rendering an admin tool shows an
"could not be displayed" message inside the admin page instead of blanking
the whole app. The matching form itself only uses `gearbox-middleware`.

- **Gen3 deployment:** set `enable_admin_tools` in the `global` block of the
  manifest (cloud-automation), or `global.enableAdminTools` (gen3-helm).
- **Local development:** set it in `public/runtime-config.js`.

### Enhanced matching UI (`REACT_APP_ENHANCED_UI`)

The three-panel matching form with typeahead field search is toggled at
runtime, not build time. Set the container env var `REACT_APP_ENHANCED_UI=true`
and `dockerStart.sh` writes it into `runtime-config.js` as
`window.RUNTIME_CONFIG.ENHANCED_UI`, which `App.tsx` and `Layout.tsx` read. Any
value other than the string `true` (including unset) keeps the original form.
Changing it only needs a container restart, not a rebuild, so one image can
serve environments with different settings.

- **Gen3 deployment:** add `"react_app_enhanced_ui": "true"` to the `global`
  block of the manifest. `portal-deploy.yaml` in cloud-automation passes it to
  the pod as `REACT_APP_ENHANCED_UI`.
- **Local development (`npm start`):** `dockerStart.sh` is not used, so set
  `ENHANCED_UI: 'true'` in `public/runtime-config.js` instead (don't commit it).

### PHI saved inputs (`ENABLE_PHI`)

Controls whether the matching page shows all saved patient inputs ("Select saved
input") or only the latest one. Env values are strings, so only the string
`true` enables it; `false`, empty or unset keep it disabled. It is read at
runtime: the container env var `ENABLE_PHI` is written into `runtime-config.js`
by `dockerStart.sh` (falling back to the build-time `ENABLE_PHI` in
`.env.production`). Keep it in sync with `ENABLE_PHI` on the middleware.

- **Gen3 deployment:** set `enable_phi` in the `global` block of the manifest.
  `portal-deploy.yaml` in cloud-automation passes it to the pod.

### Google Analytics ID and registration access code

`REACT_APP_GA_TRACKING_ID` and `REACT_APP_ACCESS_CODE` are also read at
runtime: the container env vars of the same names are written into
`runtime-config.js` (as `GA_TRACKING_ID` and `ACCESS_CODE`) by `dockerStart.sh`,
and take precedence over the build-time values in `.env.production`. Empty or
unset falls back to the build-time value. `REACT_APP_ACCESS_CODE` is a regular
expression the access-code field must match; it is visible to every visitor, so
it is not a secret. `REACT_APP_VERSION` is deliberately build-time only (set from
`package.json` by the npm scripts).

- **Gen3 deployment:** set `react_app_ga_tracking_id` and/or
  `react_app_access_code` in the `global` block of the manifest;
  `portal-deploy.yaml` / `portal-root-deploy.yaml` in cloud-automation pass them
  to the pod.

## Available Scripts

The app is built with [Vite](https://vite.dev) (Node 22.12+ or 20.19+ required) and tested with [Vitest](https://vitest.dev).

In the project directory, you can run:

### `npm start`

Runs the app in the development mode.<br />
Open [http://localhost:3000](http://localhost:3000) to view it in the browser.

The page will hot-reload if you make edits. Run `npm run typecheck` for type errors.

### `npm test`

Launches the test runner (Vitest) in watch mode. Use `npx vitest run` for a single run.

### `npm run build`

Builds the app for production to the `build` folder.<br />
The build is minified and the filenames include the hashes.

### `npm run storybook`

Runs Storybook on [http://localhost:9009](http://localhost:9009).

### Environment variables

Build-time variables keep their previous names and are read from the environment or `.env*` files:
`REACT_APP_GA_TRACKING_ID`, `REACT_APP_ACCESS_CODE`, `REACT_APP_VERSION` (set by the npm scripts) and `ENABLE_PHI`. Set `PUBLIC_URL` to serve the app from a sub-path.

## Contribute

`npx prettier [filepath] -w`

## Running the Application with Docker

This repository includes a Dockerfile and a startup script that build the app and serve the production build with nginx (nginx listens on port 80 inside the container).

Build the Docker image:

```bash
docker build -t gearbox-frontend .
```

Run the container (example maps container port 80 to host port 8080):

```bash
docker run --rm -p 8080:80 gearbox-frontend
```

After the container starts, open the app in your browser at:

http://localhost:8080

You can also map to a different host port (for example `-p 80:80`) if preferred.


