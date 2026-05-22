from django.db import models
from django.contrib.auth.models import User
import random
import string

class Profile(models.Model):
    user = models.OneToOneField(User, on_delete=models.CASCADE)
    full_name = models.CharField(max_length=255, verbose_name='ФИО')
    phone = models.CharField(max_length=20, verbose_name='Телефон', blank=True)
    city = models.CharField(max_length=100, verbose_name='Город', blank=True)
    passport = models.CharField(max_length=50, verbose_name='Паспортные данные', blank=True)
    username = models.CharField(max_length=150, verbose_name='Имя пользователя', blank=True)
    email = models.EmailField(max_length=254, verbose_name='Email', blank=True)
    card_number = models.CharField(max_length=16, verbose_name='Номер карты', unique=True, blank=True, null=True)
    card_balance = models.DecimalField(max_digits=10, decimal_places=2, default=0, verbose_name='Баланс карты')

    def generate_card_number(self):
        #Генерирует уникальный 16-значный номер карты
        while True:
            # Формат: 4000 1234 5678 9012
            card_num = '4' + ''.join(random.choices(string.digits, k=15))
            if not Profile.objects.filter(card_number=card_num).exists():
                return card_num

    def save(self, *args, **kwargs):
        if not self.card_number:
            self.card_number = self.generate_card_number()
        super().save(*args, **kwargs)

    def __str__(self):
        return self.full_name

class Flight(models.Model):
    CLASS_CHOICES = [
        ('economy', 'Эконом'),
        ('business', 'Бизнес'),
        ('first', 'Первый класс'),
    ]
    
    from_city = models.CharField(max_length=100, verbose_name='Откуда')
    to_city = models.CharField(max_length=100, verbose_name='Куда')
    depart_time = models.DateTimeField(verbose_name='Время вылета')
    arrive_time = models.DateTimeField(verbose_name='Время прилета')
    airline = models.CharField(max_length=50, verbose_name='Авиакомпания')
    flight_number = models.CharField(max_length=10, verbose_name='Номер рейса')
    price_economy = models.DecimalField(max_digits=10, decimal_places=2, verbose_name='Цена (эконом)')
    price_business = models.DecimalField(max_digits=10, decimal_places=2, verbose_name='Цена (бизнес)')
    price_first = models.DecimalField(max_digits=10, decimal_places=2, verbose_name='Цена (первый)')
    seats_total = models.IntegerField(default=100, verbose_name='Всего мест')
    seats_booked = models.IntegerField(default=0, verbose_name='Забронировано мест')
    
    def seats_available(self):
        return self.seats_total - self.seats_booked
    
    def __str__(self):
        return f"{self.flight_number}: {self.from_city} → {self.to_city}"

class Booking(models.Model):
    STATUS_CHOICES = [
        ('pending', 'Ожидает оплаты'),
        ('paid', 'Оплачено'),
        ('confirmed', 'Подтвержден'),
        ('cancelled', 'Отменен'),
        ('completed', 'Завершен'),
    ]
    
    user = models.ForeignKey(User, on_delete=models.CASCADE)
    flight = models.ForeignKey(Flight, on_delete=models.CASCADE, null=True, blank=True)  
    tour_name = models.CharField(max_length=200, blank=True, null=True) 
    quantity = models.IntegerField(default=1)  
    booking_date = models.DateTimeField(auto_now_add=True)
    passengers_count = models.IntegerField(verbose_name='Количество пассажиров', default=1)
    total_price = models.DecimalField(max_digits=10, decimal_places=2, verbose_name='Итоговая цена')
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='pending')
    payment_status = models.BooleanField(default=False, verbose_name='Оплачено')
    
    def __str__(self):
        return f"Booking #{self.id} - {self.user.username}"
    
class Tour(models.Model):
    CATEGORY_CHOICES = [
        ('active', 'Активный отдых'),
        ('romantic', 'Романтика'),
        ('beach', 'Пляжный отдых'),
        ('city', 'Городской туризм'),
        ('wellness', 'Велнес и здоровье'),
        ('culture', 'Культура и искусство'),
    ]
    
    destination = models.CharField(max_length=200, verbose_name='Направление')
    start_date = models.DateField(verbose_name='Дата начала')
    end_date = models.DateField(verbose_name='Дата окончания')
    price = models.DecimalField(max_digits=10, decimal_places=2, verbose_name='Цена')
    description = models.TextField(verbose_name='Описание', blank=True)
    image = models.ImageField(upload_to='tours/', blank=True)
    category = models.CharField(max_length=20, choices=CATEGORY_CHOICES, default='city', verbose_name='Категория')
    
    def __str__(self):
        return self.destination
    
class EmailVerification(models.Model):
    user = models.OneToOneField(User, on_delete=models.CASCADE)
    code = models.CharField(max_length=6)
    created_at = models.DateTimeField(auto_now_add=True)
    is_verified = models.BooleanField(default=False)

    def __str__(self):
        return f"{self.user.email} - {self.code}"

class SupportChat(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='user_chats')
    support_user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='support_chats', null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    is_active = models.BooleanField(default=True)
    closed_at = models.DateTimeField(null=True, blank=True)
    
    def __str__(self):
        return f"Chat {self.id}: {self.user.username}"

class SupportMessage(models.Model):
    chat = models.ForeignKey(SupportChat, on_delete=models.CASCADE, related_name='messages')
    sender = models.ForeignKey(User, on_delete=models.CASCADE)
    message = models.TextField()
    created_at = models.DateTimeField(auto_now_add=True)
    is_read = models.BooleanField(default=False)
    
    def __str__(self):
        return f"Message {self.id} from {self.sender.username}"