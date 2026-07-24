# gilfoyle-demo-app

The payload for the end-to-end gilfoyle demo: department has an idea → pings `@gilfoyle` in
Slack → infra spins up → this repo's push to `main` triggers `.github/workflows/deploy.yml` →
the page below lands on the real ALB URL.

No framework, no dependencies — `server.js` is a single Node `http` server that renders the
page inline (env vars `PROJECT_NAME`/`ENVIRONMENT_ID`, injected by the gilfoyle-provisioned
container, get stamped into the page live so it's provably not a static mockup).

## Local run

```bash
PORT=8080 PROJECT_NAME=demo-app ENVIRONMENT_ID=local node server.js
```

## Deploy

Push to `main`. The workflow builds the Docker image, pushes it to the ECR repo gilfoyle
created for this environment, and force-deploys the ECS service — no AWS keys stored in
GitHub, auth is via OIDC (`arn:aws:iam::465105354837:role/gilfoyle-demo-app-deploy`, scoped to
this exact repo).

Currently wired to the `demo-app` environment's resources (`gilfoyle-demo-app-3879fb2a`). If
that environment gets torn down (manually or by the TTL reaper) and a new one is provisioned,
update `.github/workflows/deploy.yml`'s `env:` block with the new `EcrRepositoryName` /
`EcsClusterName` / `EcsServiceName`, and update the OIDC role's ECR/ECS resource ARNs to match.
