
from django.db import models

class FormTemplate(models.Model):
	name = models.CharField(max_length=255)
	description = models.TextField(blank=True)
	created_at = models.DateTimeField(auto_now_add=True)
	updated_at = models.DateTimeField(auto_now=True)

	def __str__(self):
		return self.name


class FormField(models.Model):
	FIELD_TYPES = [
		("text", "Text"),
		("number", "Number"),
		("date", "Date"),
		("password", "Password"),
		("email", "Email"),
		("textarea", "Textarea"),
	]
	form = models.ForeignKey(FormTemplate, related_name="fields", on_delete=models.CASCADE)
	label = models.CharField(max_length=255)
	field_type = models.CharField(max_length=50, choices=FIELD_TYPES)
	required = models.BooleanField(default=False)
	order = models.PositiveIntegerField(default=0)

	def __str__(self):
		return f"{self.label} ({self.field_type})"
