import uuid

from django.contrib.auth import get_user_model
from django.test import TestCase
from django.urls import reverse
from rest_framework import status
from rest_framework.test import APITestCase

from apps.lists.models import TodoList
from apps.tasks.models import TodoItem

User = get_user_model()
PASSWORD = "S3cure-pass!"


def make_user(username):
    return User.objects.create_user(username=username, email=f"{username}@example.com", password=PASSWORD)


class TodoItemModelTests(TestCase):
    def setUp(self):
        self.todo_list = TodoList.objects.create(user=make_user("owner"), name="Work")

    def test_new_task_is_outstanding(self):
        item = TodoItem.objects.create(todo_list=self.todo_list, text="Write report")
        self.assertFalse(item.is_completed)

    def test_updated_at_changes_on_save(self):
        item = TodoItem.objects.create(todo_list=self.todo_list, text="Write report")
        first_updated_at = item.updated_at
        item.is_completed = True
        item.save()
        self.assertGreater(item.updated_at, first_updated_at)

    def test_outstanding_tasks_are_ordered_before_completed(self):
        done = TodoItem.objects.create(todo_list=self.todo_list, text="Done", is_completed=True)
        open_item = TodoItem.objects.create(todo_list=self.todo_list, text="Open")
        self.assertEqual(list(self.todo_list.items.all()), [open_item, done])


class TodoItemAPITests(APITestCase):
    def setUp(self):
        self.user = make_user("ama")
        self.todo_list = TodoList.objects.create(user=self.user, name="Work")
        self.items_url = reverse("list-items", args=[self.todo_list.pk])
        self.client.force_login(self.user)

    def item_url(self, item):
        return reverse("item-detail", args=[item.pk])

    def list_counts(self):
        data = self.client.get(reverse("list-detail", args=[self.todo_list.pk])).data
        return data["total_tasks"], data["open_tasks"]

    def test_requires_authentication(self):
        item = TodoItem.objects.create(todo_list=self.todo_list, text="Task")
        self.client.logout()
        self.assertEqual(self.client.get(self.items_url).status_code, status.HTTP_401_UNAUTHORIZED)
        self.assertEqual(
            self.client.patch(self.item_url(item), {"is_completed": True}, format="json").status_code,
            status.HTTP_401_UNAUTHORIZED,
        )

    def test_list_tasks_outstanding_first(self):
        TodoItem.objects.create(todo_list=self.todo_list, text="Done", is_completed=True)
        TodoItem.objects.create(todo_list=self.todo_list, text="Open")

        response = self.client.get(self.items_url)

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual([item["text"] for item in response.data], ["Open", "Done"])
        self.assertEqual(
            set(response.data[0]), {"id", "todo_list", "text", "is_completed", "created_at", "updated_at"}
        )

    def test_create_task(self):
        response = self.client.post(self.items_url, {"text": "  Write report  "}, format="json")

        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(response.data["text"], "Write report")
        self.assertFalse(response.data["is_completed"])
        self.assertEqual(response.data["todo_list"], self.todo_list.pk)
        self.assertEqual(self.list_counts(), (1, 1))

    def test_create_rejects_blank_missing_and_long_text(self):
        for payload in ({"text": ""}, {"text": "   "}, {}, {"text": "x" * 501}):
            response = self.client.post(self.items_url, payload, format="json")
            self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST, payload)
            self.assertIn("text", response.data)
        self.assertFalse(TodoItem.objects.exists())

    def test_create_rejects_invalid_completion_value(self):
        response = self.client.post(self.items_url, {"text": "Task", "is_completed": "maybe"}, format="json")
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertIn("is_completed", response.data)

    def test_edit_task_text(self):
        item = TodoItem.objects.create(todo_list=self.todo_list, text="Draft")
        response = self.client.patch(self.item_url(item), {"text": "Final"}, format="json")
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        item.refresh_from_db()
        self.assertEqual(item.text, "Final")

    def test_edit_rejects_blank_text(self):
        item = TodoItem.objects.create(todo_list=self.todo_list, text="Draft")
        response = self.client.patch(self.item_url(item), {"text": ""}, format="json")
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)

    def test_complete_and_reopen_task_updates_open_count(self):
        item = TodoItem.objects.create(todo_list=self.todo_list, text="Task")
        TodoItem.objects.create(todo_list=self.todo_list, text="Other")
        self.assertEqual(self.list_counts(), (2, 2))

        response = self.client.patch(self.item_url(item), {"is_completed": True}, format="json")
        self.assertTrue(response.data["is_completed"])
        self.assertEqual(self.list_counts(), (2, 1))

        response = self.client.patch(self.item_url(item), {"is_completed": False}, format="json")
        self.assertFalse(response.data["is_completed"])
        self.assertEqual(self.list_counts(), (2, 2))

    def test_task_changes_touch_the_list(self):
        before = self.todo_list.updated_at
        self.client.post(self.items_url, {"text": "Task"}, format="json")
        self.todo_list.refresh_from_db()
        self.assertGreater(self.todo_list.updated_at, before)

    def test_delete_task(self):
        item = TodoItem.objects.create(todo_list=self.todo_list, text="Task")
        response = self.client.delete(self.item_url(item))
        self.assertEqual(response.status_code, status.HTTP_204_NO_CONTENT)
        self.assertFalse(TodoItem.objects.exists())
        self.assertEqual(self.list_counts(), (0, 0))

    def test_cannot_move_task_to_another_list(self):
        other_list = TodoList.objects.create(user=self.user, name="Home")
        item = TodoItem.objects.create(todo_list=self.todo_list, text="Task")
        self.client.patch(self.item_url(item), {"todo_list": str(other_list.pk)}, format="json")
        item.refresh_from_db()
        self.assertEqual(item.todo_list, self.todo_list)

    def test_put_is_not_allowed(self):
        item = TodoItem.objects.create(todo_list=self.todo_list, text="Task")
        response = self.client.put(self.item_url(item), {"text": "X", "is_completed": True}, format="json")
        self.assertEqual(response.status_code, status.HTTP_405_METHOD_NOT_ALLOWED)

    def test_unknown_list_or_task_returns_404(self):
        self.assertEqual(
            self.client.get(reverse("list-items", args=[uuid.uuid4()])).status_code, status.HTTP_404_NOT_FOUND
        )
        self.assertEqual(
            self.client.patch(reverse("item-detail", args=[uuid.uuid4()]), {"text": "x"}, format="json").status_code,
            status.HTTP_404_NOT_FOUND,
        )


