import random
from django.core.mail import send_mail
from django.conf import settings

def generate_verification_code():
    #Генерирует 6-значный код подтверждения
    return str(random.randint(100000, 999999))

def send_verification_email(user_email, code):
    #Отправляет код подтверждения на email пользователя
    subject = 'Подтверждение регистрации - SkyWay'
    message = f'''
    Здравствуйте!
    
    Ваш код подтверждения для регистрации на сайте SkyWay: {code}
    
    Введите этот код на сайте для завершения регистрации.
    
    Код действителен в течение 10 минут.
    
    С уважением,
    Команда SkyWay
    '''
    
    try:
        send_mail(
            subject,
            message,
            settings.DEFAULT_FROM_EMAIL,
            [user_email],
            fail_silently=False
        )
        return True
    except Exception as e:
        print(f"Ошибка отправки письма: {e}")
        return False