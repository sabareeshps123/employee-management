
from rest_framework import serializers, viewsets, permissions
from .models import FormTemplate, FormField

# Serializers
class FormFieldSerializer(serializers.ModelSerializer):
	class Meta:
		model = FormField
		fields = ['id', 'label', 'field_type', 'required', 'order']

class FormTemplateSerializer(serializers.ModelSerializer):
	fields = FormFieldSerializer(many=True)

	class Meta:
		model = FormTemplate
		fields = ['id', 'name', 'description', 'fields', 'created_at', 'updated_at']

	def create(self, validated_data):
		fields_data = validated_data.pop('fields')
		form = FormTemplate.objects.create(**validated_data)
		for field_data in fields_data:
			FormField.objects.create(form=form, **field_data)
		return form

	def update(self, instance, validated_data):
		fields_data = validated_data.pop('fields', None)
		instance.name = validated_data.get('name', instance.name)
		instance.description = validated_data.get('description', instance.description)
		instance.save()
		if fields_data is not None:
			instance.fields.all().delete()
			for idx, field_data in enumerate(fields_data):
				FormField.objects.create(form=instance, order=idx, **field_data)
		return instance

# ViewSets
class FormTemplateViewSet(viewsets.ModelViewSet):
	queryset = FormTemplate.objects.all().order_by('-created_at')
	serializer_class = FormTemplateSerializer
	permission_classes = [permissions.IsAuthenticated]
