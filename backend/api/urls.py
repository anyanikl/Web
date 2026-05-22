from django.urls import path, include
from rest_framework.routers import DefaultRouter
from . import views

router = DefaultRouter()
router.register(r'users', views.UserViewSet)
router.register(r'profiles', views.ProfileViewSet)
router.register(r'flights', views.FlightViewSet)
router.register(r'bookings', views.BookingViewSet)
router.register(r'tours', views.TourViewSet)
router.register(r'support-chats', views.SupportChatViewSet)
router.register(r'support-messages', views.SupportMessageViewSet)

urlpatterns = [
    path('hello/', views.hello, name='hello'),
    path('login/', views.user_login, name='login'),
    path('me/', views.get_current_user, name='me'),
    path('', include(router.urls)),
]