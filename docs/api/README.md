# Samarchik World v0.2 · Friends & Messaging

[OpenAPI 3.1 contract](openapi.yaml) · [JSON files](examples/) · [Real-time events](#real-time-events) · [Errors](#errors)

**Design draft.** The proposed HTTP routes use `/api/v1`. These fixtures are for parallel development. The current Kotlin prototype and GitHub Pages preview do not serve these routes. No deployed backend or credentials are needed to read the examples.

## Start here

- **Porsche / JavaScript** — use the linked response files as mock HTTP bodies. Use `data` for the screen and `meta` for pagination. For the chat UI, begin with [inbox](examples/messaging/listConversations.response.json), [history](examples/messaging/listMessages.response.json), [sticker](examples/messaging/sendMessage.sticker.response.json) and [incoming message](examples/events/message.created.json). Match optimistic messages by `clientMessageId` and persisted ones by `id`.
- **Ant / Kotlin** — import [openapi.yaml](openapi.yaml) into an OpenAPI 3.1 viewer. Use the operation IDs for mapping routes, request schemas for parsing, and response fixtures for future contract tests. Resolve caller identity from the access token. All examples are embedded in the YAML as well as stored in separate JSON files.
- **Together** — agree on contract changes in one pull request covering both the YAML and the corresponding examples. Keep the schema and JSON in sync before either side depends on a new field.

### Suggested walkthrough

1. Start as Ant and inspect Porsche’s profile. Send a request. Switch to Porsche for the incoming list, notification and acceptance.
2. Return to Ant. Open the direct chat and send a message. The history shows Porsche’s reply and Ant’s sticker. The inbox and read receipt show the earlier state before the sticker.
3. Request an exchange with Yui. Have Yui accept. Separately, schedule a COIL session with Yui and Lucas. The start example assumes both invitees accepted.
4. Compare the clean and flagged finish responses as alternative outcomes. Only the clean example produces a claimable pack. Claim the pack before showing the unlock event.

The files are snapshots. Blocking, removal, deletion, reporting and failed requests are independent test cases. Names, affiliations and enrollment are fictional. Sticker URLs under `example.invalid` are deliberate placeholders. Use a local image or the sticker text for mockups. Replace the sample session date with a future timestamp for eventual live tests.

### Decisions to review together

- The target local server is `http://localhost:8382/api/v1`. The published frontend is a separate client. All operations assume a Supabase Auth bearer token. No sample contains a real token.
- All IDs are UUID strings. UTC timestamps use a trailing `Z`. Render them in the student’s local timezone. Thai and international programs use the same schema.
- Direct conversations require accepted friends. Exchange partners and COIL members can chat in their own rooms without a friendship. The caller is implicit in new conversations and COIL invitations.
- Lists return `data` and `meta`. Omit `cursor` initially and use `nextCursor` unchanged, retaining the same filters. Responses with `204` have no JSON body. Reopening an existing direct chat and retrying the same send may return `200` instead of `201`.
- The proposed nickname limit is 28 characters and text messages allow 4,000. Friendship requests from shared activities require a source ID. The draft leaves scoring weights, transport provider and live deployment URL open.
- HTTP and event samples share identifiers. Response properties may differ by caller, particularly `reactedByMe`, unread counts and rewards. Never broadcast a personalized payload to a whole room unchanged.

## HTTP examples

The links open raw JSON bodies without HTTP headers or a wrapper for the method and URL. Check the matching operation in the YAML for parameter examples, status codes and validation rules.

### Profiles

| Route | Operation | JSON bodies |
| --- | --- | --- |
| `POST /profiles` | `createProfile` | [request](examples/profiles/createProfile.request.json) · [response](examples/profiles/createProfile.response.json) |
| `GET /users/me` | `getMe` | [response](examples/profiles/getMe.response.json) |
| `PATCH /users/me` | `updateMe` | [request](examples/profiles/updateMe.request.json) · [response](examples/profiles/updateMe.response.json) |
| `GET /users/{userId}` | `getStudent` | [response](examples/profiles/getStudent.response.json) |
| `GET /users/search` | `searchStudents` | [response](examples/profiles/searchStudents.response.json) |
| `GET /universities` | `listUniversities` | [response](examples/profiles/listUniversities.response.json) |
| `GET /universities/{id}/programs` | `listPrograms` | [response](examples/profiles/listPrograms.response.json) |

### Friends

| Route | Operation | JSON bodies |
| --- | --- | --- |
| `POST /friends/requests` | `requestFriend` | [request](examples/friends/requestFriend.request.json) · [response](examples/friends/requestFriend.response.json) |
| `GET /friends/requests` | `listFriendRequests` | [response](examples/friends/listFriendRequests.response.json) |
| `PATCH /friends/requests/{id}` | `respondToFriendRequest` | [request](examples/friends/respondToFriendRequest.request.json) · [response](examples/friends/respondToFriendRequest.response.json) |
| `GET /friends` | `listFriends` | [response](examples/friends/listFriends.response.json) |
| `DELETE /friends/{userId}` | `removeFriend` | 204 · no body |
| `GET /blocks` | `listBlocks` | [response](examples/friends/listBlocks.response.json) |
| `POST /blocks` | `blockStudent` | [request](examples/friends/blockStudent.request.json) · [response](examples/friends/blockStudent.response.json) |
| `DELETE /blocks/{userId}` | `unblockStudent` | 204 · no body |

### Messaging

| Route | Operation | JSON bodies |
| --- | --- | --- |
| `POST /conversations` | `openConversation` | [request](examples/messaging/openConversation.request.json) · [response](examples/messaging/openConversation.response.json) |
| `GET /conversations/{id}` | `getConversation` | [response](examples/messaging/getConversation.response.json) |
| `GET /conversations` | `listConversations` | [response](examples/messaging/listConversations.response.json) |
| `POST /conversations/{id}/messages` | `sendMessage` | [text request](examples/messaging/sendMessage.text.request.json) · [sticker request](examples/messaging/sendMessage.sticker.request.json) · [text response](examples/messaging/sendMessage.text.response.json) · [sticker response](examples/messaging/sendMessage.sticker.response.json) |
| `GET /conversations/{id}/messages` | `listMessages` | [response](examples/messaging/listMessages.response.json) |
| `PATCH /messages/{id}` | `editMessage` | [request](examples/messaging/editMessage.request.json) · [response](examples/messaging/editMessage.response.json) |
| `DELETE /messages/{id}` | `deleteMessage` | 204 · no body |
| `PUT /messages/{id}/reactions` | `setReaction` | [request](examples/messaging/setReaction.request.json) · [response](examples/messaging/setReaction.response.json) |
| `DELETE /messages/{id}/reactions` | `removeReaction` | 204 · no body |
| `PUT /conversations/{id}/read` | `markRead` | [request](examples/messaging/markRead.request.json) · [response](examples/messaging/markRead.response.json) |

### Stickers

| Route | Operation | JSON bodies |
| --- | --- | --- |
| `GET /sticker-packs` | `listStickerPacks` | [response](examples/stickers/listStickerPacks.response.json) |
| `GET /sticker-packs/{id}` | `getStickerPack` | [response](examples/stickers/getStickerPack.response.json) |
| `GET /users/me/sticker-packs` | `listOwnedPacks` | [response](examples/stickers/listOwnedPacks.response.json) |
| `POST /sticker-packs/{id}/claim` | `claimStickerPack` | [response](examples/stickers/claimStickerPack.response.json) |
| `GET /users/me/stickers/recent` | `listRecentStickers` | [response](examples/stickers/listRecentStickers.response.json) |

### Exchange

| Route | Operation | JSON bodies |
| --- | --- | --- |
| `GET /matches` | `listMatches` | [response](examples/exchange/listMatches.response.json) |
| `POST /exchanges` | `requestExchange` | [request](examples/exchange/requestExchange.request.json) · [response](examples/exchange/requestExchange.response.json) |
| `PATCH /exchanges/{id}` | `respondToExchange` | [request](examples/exchange/respondToExchange.request.json) · [response](examples/exchange/respondToExchange.response.json) |

### COIL

| Route | Operation | JSON bodies |
| --- | --- | --- |
| `GET /coil/sessions` | `listSessions` | [response](examples/coil/listSessions.response.json) |
| `POST /coil/sessions` | `scheduleSession` | [request](examples/coil/scheduleSession.request.json) · [response](examples/coil/scheduleSession.response.json) |
| `GET /coil/sessions/{id}` | `getSession` | [response](examples/coil/getSession.response.json) |
| `PATCH /coil/sessions/{id}/invitation` | `respondToSession` | [request](examples/coil/respondToSession.request.json) · [response](examples/coil/respondToSession.response.json) |
| `POST /coil/sessions/{id}/start` | `startSession` | [response](examples/coil/startSession.response.json) |
| `POST /coil/sessions/{id}/finish` | `finishSession` | [completed request](examples/coil/finishSession.completed.request.json) · [flagged request](examples/coil/finishSession.flagged.request.json) · [completed response](examples/coil/finishSession.completed.response.json) · [flagged response](examples/coil/finishSession.flagged.response.json) |
| `GET /users/me/progress` | `getProgress` | [response](examples/coil/getProgress.response.json) |

### Notifications

| Route | Operation | JSON bodies |
| --- | --- | --- |
| `GET /notifications` | `listNotifications` | [response](examples/notifications/listNotifications.response.json) |
| `PATCH /notifications/{id}` | `readNotification` | [request](examples/notifications/readNotification.request.json) · [response](examples/notifications/readNotification.response.json) |

### Moderation

| Route | Operation | JSON bodies |
| --- | --- | --- |
| `POST /reports` | `submitReport` | [request](examples/moderation/submitReport.request.json) · [response](examples/moderation/submitReport.response.json) |

## Real-time events

`components.schemas.RealtimeEvent` describes application events. `x-realtime-events` maps the exact event names to the relevant schemas. These events do not prescribe a transport or add HTTP endpoints.

Scope notifications to their intended recipients. Persist messages before notifying members. Deduplicate durable events by `eventId`. Typing and presence are temporary and omit that field. Expire stale typing indicators locally. On reconnect, request messages after the last known sequence, refresh the inbox and reload recent history for edits or deletions.

| Event JSON | Suggested UI behavior |
| --- | --- |
| [`friend.requested`](examples/events/friend.requested.json) | Show the incoming request. |
| [`friend.accepted`](examples/events/friend.accepted.json) | Refresh friends and enable the direct chat. |
| [`message.created`](examples/events/message.created.json) | Insert once or reconcile an optimistic send. |
| [`message.edited`](examples/events/message.edited.json) | Replace the text and show its edit time. |
| [`message.deleted`](examples/events/message.deleted.json) | Keep a deletion marker at this sequence. |
| [`message.reacted`](examples/events/message.reacted.json) | Replace the reaction counts. |
| [`conversation.read`](examples/events/conversation.read.json) | Advance this member’s read indicator. |
| [`typing.started`](examples/events/typing.started.json) | Show a short-lived typing indicator. |
| [`typing.stopped`](examples/events/typing.stopped.json) | Clear the typing indicator. |
| [`presence.changed`](examples/events/presence.changed.json) | Refresh visible presence. |
| [`coil.invited`](examples/events/coil.invited.json) | Offer accept or decline. |
| [`coil.started`](examples/events/coil.started.json) | Enable the study room. |
| [`coil.completed`](examples/events/coil.completed.json) | Show the caller’s result and progress. |
| [`sticker.unlocked`](examples/events/sticker.unlocked.json) | Refresh the sticker drawer. |
| [`notification.created`](examples/events/notification.created.json) | Update the notification badge. |

## Errors

Branch on `error.code`. The example message is fallback copy. Avoid revealing another student’s blocking decision.

| HTTP status | Error body |
| --- | --- |
| 400 | [`VALIDATION_ERROR`](examples/errors/VALIDATION_ERROR.json) |
| 401 | [`AUTH_REQUIRED`](examples/errors/AUTH_REQUIRED.json) |
| 403 | [`ACCESS_DENIED`](examples/errors/ACCESS_DENIED.json) |
| 403 | [`STICKER_NOT_OWNED`](examples/errors/STICKER_NOT_OWNED.json) |
| 404 | [`USER_NOT_FOUND`](examples/errors/USER_NOT_FOUND.json) |
| 404 | [`CONVERSATION_NOT_FOUND`](examples/errors/CONVERSATION_NOT_FOUND.json) |
| 404 | [`NOT_FOUND`](examples/errors/NOT_FOUND.json) |
| 409 | [`ALREADY_FRIENDS`](examples/errors/ALREADY_FRIENDS.json) |
| 409 | [`FRIEND_REQUEST_EXISTS`](examples/errors/FRIEND_REQUEST_EXISTS.json) |
| 409 | [`SESSION_ALREADY_COMPLETED`](examples/errors/SESSION_ALREADY_COMPLETED.json) |
| 409 | [`CONFLICT`](examples/errors/CONFLICT.json) |
| 422 | [`INSUFFICIENT_PARTICIPANTS`](examples/errors/INSUFFICIENT_PARTICIPANTS.json) |
| 422 | [`INVALID_SESSION_TIME`](examples/errors/INVALID_SESSION_TIME.json) |
| 422 | [`INELIGIBLE`](examples/errors/INELIGIBLE.json) |
| 429 | [`RATE_LIMIT_EXCEEDED`](examples/errors/RATE_LIMIT_EXCEEDED.json) |
| 500 | [`INTERNAL_ERROR`](examples/errors/INTERNAL_ERROR.json) |
| 503 | [`SERVICE_UNAVAILABLE`](examples/errors/SERVICE_UNAVAILABLE.json) |
