"""Short-lived LiveKit tokens for the browser (NFR-015).

The token dispatches the agent into the room through its RoomConfiguration, with
the session details as job metadata. So the agent trusts the metadata: only
this backend can sign a token.
"""

import json
from datetime import timedelta

from livekit import api

from . import config


def lesson_token(*, room: str, identity: str, name: str, metadata: dict) -> str:
    return (
        api.AccessToken(config.LIVEKIT_API_KEY, config.LIVEKIT_API_SECRET)
        .with_identity(identity)
        .with_name(name)
        .with_ttl(timedelta(seconds=config.LIVEKIT_TOKEN_TTL_S))
        .with_grants(api.VideoGrants(
            room_join=True, room=room,
            can_publish=True, can_subscribe=True,
            # Typed quiz answers (FR-026) go to the agent as text on lk.chat
            can_publish_data=True,
        ))
        .with_room_config(api.RoomConfiguration(
            agents=[api.RoomAgentDispatch(agent_name=config.AI_AGENT_NAME, metadata=json.dumps(metadata))],
        ))
        .to_jwt()
    )
