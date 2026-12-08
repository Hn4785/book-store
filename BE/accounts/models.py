
from django.contrib.auth.models import AbstractUser
from django.db import models
from django.db.models.functions import Lower
from django.utils import timezone


class User(AbstractUser):
    """User model dành cho BookShop."""

    class Role(models.TextChoices):
        CUSTOMER = "CUSTOMER", "Customer"
        ADMIN = "ADMIN", "Admin"

    email = models.EmailField(
        "email address",
        unique=True,
    )

    role = models.CharField(
        max_length=20,
        choices=Role.choices,
        default=Role.CUSTOMER,
    )

    class Meta:
        constraints = [
            models.UniqueConstraint(
                Lower("username"),
                name="accounts_user_username_ci_uniq",
            ),
        ]

    def __str__(self):
        return f"{self.username} ({self.role})"


class RevokedAccessToken(models.Model):
    """Lưu dấu các access token đã logout để từ chối dùng lại."""

    jti = models.CharField(max_length=255, unique=True)
    expires_at = models.DateTimeField()

    class Meta:
        indexes = [models.Index(fields=["expires_at"])]

    @classmethod
    def is_revoked(cls, jti):
        if not jti:
            return False
        cls.objects.filter(expires_at__lte=timezone.now()).delete()
        return cls.objects.filter(jti=jti, expires_at__gt=timezone.now()).exists()
