from rest_framework import serializers
from django.contrib.auth.models import User
from .models import Profile, Flight, Booking, Tour
from .models import Profile, Flight, Booking, Tour, EmailVerification, SupportChat, SupportMessage

class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ['id', 'username', 'email', 'password']
        extra_kwargs = {'password': {'write_only': True}}
    
    def validate_username(self, value):
        import re
        # Только латиница, цифры и нижнее подчёркивание
        if not re.match(r'^[A-Za-z0-9_]+$', value):
            raise serializers.ValidationError('Имя пользователя может содержать только латинские буквы, цифры и символ "_"')
        if len(value) < 3:
            raise serializers.ValidationError('Имя пользователя должно содержать минимум 3 символа')
        if len(value) > 30:
            raise serializers.ValidationError('Имя пользователя не должно превышать 30 символов')
        return value

    def validate_email(self, value):
        import re
        if not re.match(r'^[^\s@]+@([^\s@.,]+\.)+[^\s@.,]{2,}$', value):
            raise serializers.ValidationError('Введите корректный email')
        return value

    def validate_password(self, value):
        import re
        if not re.match(r'^[A-Za-z0-9!@#$%^&*()_+=-]+$', value):
            raise serializers.ValidationError('Пароль может содержать только латинские буквы, цифры и символы: !@#$%^&*()_+=-')
        if len(value) < 8:
            raise serializers.ValidationError('Пароль должен содержать минимум 8 символов')
        if len(value) > 128:
            raise serializers.ValidationError('Пароль не должен превышать 128 символов')
        return value

    def create(self, validated_data):
        user = User.objects.create_user(
            username=validated_data['username'],
            email=validated_data.get('email', ''),
            password=validated_data['password']
        )
        return user

class ProfileSerializer(serializers.ModelSerializer):
    class Meta:
        model = Profile
        fields = ['id', 'user', 'full_name', 'phone', 'city', 'passport', 'username', 'card_number', 'card_balance']
        read_only_fields = ['user', 'card_number', 'username', 'email']

class FlightSerializer(serializers.ModelSerializer):
    class Meta:
        model = Flight
        fields = '__all__'

class BookingSerializer(serializers.ModelSerializer):
    flight_details = FlightSerializer(source='flight', read_only=True)
    
    class Meta:
        model = Booking
        fields = ['id', 'user', 'flight', 'flight_details', 'tour_name', 'quantity', 'booking_date', 'passengers_count', 'total_price', 'status', 'payment_status']
        read_only_fields = ['user', 'booking_date']

class TourSerializer(serializers.ModelSerializer):
    class Meta:
        model = Tour
        fields = '__all__'

class SearchSerializer(serializers.Serializer):
    from_city = serializers.CharField(max_length=100)
    to_city = serializers.CharField(max_length=100)
    depart_date = serializers.DateField()
    return_date = serializers.DateField(required=False)
    adults = serializers.IntegerField(min_value=1)
    travel_class = serializers.ChoiceField(choices=['economy', 'business', 'first'])

class SupportChatSerializer(serializers.ModelSerializer):
    user_name = serializers.CharField(source='user.username', read_only=True)
    support_name = serializers.CharField(source='support_user.username', read_only=True)
    last_message = serializers.SerializerMethodField()
    
    class Meta:
        model = SupportChat
        fields = ['id', 'user', 'user_name', 'support_user', 'support_name', 'created_at', 'is_active', 'last_message']
        read_only_fields = ['user', 'support_user']
    
    def get_last_message(self, obj):
        last = obj.messages.order_by('-created_at').first()
        return last.message if last else None

class SupportMessageSerializer(serializers.ModelSerializer):
    sender_name = serializers.CharField(source='sender.username', read_only=True)
    
    class Meta:
        model = SupportMessage
        fields = ['id', 'chat', 'sender', 'sender_name', 'message', 'created_at', 'is_read']
        read_only_fields = ['sender', 'created_at', 'is_read']