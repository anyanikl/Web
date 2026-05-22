from rest_framework import viewsets, status
from rest_framework.decorators import action, api_view, permission_classes
from rest_framework.decorators import action, api_view
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated, AllowAny
from rest_framework.authtoken.models import Token
from django.contrib.auth import authenticate
from django.contrib.auth.models import User
from django.utils import timezone
from django_filters.rest_framework import DjangoFilterBackend
from datetime import timedelta
from .models import Profile, Flight, Booking, Tour, EmailVerification
from .serializers import (
    UserSerializer, ProfileSerializer, FlightSerializer, 
    BookingSerializer, TourSerializer, SearchSerializer)
from .email_utils import generate_verification_code, send_verification_email
from django.http import JsonResponse
from .models import SupportChat, SupportMessage
from .serializers import SupportChatSerializer, SupportMessageSerializer


def hello(request):
    return JsonResponse({'message': 'Hello from Django!', 'status': 'ok'})

#АВТОРИЗАЦИЯ
@api_view(['POST'])
def user_login(request):
    username = request.data.get('username')
    password = request.data.get('password')
    user = authenticate(username=username, password=password)

    if user:
        if not user.is_active:
            return Response({'error': 'Подтвердите email перед входом'}, status=401)

        token, _ = Token.objects.get_or_create(user=user)
        return Response({
            'token': token.key,
            'user_id': user.id,
            'username': user.username,
            'email': user.email
        })
    return Response({'error': 'Неверный логин или пароль'}, status=401)

#ПОЛЬЗОВАТЕЛИ
class UserViewSet(viewsets.ModelViewSet):
    queryset = User.objects.all()
    serializer_class = UserSerializer
    permission_classes = [AllowAny]

    @action(detail=False, methods=['post'])
    def register(self, request):
        serializer = UserSerializer(data=request.data)
        if not serializer.is_valid():
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
        
        email = request.data.get('email')
        username = request.data.get('username')
        password = request.data.get('password')
        full_name = request.data.get('full_name')
        if User.objects.filter(email=email).exists():
            return Response({'error': 'Пользователь с таким email уже существует'}, status=400)
        if User.objects.filter(username=username).exists():
            return Response({'error': 'Пользователь с таким именем уже существует'}, status=400)

        # Создаём пользователя НЕАКТИВНОГО
        user = User.objects.create_user(
            username=username,
            email=email,
            password=password,
            is_active=False)

        # Создаём профиль
        Profile.objects.create(
            user=user,
            full_name=full_name or username,
            username=username,
            email=email,
            phone='',
            city='',
            passport='')

        # Генерируем код
        code = generate_verification_code()
        EmailVerification.objects.update_or_create(
            user=user,
            defaults={'code': code, 'created_at': timezone.now(), 'is_verified': False})

        # Отправляем email
        try:
            send_verification_email(email, code)
            return Response({
                'message': 'Код подтверждения отправлен на email',
                'user_id': user.id
            }, status=201)
        except Exception as e:
            user.delete()
            return Response({'error': f'Ошибка отправки email: {str(e)}'}, status=500)


    @action(detail=False, methods=['post'])
    def verify_code(self, request):
        user_id = request.data.get('user_id')
        code = request.data.get('code')

        try:
            verification = EmailVerification.objects.get(user_id=user_id, code=code)
            if timezone.now() - verification.created_at > timedelta(minutes=10):
                return Response({'error': 'Код истёк. Запросите новый.'}, status=400)

            verification.is_verified = True
            verification.save()

            user = verification.user
            user.is_active = True
            user.save()

            #СОЗДАЁМ ТОКЕН
            token, _ = Token.objects.get_or_create(user=user)

            return Response({
                'message': 'Email подтверждён!',
                'token': token.key,
                'user_id': user.id,
                'username': user.username
            })
        except EmailVerification.DoesNotExist:
            return Response({'error': 'Неверный код'}, status=400)
        
    @action(detail=False, methods=['post'])
    def resend_code(self, request):
        user_id = request.data.get('user_id')
        try:
            user = User.objects.get(id=user_id, is_active=False)
            verification, _ = EmailVerification.objects.get_or_create(user=user)
            verification.code = generate_verification_code()
            verification.created_at = timezone.now()
            verification.save()

            send_verification_email(user.email, verification.code)
            return Response({'message': 'Новый код отправлен'})
        except User.DoesNotExist:
            return Response({'error': 'Пользователь не найден'}, status=400)