class TodoItemIsolationTests(APITestCase):
    def setUp(self):
        owner = make_user("ama")
        self.todo_list = TodoList.objects.create(user=owner, name="Private")
        self.item = TodoItem.objects.create(todo_list=self.todo_list, text="Secret task")
        self.client.force_login(make_user("kofi"))

    def test_cannot_read_tasks_in_other_users_list(self):
        response = self.client.get(reverse("list-items", args=[self.todo_list.pk]))
        self.assertEqual(response.status_code, status.HTTP_404_NOT_FOUND)

    def test_cannot_add_tasks_to_other_users_list(self):
        response = self.client.post(reverse("list-items", args=[self.todo_list.pk]), {"text": "Injected"}, format="json")
        self.assertEqual(response.status_code, status.HTTP_404_NOT_FOUND)
        self.assertEqual(self.todo_list.items.count(), 1)

    def test_cannot_read_update_or_delete_other_users_task(self):
        url = reverse("item-detail", args=[self.item.pk])
        self.assertEqual(self.client.get(url).status_code, status.HTTP_404_NOT_FOUND)
        self.assertEqual(
            self.client.patch(url, {"text": "Hacked", "is_completed": True}, format="json").status_code,
            status.HTTP_404_NOT_FOUND,
        )
        self.assertEqual(self.client.delete(url).status_code, status.HTTP_404_NOT_FOUND)
        self.item.refresh_from_db()
        self.assertEqual(self.item.text, "Secret task")
        self.assertFalse(self.item.is_completed)
