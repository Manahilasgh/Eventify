from urllib.parse import parse_qs

from channels.db import database_sync_to_async
from django.contrib.auth.models import AnonymousUser
from rest_framework_simplejwt.authentication import JWTAuthentication
from rest_framework_simplejwt.exceptions import TokenError, AuthenticationFailed


@database_sync_to_async
def get_user(token):
    try:
        auth = JWTAuthentication()
        validated_token = auth.get_validated_token(token)
        return auth.get_user(validated_token)
    except (TokenError, AuthenticationFailed):
        return AnonymousUser()


class JWTAuthMiddleware:

    def __init__(self, app):
        self.app = app

    async def __call__(self, scope, receive, send):
        scope = dict(scope)

        query_params = parse_qs(
            scope["query_string"].decode()
        )

        token = query_params.get("token", [None])[0]

        scope["user"] = (
            await get_user(token)
            if token else AnonymousUser()
        )

        return await self.app(scope, receive, send)