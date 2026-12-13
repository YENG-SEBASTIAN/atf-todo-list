from django.contrib.auth import authenticate, get_user_model
from django.contrib.auth.password_validation import validate_password
from django.contrib.auth.validators import UnicodeUsernameValidator
from django.core.exceptions import ValidationError as DjangoValidationError
from django.db import IntegrityError, transaction
from django.db.models import Count, Q
from rest_framework import serializers

from apps.lists.models import TodoList
from apps.tasks.models import TodoItem

User = get_user_model()

INVALID_CREDENTIALS = "Invalid username/email or password."


class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ["id", "username", "email", "created_at", "updated_at"]
        read_only_fields = fields


class ProfileSerializer(serializers.ModelSerializer):
    stats = serializers.SerializerMethodField()

    class Meta:
        model = User
        fields = ["id", "username", "email", "last_login", "created_at", "updated_at", "stats"]
        read_only_fields = fields

    def get_stats(self, user):
        tasks = TodoItem.objects.owned_by(user).aggregate(
            total=Count("id"),
            completed=Count("id", filter=Q(is_completed=True)),
        )
        return {
            "lists": TodoList.objects.owned_by(user).count(),
            "total_tasks": tasks["total"],
            "completed_tasks": tasks["completed"],
            "open_tasks": tasks["total"] - tasks["completed"],
        }


class RegisterSerializer(serializers.Serializer):
    username = serializers.CharField(max_length=150, validators=[UnicodeUsernameValidator()])
    email = serializers.EmailField(max_length=254)
    password = serializers.CharField(write_only=True, trim_whitespace=False, max_length=128)
    password_confirm = serializers.CharField(write_only=True, trim_whitespace=False, max_length=128)

    def validate_username(self, value):
        if User.objects.filter(username__iexact=value).exists():
            raise serializers.ValidationError("A user with that username already exists.")
        return value

    def validate_email(self, value):
        email = User.objects.normalize_email(value).lower()
        if User.objects.filter(email__iexact=email).exists():
            raise serializers.ValidationError("An account with this email already exists.")
        return email

    def validate(self, attrs):
        if attrs["password"] != attrs["password_confirm"]:
            raise serializers.ValidationError({"password_confirm": "Passwords do not match."})
        candidate = User(username=attrs["username"], email=attrs["email"])
        try:
            validate_password(attrs["password"], user=candidate)
        except DjangoValidationError as exc:
            raise serializers.ValidationError({"password": list(exc.messages)}) from exc
        return attrs

    def create(self, validated_data):
        try:
            with transaction.atomic():
                return User.objects.create_user(
                    username=validated_data["username"],
                    email=validated_data["email"],
                    password=validated_data["password"],
                )
        except IntegrityError as exc:
            raise serializers.ValidationError(
                {"non_field_errors": ["An account with these details already exists."]}
            ) from exc


class LoginSerializer(serializers.Serializer):
    identifier = serializers.CharField(max_length=254)
    password = serializers.CharField(write_only=True, trim_whitespace=False, max_length=128)

    def validate(self, attrs):
        identifier = attrs["identifier"]
        username = identifier
        if "@" in identifier:
            username = (
                User.objects.filter(email__iexact=identifier).values_list("username", flat=True).first()
                or identifier
            )
        user = authenticate(self.context["request"], username=username, password=attrs["password"])
        if user is None:
            raise serializers.ValidationError(INVALID_CREDENTIALS, code="authorization")
        attrs["user"] = user
        return attrs
