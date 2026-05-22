from django.contrib import admin
from .models import Tour, Flight, Booking, Profile

@admin.register(Tour)
class TourAdmin(admin.ModelAdmin):
    list_display = ('destination', 'start_date', 'end_date', 'price', 'category')
    list_filter = ('category',)
    search_fields = ('destination',)

@admin.register(Flight)
class FlightAdmin(admin.ModelAdmin):
    list_display = ('flight_number', 'from_city', 'to_city', 'depart_time', 'price_economy')
    search_fields = ('flight_number', 'from_city', 'to_city')

@admin.register(Booking)
class BookingAdmin(admin.ModelAdmin):
    list_display = ('id', 'user', 'get_item_name', 'total_price', 'status', 'payment_status', 'booking_date')
    list_filter = ('status', 'payment_status', 'booking_date')
    search_fields = ('user__username', 'flight__flight_number', 'tour_name')
    
    def get_item_name(self, obj):
        if obj.flight:
            return f"{obj.flight.from_city} → {obj.flight.to_city}"
        elif obj.tour_name:
            return f"{obj.tour_name}"
        return "—"
    get_item_name.short_description = 'FLIGHT'

@admin.register(Profile)
class ProfileAdmin(admin.ModelAdmin):
    list_display = ('user', 'full_name', 'phone', 'city')
    search_fields = ('full_name', 'phone')
