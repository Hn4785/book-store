from rest_framework.exceptions import AuthenticationFailed
from rest_framework_simplejwt.authentication import JWTAuthentication

from .models import RevokedAccessToken


class BookShopJWTAuthentication(JWTAuthentication):
    """JWT authentication that rejects access tokens already logged out."""

    def get_user(self, validated_token):
        if RevokedAccessToken.is_revoked(validated_token.get("jti")):
            raise AuthenticationFailed("Phiên đăng nhập đã kết thúc.")
        return super().get_user(validated_token)
