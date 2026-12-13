import uuid
from datetime import timedelta

from django.contrib.auth import get_user_model
from django.test import TestCase
from django.urls import reverse
from django.utils import timezone
from rest_framework import status
from rest_framework.test import APITestCase

from apps.lists.models import TodoList
from apps.tasks.models import TodoItem

User = get_user_model()
PASSWORD = "S3cure-pass!"


def make_user(username):
    return User.objects.create_user(username=username, email=f"{username}@example.com", password=PASSWORD)


class TodoListModelTests(TestCase):
    def setUp(self):
        self.user = make_user("owner")

    def test_list_uses_uuid_and_timestamps(self):
        todo_list = TodoList.objects.create(user=self.user, name="Work")
        self.assertIsInstance(todo_list.pk, uuid.UUID)
        self.assertIsNotNone(todo_list.created_at)
        self.assertIsNotNone(todo_list.updated_at)

    def test_deleting_list_deletes_its_tasks(self):
        todo_list = TodoList.objects.create(user=self.user, name="Errands")
        TodoItem.objects.create(todo_list=todo_list, text="Buy milk")
        TodoItem.objects.create(todo_list=todo_list, text="Post letter")
        todo_list.delete()
        self.assertEqual(TodoItem.objects.count(), 0)

    def test_deleting_user_deletes_their_lists(self):
        TodoList.objects.create(user=self.user, name="Home")
        self.user.delete()
        self.assertEqual(TodoList.objects.count(), 0)


class TodoListAPITests(APITestCase):
    def setUp(self):
        self.user = make_user("ama")
        self.client.force_login(self.user)

    def detail_url(self, todo_list):
        return reverse("list-detail", args=[todo_list.pk])

    def test_requires_authentication(self):
        self.client.logout()
        todo_list = TodoList.objects.create(user=self.user, name="Work")
        self.assertEqual(self.client.get(reverse("list-list")).status_code, status.HTTP_401_UNAUTHORIZED)
        self.assertEqual(
            self.client.post(reverse("list-list"), {"name": "X"}, format="json").status_code,
            status.HTTP_401_UNAUTHORIZED,
        )
        self.assertEqual(self.client.delete(self.detail_url(todo_list)).status_code, status.HTTP_401_UNAUTHORIZED)

    def test_create_list(self):
        response = self.client.post(reverse("list-list"), {"name": "  Work  "}, format="json")

        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(response.data["name"], "Work")
        self.assertEqual(response.data["total_tasks"], 0)
        self.assertEqual(response.data["open_tasks"], 0)
        self.assertEqual(TodoList.objects.get(pk=response.data["id"]).user, self.user)

    def test_create_ignores_user_in_payload(self):
        other = make_user("kofi")
        response = self.client.post(reverse("list-list"), {"name": "Mine", "user": str(other.pk)}, format="json")
        self.assertEqual(TodoList.objects.get(pk=response.data["id"]).user, self.user)

    def test_create_rejects_blank_missing_and_long_names(self):
        for payload in ({"name": ""}, {"name": "   "}, {}, {"name": "x" * 121}):
            response = self.client.post(reverse("list-list"), payload, format="json")
            self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST, payload)
            self.assertIn("name", response.data)
        self.assertEqual(TodoList.objects.count(), 0)

    def test_list_returns_only_own_lists_newest_first_with_counts(self):
        older = TodoList.objects.create(user=self.user, name="Older")
        newer = TodoList.objects.create(user=self.user, name="Newer")
        TodoList.objects.filter(pk=older.pk).update(created_at=timezone.now() - timedelta(minutes=5))
        TodoList.objects.create(user=make_user("kofi"), name="Not mine")
        TodoItem.objects.create(todo_list=older, text="Open 1")
        TodoItem.objects.create(todo_list=older, text="Open 2")
        TodoItem.objects.create(todo_list=older, text="Done", is_completed=True)

        response = self.client.get(reverse("list-list"))

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual([item["name"] for item in response.data], ["Newer", "Older"])
        counts = {item["name"]: (item["total_tasks"], item["open_tasks"]) for item in response.data}
        self.assertEqual(counts, {"Newer": (0, 0), "Older": (3, 2)})
        self.assertEqual(str(newer.pk), response.data[0]["id"])

    def test_retrieve_list(self):
        todo_list = TodoList.objects.create(user=self.user, name="Work")
        TodoItem.objects.create(todo_list=todo_list, text="Done", is_completed=True)

        response = self.client.get(self.detail_url(todo_list))

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data["total_tasks"], 1)
        self.assertEqual(response.data["open_tasks"], 0)

    def test_rename_list(self):
        todo_list = TodoList.objects.create(user=self.user, name="Work")
        TodoItem.objects.create(todo_list=todo_list, text="Open")

        response = self.client.patch(self.detail_url(todo_list), {"name": "Office"}, format="json")

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data["name"], "Office")
        self.assertEqual(response.data["open_tasks"], 1)
        todo_list.refresh_from_db()
        self.assertEqual(todo_list.name, "Office")

    def test_rename_rejects_blank_name(self):
        todo_list = TodoList.objects.create(user=self.user, name="Work")
        response = self.client.patch(self.detail_url(todo_list), {"name": " "}, format="json")
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        todo_list.refresh_from_db()
        self.assertEqual(todo_list.name, "Work")

    def test_put_is_not_allowed(self):
        todo_list = TodoList.objects.create(user=self.user, name="Work")
        response = self.client.put(self.detail_url(todo_list), {"name": "X"}, format="json")
        self.assertEqual(response.status_code, status.HTTP_405_METHOD_NOT_ALLOWED)

    def test_delete_list_and_its_tasks(self):
        todo_list = TodoList.objects.create(user=self.user, name="Work")
        TodoItem.objects.create(todo_list=todo_list, text="Task")

        response = self.client.delete(self.detail_url(todo_list))

        self.assertEqual(response.status_code, status.HTTP_204_NO_CONTENT)
        self.assertFalse(TodoList.objects.exists())
        self.assertFalse(TodoItem.objects.exists())

    def test_unknown_or_malformed_id_returns_404(self):
        self.assertEqual(
            self.client.get(reverse("list-detail", args=[uuid.uuid4()])).status_code, status.HTTP_404_NOT_FOUND
        )
        self.assertEqual(self.client.get("/api/lists/not-a-uuid/").status_code, status.HTTP_404_NOT_FOUND)


class TodoListIsolationTests(APITestCase):
    def setUp(self):
        self.owner = make_user("ama")
        self.intruder = make_user("kofi")
        self.todo_list = TodoList.objects.create(user=self.owner, name="Private")
        self.url = reverse("list-detail", args=[self.todo_list.pk])
        self.client.force_login(self.intruder)

    def test_cannot_see_other_users_lists(self):
        self.assertEqual(self.client.get(reverse("list-list")).data, [])
        self.assertEqual(self.client.get(self.url).status_code, status.HTTP_404_NOT_FOUND)

    def test_cannot_rename_other_users_list(self):
        response = self.client.patch(self.url, {"name": "Hacked"}, format="json")
        self.assertEqual(response.status_code, status.HTTP_404_NOT_FOUND)
        self.todo_list.refresh_from_db()
        self.assertEqual(self.todo_list.name, "Private")

    def test_cannot_delete_other_users_list(self):
        response = self.client.delete(self.url)
        self.assertEqual(response.status_code, status.HTTP_404_NOT_FOUND)
        self.assertTrue(TodoList.objects.filter(pk=self.todo_list.pk).exists())
