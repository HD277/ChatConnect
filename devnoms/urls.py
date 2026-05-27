from django.contrib import admin
from chat.views import *
from django.urls import path
from django.conf import settings
from django.contrib.staticfiles.urls import static

urlpatterns = [
    path("admin/", admin.site.urls),
    path("api/", LoginPage, name="login"),
    path("api/signup/", SignupPage, name="signup"),
    path("api/logout/", LogoutPage, name="logout"),
    path("api/user/", HomePage, name="home"),
    path("api/edit/", EditProfile, name="edit"),
    path("api/user/<str:username>/", userprofile, name="username"),
    path("api/add_friend/", add_friend, name="add_friend"),
    path("api/accept_request/", accept_request, name="accept_request"),
    path("api/delete_friend/", delete_friend, name="delete_friend"),
    path("api/search/", search, name="search"),
    # re_path(r"^.*/$", RedirectView.as_view(pattern_name="login", permanent=False)),
    path("api/chat/<str:username>/", chat, name="chat"),
]


if settings.DEBUG:
    urlpatterns += static(settings.STATIC_URL, document_root=settings.STATIC_ROOT)

