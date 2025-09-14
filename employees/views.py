
from rest_framework import serializers, viewsets, permissions, status
from rest_framework.response import Response
from .models import Employee, EmployeeFieldValue
from forms.models import FormTemplate, FormField

# Serializers
class EmployeeFieldValueSerializer(serializers.ModelSerializer):
	field_label = serializers.CharField(source='field.label', read_only=True)
	field_type = serializers.CharField(source='field.field_type', read_only=True)

	class Meta:
		model = EmployeeFieldValue
		fields = ['id', 'field', 'field_label', 'field_type', 'value']

class EmployeeSerializer(serializers.ModelSerializer):
	field_values = EmployeeFieldValueSerializer(many=True)
	form = serializers.PrimaryKeyRelatedField(queryset=FormTemplate.objects.all())

	class Meta:
		model = Employee
		fields = ['id', 'form', 'field_values', 'created_at', 'updated_at']

	def create(self, validated_data):
		field_values_data = validated_data.pop('field_values')
		employee = Employee.objects.create(**validated_data)
		for fv in field_values_data:
			EmployeeFieldValue.objects.create(employee=employee, **fv)
		return employee

	def update(self, instance, validated_data):
		field_values_data = validated_data.pop('field_values', None)
		instance.form = validated_data.get('form', instance.form)
		instance.save()
		if field_values_data is not None:
			instance.field_values.all().delete()
			for fv in field_values_data:
				EmployeeFieldValue.objects.create(employee=instance, **fv)
		return instance

# ViewSets
class EmployeeViewSet(viewsets.ModelViewSet):
	queryset = Employee.objects.all().order_by('-created_at')
	serializer_class = EmployeeSerializer
	permission_classes = [permissions.IsAuthenticated]

	def get_queryset(self):
		queryset = super().get_queryset()
		form_id = self.request.query_params.get('form')
		if form_id:
			queryset = queryset.filter(form_id=form_id)

		# Dynamic field filtering
		for key, value in self.request.query_params.items():
			if key.startswith('field_'):
				field_id = key.replace('field_', '')
				queryset = queryset.filter(field_values__field_id=field_id, field_values__value__icontains=value)

		# Search by value
		search = self.request.query_params.get('search')
		if search:
			queryset = queryset.filter(field_values__value__icontains=search).distinct()

		return queryset