#ПРОФИЛИ
class ProfileViewSet(viewsets.ModelViewSet):
    queryset = Profile.objects.all()
    serializer_class = ProfileSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return Profile.objects.filter(user=self.request.user)

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)

#РЕЙСЫ
class FlightViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = Flight.objects.all()
    serializer_class = FlightSerializer
    permission_classes = [AllowAny]

    @action(detail=False, methods=['post'])
    def search(self, request):
        serializer = SearchSerializer(data=request.data)
        if serializer.is_valid():
            data = serializer.data
            flights = Flight.objects.filter(
                from_city__icontains=data['from_city'],
                to_city__icontains=data['to_city']
            )
            result_serializer = FlightSerializer(flights, many=True)
            return Response(result_serializer.data)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

#БРОНИРОВАНИЯ 
class BookingViewSet(viewsets.ModelViewSet):
    queryset = Booking.objects.all()
    serializer_class = BookingSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        user = self.request.user
        if user.is_staff or user.username == 'support':
            return Booking.objects.all()
        return Booking.objects.filter(user=user)

    def perform_create(self, serializer):
        user = self.request.user
        if user.is_staff or user.username == 'support':
            raise PermissionError('Поддержка не может бронировать билеты')
        
        # Получаем данные из запроса
        tour_name = self.request.data.get('tour_name')
        quantity = self.request.data.get('quantity', 1)
        
        serializer.save(
            user=user,
            tour_name=tour_name,
            quantity=quantity
        )
    
    @action(detail=True, methods=['post'])
    def cancel(self, request, pk=None):
        booking = self.get_object()
        if booking.payment_status:
            return Response({'error': 'Нельзя отменить оплаченный билет'}, status=400)
        booking.status = 'cancelled'
        booking.save()
        return Response({'status': 'cancelled'})

#ТУРЫ
class TourViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = Tour.objects.all()
    serializer_class = TourSerializer
    permission_classes = [AllowAny]
    filter_backends = [DjangoFilterBackend]
    filterset_fields = ['category']

    @action(detail=False, methods=['get'])
    def latest(self, request):
        latest_tours = Tour.objects.all().order_by('-id')[:3]
        serializer = self.get_serializer(latest_tours, many=True)
        return Response(serializer.data)


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def get_current_user(request):
    serializer = UserSerializer(request.user)
    return Response(serializer.data)


