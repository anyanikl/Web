from django.test import TestCase
from django.urls import reverse
from rest_framework.test import APIClient
from rest_framework import status
from django.contrib.auth.models import User
from django.core import mail
from django.utils import timezone
from datetime import datetime, timedelta
from .models import Profile, Tour, Flight, Booking, SupportChat, SupportMessage, EmailVerification

# TC-01 до TC-07: ТЕСТИРОВАНИЕ РЕГИСТРАЦИИ
class RegistrationTestCase(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.register_url = '/api/users/register/'
        self.valid_user_data = {
            'username': 'testuser',
            'email': 'test@example.com',
            'password': 'Test123!',
            'full_name': 'Тестовый Пользователь'
        }
    
    # TC-01: Регистрация с корректными данными
    def test_tc01_register_success(self):
        response = self.client.post(self.register_url, self.valid_user_data)
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertTrue('user_id' in response.data)
        self.assertTrue('message' in response.data)
        self.assertEqual(response.data['message'], 'Код подтверждения отправлен на email')
    
    # TC-02: Регистрация с существующим email
    def test_tc02_register_duplicate_email(self):
        # Сначала создаём пользователя
        self.client.post(self.register_url, self.valid_user_data)
        # Пытаемся создать с тем же email
        response = self.client.post(self.register_url, self.valid_user_data)
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        # Проверяем, что есть сообщение об ошибке (поле может быть 'error' или другое)
        error_message = response.data.get('error') or response.data.get('detail') or str(response.data)
        self.assertTrue('email' in error_message.lower() or 'существует' in error_message)
    
    # TC-03: Регистрация с коротким username (<3 символов)
    def test_tc03_register_short_username(self):
        data = self.valid_user_data.copy()
        data['username'] = 'a'
        response = self.client.post(self.register_url, data)
        # Валидация на бэкенде должна отловить
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
    
    # TC-04: Регистрация с username на кириллице
    def test_tc04_register_cyrillic_username(self):
        data = self.valid_user_data.copy()
        data['username'] = 'Иван'
        response = self.client.post(self.register_url, data)
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
    
    # TC-05: Регистрация с коротким паролем (<8 символов)
    def test_tc05_register_short_password(self):
        data = self.valid_user_data.copy()
        data['password'] = 'pass'
        response = self.client.post(self.register_url, data)
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
    
    # TC-06: Подтверждение email с верным кодом
    def test_tc06_verify_correct_code(self):
        # Регистрируем пользователя
        register_response = self.client.post(self.register_url, self.valid_user_data)
        user_id = register_response.data['user_id']
        
        # Получаем код из EmailVerification
        verification = EmailVerification.objects.get(user_id=user_id)
        
        # Отправляем запрос на верификацию
        verify_url = '/api/users/verify_code/'
        response = self.client.post(verify_url, {
            'user_id': user_id,
            'code': verification.code
        })
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertTrue('token' in response.data)

    # TC-06.1: Создание токена после подтверждения email
    def test_tc06_1_token_created_after_verification(self):
        # Регистрация
        response = self.client.post(self.register_url, self.valid_user_data)
        user_id = response.data['user_id']
        
        # Получаем код из БД
        verification = EmailVerification.objects.get(user_id=user_id)
        
        # Подтверждаем email
        verify_response = self.client.post('/api/users/verify_code/', {
            'user_id': user_id,
            'code': verification.code
        })
        
        # Проверяем, что токен создался
        self.assertEqual(verify_response.status_code, status.HTTP_200_OK)
        self.assertTrue('token' in verify_response.data)
        self.assertIsNotNone(verify_response.data['token'])
        self.assertTrue(len(verify_response.data['token']) > 10)
    
    # TC-07: Подтверждение email с неверным кодом
    def test_tc07_verify_wrong_code(self):
        # Регистрируем пользователя
        register_response = self.client.post(self.register_url, self.valid_user_data)
        user_id = register_response.data['user_id']
        
        # Отправляем неверный код
        verify_url = '/api/users/verify_code/'
        response = self.client.post(verify_url, {
            'user_id': user_id,
            'code': '000000'
        })
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertIn('Неверный код', response.data['error'])

# TC-08 до TC-12: ТЕСТИРОВАНИЕ АВТОРИЗАЦИИ
class LoginTestCase(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.login_url = '/api/login/'
        # Создаём активного пользователя
        self.user = User.objects.create_user(
            username='testuser',
            email='test@example.com',
            password='Test123!',
            is_active=True
        )
    
    # TC-08: Вход с корректными данными
    def test_tc08_login_success(self):
        response = self.client.post(self.login_url, {
            'username': 'testuser',
            'password': 'Test123!'
        })
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertTrue('token' in response.data)
        self.assertEqual(response.data['username'], 'testuser')
    
    # TC-09: Вход с неверным паролем
    def test_tc09_login_wrong_password(self):
        response = self.client.post(self.login_url, {
            'username': 'testuser',
            'password': 'WrongPassword!'
        })
        self.assertEqual(response.status_code, status.HTTP_401_UNAUTHORIZED)
        self.assertIn('Неверный логин или пароль', response.data['error'])
    
    # TC-10: Вход несуществующего пользователя
    def test_tc10_login_nonexistent_user(self):
        response = self.client.post(self.login_url, {
            'username': 'nonexistent',
            'password': 'Test123!'
        })
        self.assertEqual(response.status_code, status.HTTP_401_UNAUTHORIZED)
    
    # TC-11: Вход поддержки (support)
    def test_tc11_login_support(self):
        # Создаём support пользователя
        support_user = User.objects.create_user(
            username='support',
            email='support@skyway.com',
            password='support123',
            is_active=True,
            is_staff=True
        )
        response = self.client.post(self.login_url, {
            'username': 'support',
            'password': 'support123'
        })
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertTrue('token' in response.data)
    
    # TC-12: Доступ к профилю без токена
    def test_tc12_profile_without_token(self):
        response = self.client.get('/api/profiles/')
        self.assertEqual(response.status_code, status.HTTP_401_UNAUTHORIZED)


# TC-13 до TC-17: ТЕСТИРОВАНИЕ КАТАЛОГА ТУРОВ
class TourCatalogTestCase(TestCase):
    def setUp(self):
        self.client = APIClient()
        # Создаём тестовые туры
        self.tour1 = Tour.objects.create(
            destination='Турция / Анталия',
            start_date='2025-06-01',
            end_date='2025-06-10',
            price=50000,
            category='beach'
        )
        self.tour2 = Tour.objects.create(
            destination='Италия / Рим',
            start_date='2025-07-01',
            end_date='2025-07-10',
            price=80000,
            category='culture'
        )
        self.tour3 = Tour.objects.create(
            destination='Франция / Париж',
            start_date='2025-08-01',
            end_date='2025-08-10',
            price=90000,
            category='romantic'
        )
    
    # TC-13: Загрузка главной страницы (3 тура)
    def test_tc13_get_latest_tours(self):
        response = self.client.get('/api/tours/latest/')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(len(response.data), 3)
    
    # TC-14: Переход на страницу всех туров
    def test_tc14_get_all_tours(self):
        response = self.client.get('/api/tours/')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(len(response.data), 3)
    
    # TC-15: Фильтрация по категориям
    def test_tc15_filter_by_category(self):
        response = self.client.get('/api/tours/?category=beach')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        for tour in response.data:
            self.assertEqual(tour['category'], 'beach')
    
    # TC-16: Открытие детальной страницы тура
    def test_tc16_get_tour_detail(self):
        response = self.client.get(f'/api/tours/{self.tour1.id}/')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data['destination'], 'Турция / Анталия')
    
    # TC-17: Добавление тура в корзину тестируется на фронтенде


# TC-18 до TC-21: ТЕСТИРОВАНИЕ ПОИСКА АВИАБИЛЕТОВ
class FlightSearchTestCase(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.flight1 = Flight.objects.create(
            from_city='Москва',
            to_city='Сочи',
            depart_time=datetime.now() + timedelta(days=5),
            arrive_time=datetime.now() + timedelta(days=5, hours=3),
            airline='Аэрофлот',
            flight_number='SU1234',
            price_economy=8500,
            price_business=15000,
            price_first=25000,
        )
    
    # TC-18: Поиск существующего маршрута
    def test_tc18_search_existing_route(self):
        response = self.client.post('/api/flights/search/', {
            'from_city': 'Москва',
            'to_city': 'Сочи',
            'depart_date': (datetime.now() + timedelta(days=5)).date().isoformat(),
            'adults': 1,
            'travel_class': 'economy'
        })
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(len(response.data), 1)
    
    # TC-19: Поиск несуществующего маршрута
    def test_tc19_search_nonexistent_route(self):
        response = self.client.post('/api/flights/search/', {
            'from_city': 'Москва',
            'to_city': 'Марс',
            'depart_date': datetime.now().date().isoformat(),
            'adults': 1,
            'travel_class': 'economy'
        })
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(len(response.data), 0)
    
    # TC-20: Выбор рейса (получение деталей)
    def test_tc20_get_flight_details(self):
        response = self.client.get(f'/api/flights/{self.flight1.id}/')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data['flight_number'], 'SU1234')
    
    # TC-21: Выбор класса (цены разные)
    def test_tc21_different_class_prices(self):
        response = self.client.get(f'/api/flights/{self.flight1.id}/')
        self.assertEqual(float(response.data['price_economy']), 8500)
        self.assertEqual(float(response.data['price_business']), 15000)
        self.assertEqual(float(response.data['price_first']), 25000)


# TC-22 до TC-28: ТЕСТИРОВАНИЕ КОРЗИНЫ И ОПЛАТЫ
class CartAndPaymentTestCase(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.user = User.objects.create_user(
            username='testuser',
            password='Test123!',
            is_active=True
        )
        self.client.force_authenticate(user=self.user)
        
        self.flight = Flight.objects.create(
            from_city='Москва',
            to_city='Сочи',
            depart_time=datetime.now() + timedelta(days=5),
            arrive_time=datetime.now() + timedelta(days=5, hours=3),
            airline='Аэрофлот',
            flight_number='SU1234',
            price_economy=8500,
            price_business=15000,
            price_first=25000,
        )
    
    # TC-26: Создание бронирования (переход к оплате)
    def test_tc26_create_booking(self):
        booking_data = {
            'flight': self.flight.id,
            'passengers_count': 2,
            'total_price': 17000,
            'status': 'pending',
            'payment_status': False
        }
        response = self.client.post('/api/bookings/', booking_data)
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(response.data['passengers_count'], 2)
    
    # TC-28: Сохранение бронирования в БД
    def test_tc28_booking_saved_in_db(self):
        booking = Booking.objects.create(
            user=self.user,
            flight=self.flight,
            passengers_count=2,
            total_price=17000,
            status='pending'
        )
        self.assertEqual(Booking.objects.count(), 1)
        self.assertEqual(booking.user.username, 'testuser')
    
    # TC-44: Отмена бронирования
    def test_tc44_cancel_booking(self):
        booking = Booking.objects.create(
            user=self.user,
            flight=self.flight,
            passengers_count=2,
            total_price=17000,
            status='pending'
        )
        response = self.client.post(f'/api/bookings/{booking.id}/cancel/')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        
        booking.refresh_from_db()
        self.assertEqual(booking.status, 'cancelled')


# TC-29 до TC-39: ТЕСТИРОВАНИЕ ЧАТА ПОДДЕРЖКИ, TC-35,37 - тестирование на фронте
class SupportChatTestCase(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.user = User.objects.create_user(
            username='testuser',
            password='Test123!',
            is_active=True
        )
        self.support_user = User.objects.create_user(
            username='support',
            password='support123',
            is_active=True,
            is_staff=True
        )
        self.client.force_authenticate(user=self.user)
    
    # TC-29: Создание обращения
    def test_tc29_create_chat(self):
        response = self.client.post('/api/support-chats/', {})
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertTrue('id' in response.data)
    
    # TC-30: Отправка сообщения
    def test_tc30_send_message(self):
        # Сначала создаём чат
        chat_response = self.client.post('/api/support-chats/', {})
        chat_id = chat_response.data['id']
        
        # Отправляем сообщение
        message_response = self.client.post('/api/support-messages/', {
            'chat': chat_id,
            'message': 'Тестовое сообщение'
        })
        self.assertEqual(message_response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(message_response.data['message'], 'Тестовое сообщение')
    
    # TC-33: Вход оператора (уже тестировалось в TC-11)
    
    # TC-35: Назначение чата оператору на фронте
    
    # TC-36: Ответ оператора
    def test_tc36_support_reply(self):
        # Создаём чат
        chat_response = self.client.post('/api/support-chats/', {})
        chat_id = chat_response.data['id']
        
        # Отправляем сообщение от пользователя
        self.client.post('/api/support-messages/', {
            'chat': chat_id,
            'message': 'Вопрос от пользователя'
        })
        
        # Переключаемся на поддержку
        self.client.force_authenticate(user=self.support_user)
        
        # Отправляем ответ
        response = self.client.post('/api/support-messages/', {
            'chat': chat_id,
            'message': 'Ответ поддержки'
        })
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
    
    # TC-37: Закрытие чата (на фронтенде)
    
    # TC-38: Фильтрация чатов (на фронтенде)
    
    # TC-39: Просмотр статистики
    def test_tc39_support_stats(self):
        self.client.force_authenticate(user=self.support_user)
        response = self.client.get('/api/support-chats/stats/')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertTrue('total_chats' in response.data)
        self.assertTrue('active_chats' in response.data)


# TC-40 до TC-44: ТЕСТИРОВАНИЕ ЛИЧНОГО КАБИНЕТА
class ProfileTestCase(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.user = User.objects.create_user(
            username='testuser',
            email='test@example.com',
            password='Test123!',
            is_active=True
        )
        self.profile = Profile.objects.create(
            user=self.user,
            full_name='Тестовый Пользователь',
            phone='+7 900 111 22 33',
            city='Москва',
            passport='1234 567890'
        )
        self.client.force_authenticate(user=self.user)
    
    # TC-40: Загрузка профиля
    def test_tc40_get_profile(self):
        response = self.client.get('/api/profiles/')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data[0]['full_name'], 'Тестовый Пользователь')
    
    # TC-41: Редактирование профиля
    def test_tc41_update_profile(self):
        profile_id = self.profile.id
        response = self.client.put(f'/api/profiles/{profile_id}/', {
            'full_name': 'Новое Имя',
            'phone': '+7 900 999 88 77',
            'city': 'СПб',
            'passport': '5678 123456'
        })
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data['full_name'], 'Новое Имя')


# TC-45 до TC-59: ТЕСТИРОВАНИЕ API (эндпоинты)
class APIEndpointTestCase(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.user = User.objects.create_user(
            username='testuser',
            password='Test123!',
            is_active=True
        )
        self.client.force_authenticate(user=self.user)
        
        self.tour = Tour.objects.create(
            destination='Тестовый тур',
            start_date='2025-06-01',
            end_date='2025-06-10',
            price=50000,
            category='city'
        )
        
        self.flight = Flight.objects.create(
            from_city='Москва',
            to_city='Сочи',
            depart_time=datetime.now() + timedelta(days=5),
            arrive_time=datetime.now() + timedelta(days=5, hours=3),
            airline='Аэрофлот',
            flight_number='SU1234',
            price_economy=8500,
            price_business=15000,
            price_first=25000,
        )
    
    # TC-45: GET /api/tours/
    def test_tc45_get_tours(self):
        response = self.client.get('/api/tours/')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
    
    # TC-46: GET /api/tours/{id}/
    def test_tc46_get_tour_detail(self):
        response = self.client.get(f'/api/tours/{self.tour.id}/')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
    
    # TC-47: GET /api/tours/latest/
    def test_tc47_get_latest_tours(self):
        response = self.client.get('/api/tours/latest/')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
    
    # TC-48: GET /api/flights/
    def test_tc48_get_flights(self):
        response = self.client.get('/api/flights/')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
    
    # TC-54: GET /api/bookings/
    def test_tc54_get_bookings(self):
        response = self.client.get('/api/bookings/')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
    
    # TC-55: GET /api/support-chats/
    def test_tc55_get_support_chats(self):
        response = self.client.get('/api/support-chats/')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
    
    # TC-58: GET /api/support-chats/stats/
    def test_tc58_get_support_stats(self):
        self.client.force_authenticate(user=User.objects.get(username='testuser'))
        response = self.client.get('/api/support-chats/stats/')
        # Обычный пользователь не имеет доступа к статистике
        self.assertEqual(response.status_code, status.HTTP_403_FORBIDDEN)
    
    # TC-59: POST /api/support-messages/
    def test_tc59_post_support_message(self):
        chat = SupportChat.objects.create(user=self.user)
        response = self.client.post('/api/support-messages/', {
            'chat': chat.id,
            'message': 'Тестовое сообщение'
        })
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)