
from django.db import models
from forms.models import FormTemplate, FormField

class Employee(models.Model):
	form = models.ForeignKey(FormTemplate, on_delete=models.PROTECT)
	created_at = models.DateTimeField(auto_now_add=True)
	updated_at = models.DateTimeField(auto_now=True)

	def __str__(self):
		return f"Employee {self.id} (Form: {self.form.name})"


class EmployeeFieldValue(models.Model):
	employee = models.ForeignKey(Employee, related_name="field_values", on_delete=models.CASCADE)
	field = models.ForeignKey(FormField, on_delete=models.PROTECT)
	value = models.TextField(blank=True)

	def __str__(self):
		return f"{self.field.label}: {self.value}"
