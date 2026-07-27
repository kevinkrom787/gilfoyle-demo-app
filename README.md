# infra-agent-website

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
created for this environment, force-deploys the ECS service, waits for it to actually report
healthy, then pings the Slack thread the environment was requested from with the live URL —
no AWS keys stored in GitHub, auth is via OIDC (scoped to this exact repo).

The `env:` block in `.github/workflows/deploy.yml` (`ECR_REPOSITORY`, `ECS_CLUSTER`,
`ECS_SERVICE`, `AWS_ROLE_ARN`, `API_URL`, `SLACK_CHANNEL_ID`, `SLACK_THREAD_TS`) is
per-environment — repaste the whole block from gilfoyle's provisioning reply whenever this
environment gets torn down (manually or by the TTL reaper) and re-provisioned, and update the
OIDC role's ECR/ECS resource ARNs to match. See the gilfoyle repo's README for the OIDC role
setup and the Slack-notify wiring.

The Slack notify step also needs a `SLACK_BOT_TOKEN` repo secret (Settings → Secrets and
variables → Actions) — same value as gilfoyle's own bot token. That's a one-time setup per
repo, not per-environment: it lets this repo's CI post to Slack as gilfoyle in that channel,
same trust level as the AWS role already configured here.
