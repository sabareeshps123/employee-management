
from rest_framework import generics, permissions, status
from rest_framework.response import Response
from django.contrib.auth.models import User
from django.contrib.auth import authenticate
from rest_framework_simplejwt.tokens import RefreshToken
from rest_framework.views import APIView
from rest_framework.permissions import IsAuthenticated
from django.contrib.auth.password_validation import validate_password
from rest_framework import serializers


# Serializers
class RegisterSerializer(serializers.ModelSerializer):
	password = serializers.CharField(write_only=True, required=True, validators=[validate_password])
	password2 = serializers.CharField(write_only=True, required=True)

	class Meta:
		model = User
		fields = ("username", "password", "password2", "email", "first_name", "last_name")

	def validate(self, attrs):
		if attrs["password"] != attrs["password2"]:
			raise serializers.ValidationError({"password": "Password fields didn't match."})
		return attrs

	def create(self, validated_data):
		user = User.objects.create(
			username=validated_data["username"],
			email=validated_data["email"],
			first_name=validated_data["first_name"],
			last_name=validated_data["last_name"],
		)
		user.set_password(validated_data["password"])
		user.save()
		return user


class UserSerializer(serializers.ModelSerializer):
	class Meta:
		model = User
		fields = ("id", "username", "email", "first_name", "last_name")


# Views
class RegisterView(generics.CreateAPIView):
	queryset = User.objects.all()
	permission_classes = (permissions.AllowAny,)
	serializer_class = RegisterSerializer


class LoginView(APIView):
	permission_classes = (permissions.AllowAny,)

	def post(self, request):
		username = request.data.get("username")
		password = request.data.get("password")
		user = authenticate(username=username, password=password)
		if user is not None:
			refresh = RefreshToken.for_user(user)
			return Response({
				"refresh": str(refresh),
				"access": str(refresh.access_token),
			})
		return Response({"detail": "Invalid credentials"}, status=status.HTTP_401_UNAUTHORIZED)


class ProfileView(generics.RetrieveAPIView):
	serializer_class = UserSerializer
	permission_classes = [IsAuthenticated]

	def get_object(self):
		return self.request.user


class ChangePasswordView(APIView):
	permission_classes = [IsAuthenticated]

	class InputSerializer(serializers.Serializer):
		old_password = serializers.CharField(required=True)
		new_password = serializers.CharField(required=True)

	def post(self, request):
		serializer = self.InputSerializer(data=request.data)
		serializer.is_valid(raise_exception=True)
		user = request.user
		if not user.check_password(serializer.validated_data["old_password"]):
			return Response({"old_password": "Wrong password."}, status=status.HTTP_400_BAD_REQUEST)
		try:
			validate_password(serializer.validated_data["new_password"], user)
		except serializers.ValidationError as e:
			return Response({"new_password": e.messages}, status=status.HTTP_400_BAD_REQUEST)
		user.set_password(serializer.validated_data["new_password"])
		user.save()
		return Response({"detail": "Password updated successfully."})