class SupportChatViewSet(viewsets.ModelViewSet):
    queryset = SupportChat.objects.all()  
    serializer_class = SupportChatSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        user = self.request.user
        if user.is_staff:
            return SupportChat.objects.filter(is_active=True)
        return SupportChat.objects.filter(user=user)

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)

    @action(detail=True, methods=['post'])
    def assign(self, request, pk=None):
        chat = self.get_object()
        user = request.user
        
        # Проверяем, что пользователь — оператор
        if user.is_staff or user.username == 'support':
            if chat.support_user is None:
                chat.support_user = user
                chat.save()
                return Response({
                    'status': 'assigned',
                    'support_user': user.id,
                    'support_name': user.username
                })
            return Response({'error': 'Chat already assigned'}, status=400)
        return Response({'error': 'Permission denied'}, status=403)
    
    @action(detail=False, methods=['get'])
    def stats(self, request):
        user = request.user
        if not (user.is_staff or user.username == 'support'):
            return Response({'error': 'Access denied'}, status=403)
        
        total_chats = SupportChat.objects.count()
        active_chats = SupportChat.objects.filter(is_active=True).count()
        closed_chats = SupportChat.objects.filter(is_active=False).count()
        
        # Чаты, назначенные текущему оператору
        my_chats = SupportChat.objects.filter(support_user=user).count()
        my_active_chats = SupportChat.objects.filter(support_user=user, is_active=True).count()
        my_closed_chats = SupportChat.objects.filter(support_user=user, is_active=False).count()
        
        # Сообщения за сегодня
        today = timezone.now().date()
        today_messages = SupportMessage.objects.filter(created_at__date=today).count()
        
        return Response({
            'total_chats': total_chats,
            'active_chats': active_chats,
            'closed_chats': closed_chats,
            'my_chats': my_chats,
            'my_active_chats': my_active_chats,
            'my_closed_chats': my_closed_chats,
            'today_messages': today_messages,
        })
    
    @action(detail=True, methods=['post'])
    def close(self, request, pk=None):
        chat = self.get_object()
        # Проверяем, что пользователь — оператор или владелец чата
        if request.user.is_staff or request.user.username == 'support' or request.user == chat.user:
            chat.is_active = False
            chat.closed_at = timezone.now()
            chat.save()
            return Response({'status': 'closed', 'is_active': False})
        return Response({'error': 'Permission denied'}, status=403)


class SupportMessageViewSet(viewsets.ModelViewSet):
    queryset = SupportMessage.objects.all()
    serializer_class = SupportMessageSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        user = self.request.user
        chat_id = self.request.query_params.get('chat')
        
        # Если передан chat_id — возвращаем сообщения ТОЛЬКО для этого чата
        if chat_id:
            return SupportMessage.objects.filter(chat_id=chat_id).order_by('created_at')
        
        # Для админа/поддержки — все сообщения
        if user.is_staff or user.username == 'support':
            return SupportMessage.objects.all().order_by('created_at')
        
        # Для обычного пользователя — только его чаты
        return SupportMessage.objects.filter(chat__user=user).order_by('created_at')

    def perform_create(self, serializer):
        chat_id = self.request.data.get('chat')
        chat = SupportChat.objects.get(id=chat_id)
        serializer.save(
            sender=self.request.user,
            chat=chat
        )
    
    @action(detail=True, methods=['post'])
    def mark_read(self, request, pk=None):
        message = self.get_object()
        message.is_read = True
        message.save()
        return Response({'status': 'read'})
    
    @action(detail=False, methods=['get'])
    def stats(self, request):
        user = request.user
        if not (user.is_staff or user.username == 'support'):
            return Response({'error': 'Access denied'}, status=403)
        
        total_chats = SupportChat.objects.count()
        active_chats = SupportChat.objects.filter(is_active=True).count()
        closed_chats = SupportChat.objects.filter(is_active=False).count()
        
        # Чаты, назначенные текущему оператору
        my_chats = SupportChat.objects.filter(support_user=user).count()
        my_active_chats = SupportChat.objects.filter(support_user=user, is_active=True).count()
        my_closed_chats = SupportChat.objects.filter(support_user=user, is_active=False).count()
        
        # Сообщения за сегодня
        today = timezone.now().date()
        today_messages = SupportMessage.objects.filter(created_at__date=today).count()
        
        # Среднее время ответа (от создания чата до первого ответа поддержки)
        response_times = []
        for chat in SupportChat.objects.filter(support_user__isnull=False):
            first_support_message = SupportMessage.objects.filter(
                chat=chat, 
                sender__username='support'
            ).order_by('created_at').first()
            if first_support_message:
                diff = first_support_message.created_at - chat.created_at
                response_times.append(diff.total_seconds() / 60)  # в минутах
        
        avg_response_time = sum(response_times) / len(response_times) if response_times else 0
        
        return Response({
            'total_chats': total_chats,
            'active_chats': active_chats,
            'closed_chats': closed_chats,
            'my_chats': my_chats,
            'my_active_chats': my_active_chats,
            'my_closed_chats': my_closed_chats,
            'today_messages': today_messages,
            'avg_response_time': round(avg_response_time, 1)
        })
