# OpenAI API key rotation

## Environment variables

| Variable | Required | Default | Purpose |
|---|---|---|---|
| `OPENAI_API_KEY` | Yes (for AI features) | — | Active OpenAI API key |
| `OPENAI_API_KEY_PREVIOUS` | No | — | Previous key during transition / rollback |
| `OPENAI_API_KEY_NEW` | Script only | — | Candidate key for `npm run rotate:openai-key` |
| `OPENAI_KEY_ROTATION_ENABLED` | No | `false` | Reminder logs only (does **not** auto-create keys) |
| `OPENAI_KEY_ROTATION_DAYS` | No | `30` | Age threshold for rotation reminders |
| `OPENAI_KEY_ROTATION_CHECK_MS` | No | `86400000` | Reminder check interval |

Never commit real keys. Never put keys in the database, frontend responses, or application logs.

## Important OpenAI limitation

OpenAI Admin APIs can list/retrieve/**delete** project API keys (with a separate Admin key), but **cannot create** project API keys programmatically. This project therefore implements **application-side rotation readiness**:

1. Create the new key in the [OpenAI dashboard](https://platform.openai.com/api-keys)
2. Validate and activate via our script/service
3. Persist env/secret manager values
4. Revoke the old key manually in the dashboard after a short transition

## Normal rotation procedure

1. Create a **new** project API key in OpenAI (keep the old key active).
2. From `server/`:

```bash
OPENAI_API_KEY_NEW=sk-proj-... npm run rotate:openai-key
```

3. On success, update production secrets (and local `.env` if used):

```bash
OPENAI_API_KEY=<new-key>
OPENAI_API_KEY_PREVIOUS=<old-key>
```

4. Restart **all** Node instances (runtime override is in-memory only).
5. Smoke-test an AI endpoint.
6. After the transition window (e.g. a few hours/days), revoke the previous key in OpenAI and remove `OPENAI_API_KEY_PREVIOUS` when no longer needed.

## Emergency compromised-key procedure

If a key may be leaked:

1. **Immediately** create a new key in the OpenAI dashboard.
2. **Revoke/delete** the compromised key in OpenAI (do not wait for the normal transition if abuse is likely).
3. Set `OPENAI_API_KEY` to the new key in production secrets; clear or update `OPENAI_API_KEY_PREVIOUS`.
4. Restart/reload all affected servers.
5. Review OpenAI usage / billing for unexpected activity.
6. Investigate how the secret leaked (chat logs, `.env` commits, hosting panels, debug logs).
7. Rotate any other exposed credentials discovered in the same incident.

## Rollback

If the new key fails after deploy:

1. Set `OPENAI_API_KEY` back to the previous working key (from `OPENAI_API_KEY_PREVIOUS` or your secret history).
2. Restart servers.
3. Confirm AI endpoints work.
4. Investigate and re-attempt rotation only after the new key validates.

## Production deployment steps

1. Store keys only in the host secret manager / protected `.env` (never Git).
2. Prefer `OPENAI_API_KEY` without quotes or trailing `;`.
3. Keep `OPENAI_KEY_ROTATION_ENABLED=false` unless you want reminder logs.
4. Protect `/api/admin/openai-key-status` with existing admin auth (fingerprints only).

## Status endpoint

`GET /api/admin/openai-key-status` (admin JWT required) returns safe metadata only, for example:

```json
{
  "configured": true,
  "rotationEnabled": false,
  "lastRotationAt": "2026-09-29T12:00:00.000Z",
  "activeKeyFingerprint": "****7f2a"
}
```

## Architecture notes

- `services/openaiKeyProvider.js` — single source for active/previous keys + fingerprints
- `services/openaiClient.js` — shared OpenAI SDK client
- `services/openaiKeyRotationService.js` — validate / activate / status / file lock / reminders
- Concurrent rotations are blocked with `server/data/openai-rotation.lock`
- Rotation state file stores **fingerprints and timestamps only**, never raw keys
