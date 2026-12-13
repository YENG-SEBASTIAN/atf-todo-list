import uuid

from django.contrib.auth import get_user_model
from django.core.cache import cache
from django.db import IntegrityError
from django.test import TestCase
from django.urls import reverse
from rest_framework import status
from rest_framework.test import APIClient, APITestCase

User = get_user_model()
PASSWORD = "S3cure-pass!"


class UserModelTests(TestCase):
    def test_user_uses_uuid_and_timestamps(self):
        user = User.objects.create_user(username="ama", email="ama@example.com", password=PASSWORD)
        self.assertIsInstance(user.pk, uuid.UUID)
        self.assertIsNotNone(user.created_at)
        self.assertIsNotNone(user.updated_at)

    def test_password_is_hashed(self):
        user = User.objects.create_user(username="kofi", email="kofi@example.com", password=PASSWORD)
        self.assertNotEqual(user.password, PASSWORD)
        self.assertTrue(user.check_password(PASSWORD))

    def test_email_is_normalised_and_unique_case_insensitively(self):
        User.objects.create_user(username="esi", email="Esi@Example.com", password=PASSWORD)
        self.assertTrue(User.objects.filter(email="esi@example.com").exists())
        with self.assertRaises(IntegrityError):
            User.objects.create_user(username="esi2", email="ESI@example.COM", password=PASSWORD)


class AuthAPITestCase(APITestCase):
    def setUp(self):
        cache.clear()

    def register(self, **overrides):
        payload = {
            "username": "ama",
            "email": "ama@example.com",
            "password": PASSWORD,
            "password_confirm": PASSWORD,
            **overrides,
        }
        return self.client.post(reverse("auth-register"), payload, format="json")

    def login(self, identifier="ama", password=PASSWORD):
        return self.client.post(
            reverse("auth-login"), {"identifier": identifier, "password": password}, format="json"
        )


class RegisterTests(AuthAPITestCase):
    def test_register_creates_user_and_starts_session(self):
        response = self.register()

        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(set(response.data), {"id", "username", "email", "created_at", "updated_at"})
        self.assertEqual(response.data["email"], "ama@example.com")
        user = User.objects.get(username="ama")
        self.assertTrue(user.check_password(PASSWORD))
        self.assertEqual(self.client.get(reverse("auth-me")).data["username"], "ama")

    def test_register_never_returns_password(self):
        response = self.register()
        self.assertNotIn("password", response.data)
        self.assertNotIn(PASSWORD, str(response.content))

    def test_register_rejects_empty_fields(self):
        response = self.client.post(
            reverse("auth-register"),
            {"username": "", "email": "", "password": "", "password_confirm": ""},
            format="json",
        )
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertEqual(set(response.data), {"username", "email", "password", "password_confirm"})

    def test_register_rejects_missing_fields(self):
        response = self.client.post(reverse("auth-register"), {}, format="json")
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertIn("username", response.data)

    def test_register_rejects_duplicate_username_case_insensitively(self):
        User.objects.create_user(username="Ama", email="other@example.com", password=PASSWORD)
        response = self.register()
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertIn("username", response.data)

    def test_register_rejects_duplicate_email_case_insensitively(self):
        User.objects.create_user(username="other", email="ama@example.com", password=PASSWORD)
        response = self.register(email="AMA@Example.com")
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertIn("email", response.data)

    def test_register_rejects_mismatched_passwords(self):
        response = self.register(password_confirm="Different-pass1!")
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertIn("password_confirm", response.data)

    def test_register_rejects_weak_password(self):
        response = self.register(password="12345", password_confirm="12345")
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertIn("password", response.data)

    def test_register_rejects_invalid_email_and_username(self):
        response = self.register(username="bad name!", email="not-an-email")
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertIn("username", response.data)
        self.assertIn("email", response.data)


class LoginLogoutTests(AuthAPITestCase):
    def setUp(self):
        super().setUp()
        User.objects.create_user(username="ama", email="ama@example.com", password=PASSWORD)

    def test_login_with_username(self):
        response = self.login("ama")
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data["username"], "ama")
        self.assertIn("sessionid", response.cookies)

    def test_login_with_email_is_case_insensitive(self):
        response = self.login("AMA@example.com")
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data["username"], "ama")

    def test_login_rejects_wrong_password(self):
        response = self.login("ama", "wrong-password")
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertEqual(response.data["non_field_errors"], ["Invalid username/email or password."])
        self.assertEqual(self.client.get(reverse("auth-me")).status_code, status.HTTP_401_UNAUTHORIZED)

    def test_login_rejects_unknown_user_with_same_message(self):
        response = self.login("nobody@example.com")
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertEqual(response.data["non_field_errors"], ["Invalid username/email or password."])

    def test_login_rejects_empty_fields(self):
        response = self.client.post(reverse("auth-login"), {"identifier": "", "password": ""}, format="json")
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertEqual(set(response.data), {"identifier", "password"})

    def test_login_rejects_inactive_user(self):
        User.objects.filter(username="ama").update(is_active=False)
        self.assertEqual(self.login().status_code, status.HTTP_400_BAD_REQUEST)

    def test_logout_ends_the_session(self):
        self.login()
        self.assertEqual(self.client.get(reverse("auth-me")).status_code, status.HTTP_200_OK)

        response = self.client.post(reverse("auth-logout"))

        self.assertEqual(response.status_code, status.HTTP_204_NO_CONTENT)
        self.assertEqual(self.client.get(reverse("auth-me")).status_code, status.HTTP_401_UNAUTHORIZED)

    def test_login_is_rate_limited(self):
        for _ in range(20):
            self.login("ama", "wrong-password")
        self.assertEqual(self.login().status_code, status.HTTP_429_TOO_MANY_REQUESTS)


