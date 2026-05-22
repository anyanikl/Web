import re
from django.core.exceptions import ValidationError
from django.utils.translation import gettext as _

class AllowedCharactersValidator:
    #Проверяем, что пароль содержит только разрешённые символы
    
    def __init__(self, allowed_chars=r'^[A-Za-z0-9!@#$%^&*()_+=-]+$'):
        self.allowed_chars = allowed_chars
    
    def validate(self, password, user=None):
        if not re.match(self.allowed_chars, password):
            raise ValidationError(
                _('Пароль может содержать только латинские буквы, цифры и символы: !@#$%^&*()_+=-'),
                code='invalid_characters',
            )
    
    def get_help_text(self):
        return _('Пароль может содержать латинские буквы, цифры и символы !@#$%%^&*()_+=-')