class SessionAndCsrfTests(AuthAPITestCase):
    def test_me_requires_authentication(self):
        response = self.client.get(reverse("auth-me"))
        self.assertEqual(response.status_code, status.HTTP_401_UNAUTHORIZED)
        self.assertEqual(response["WWW-Authenticate"], "Session")

    def test_csrf_endpoint_sets_cookie(self):
        response = self.client.get(reverse("auth-csrf"))
        self.assertEqual(response.status_code, status.HTTP_204_NO_CONTENT)
        self.assertIn("csrftoken", response.cookies)

    def test_login_requires_csrf_token(self):
        User.objects.create_user(username="ama", email="ama@example.com", password=PASSWORD)
        client = APIClient(enforce_csrf_checks=True)
        payload = {"identifier": "ama", "password": PASSWORD}

        rejected = client.post(reverse("auth-login"), payload, format="json")
        self.assertEqual(rejected.status_code, status.HTTP_403_FORBIDDEN)

        token = client.get(reverse("auth-csrf")).cookies["csrftoken"].value
        accepted = client.post(reverse("auth-login"), payload, format="json", HTTP_X_CSRFTOKEN=token)
        self.assertEqual(accepted.status_code, status.HTTP_200_OK)

    def test_authenticated_writes_require_csrf_token(self):
        user = User.objects.create_user(username="ama", email="ama@example.com", password=PASSWORD)
        client = APIClient(enforce_csrf_checks=True)
        client.force_login(user)

        response = client.post(reverse("list-list"), {"name": "Work"}, format="json")

        self.assertEqual(response.status_code, status.HTTP_403_FORBIDDEN)
        self.assertIn("CSRF", response.data["detail"])


class ProfileTests(AuthAPITestCase):
    def setUp(self):
        super().setUp()
        from apps.lists.models import TodoList
        from apps.tasks.models import TodoItem

        self.user = User.objects.create_user(username="ama", email="ama@example.com", password=PASSWORD)
        work = TodoList.objects.create(user=self.user, name="Work")
        home = TodoList.objects.create(user=self.user, name="Home")
        TodoItem.objects.create(todo_list=work, text="Report", is_completed=True)
        TodoItem.objects.create(todo_list=work, text="Email")
        TodoItem.objects.create(todo_list=home, text="Groceries")

        other = User.objects.create_user(username="kofi", email="kofi@example.com", password=PASSWORD)
        other_list = TodoList.objects.create(user=other, name="Private")
        TodoItem.objects.create(todo_list=other_list, text="Secret", is_completed=True)

    def test_profile_requires_authentication(self):
        response = self.client.get(reverse("auth-profile"))
        self.assertEqual(response.status_code, status.HTTP_401_UNAUTHORIZED)

    def test_profile_returns_own_details_and_stats_only(self):
        self.client.force_login(self.user)

        response = self.client.get(reverse("auth-profile"))

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data["id"], str(self.user.id))
        self.assertEqual(response.data["username"], "ama")
        self.assertEqual(response.data["email"], "ama@example.com")
        self.assertIn("created_at", response.data)
        self.assertIn("last_login", response.data)
        self.assertEqual(
            response.data["stats"],
            {"lists": 2, "total_tasks": 3, "completed_tasks": 1, "open_tasks": 2},
        )
        self.assertNotIn("password", response.data)

    def test_new_user_profile_has_zero_stats(self):
        newcomer = User.objects.create_user(username="esi", email="esi@example.com", password=PASSWORD)
        self.client.force_login(newcomer)

        response = self.client.get(reverse("auth-profile"))

        self.assertEqual(
            response.data["stats"],
            {"lists": 0, "total_tasks": 0, "completed_tasks": 0, "open_tasks": 0},
        )

    def test_profile_is_read_only(self):
        self.client.force_login(self.user)
        response = self.client.patch(reverse("auth-profile"), {"username": "hacker"}, format="json")
        self.assertEqual(response.status_code, status.HTTP_405_METHOD_NOT_ALLOWED)
        self.user.refresh_from_db()
        self.assertEqual(self.user.username, "ama")
