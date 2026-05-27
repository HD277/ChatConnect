import json
from django.contrib.auth.models import User
from django.contrib.auth import authenticate, login, logout
from django.views.decorators.csrf import csrf_exempt
from django.db.models import Q
from django.http import JsonResponse

@csrf_exempt
def EditProfile(request):
    if not request.user.is_authenticated:
        return JsonResponse({"error": "Unauthorized"}, status=401)
        
    if request.method == "POST":
        try:
            data = json.loads(request.body)
        except json.JSONDecodeError:
            return JsonResponse({"error": "Invalid JSON"}, status=400)
            
        new_email = data.get("email")
        new_username = data.get("username")
        
        if not new_email or not new_username:
            return JsonResponse({"error": "Email and username are required"}, status=400)

        # Check if the new username is already taken
        if (
            new_username != request.user.username
            and User.objects.filter(username=new_username).exists()
        ):
            return JsonResponse({"error": "Username already exists. Please choose a different one."}, status=400)
        elif (
            new_email != request.user.email
            and User.objects.filter(email=new_email).exists()
        ):
            return JsonResponse({"error": "Email address already associated with another account. Please choose a different one."}, status=400)
        else:
            request.user.email = new_email
            request.user.username = new_username
            request.user.save()
            return JsonResponse({
                "success": True,
                "message": "Profile updated successfully.",
                "user": {"username": request.user.username, "email": request.user.email}
            })

    # GET: Pre-fill the form with the user's existing data
    return JsonResponse({
        "email": request.user.email,
        "username": request.user.username,
    })


@csrf_exempt
def SignupPage(request):
    if request.user.is_authenticated:
        return JsonResponse({
            "success": True,
            "user": {"username": request.user.username, "email": request.user.email}
        })

    if request.method == "POST":
        try:
            data = json.loads(request.body)
        except json.JSONDecodeError:
            return JsonResponse({"error": "Invalid JSON"}, status=400)
            
        uname = data.get("username")
        email = data.get("email")
        pass1 = data.get("password1")
        pass2 = data.get("password2")

        if not uname or not email or not pass1 or not pass2:
            return JsonResponse({"error": "All fields are required"}, status=400)

        if pass1 != pass2:
            return JsonResponse({"error": "Passwords do not match"}, status=400)

        # Check if a user with the same email or username already exists
        if User.objects.filter(username=uname).exists():
            return JsonResponse({"error": "A user with the same username already exists."}, status=400)

        elif User.objects.filter(email=email).exists():
            return JsonResponse({"error": "A user with the same email already exists."}, status=400)

        else:
            # Create the user
            user = User.objects.create_user(username=uname, email=email, password=pass1)
            user.save()
            # Log the user in after registration
            login(request, user)
            return JsonResponse({
                "success": True,
                "user": {"username": user.username, "email": user.email}
            })

    return JsonResponse({"error": "Method not allowed"}, status=405)


@csrf_exempt
def LoginPage(request):
    # GET: Check if user is authenticated (useful for SPA initial load session verification)
    if request.method == "GET":
        if request.user.is_authenticated:
            return JsonResponse({
                "authenticated": True,
                "user": {"username": request.user.username, "email": request.user.email}
            })
        return JsonResponse({"authenticated": False})

    if request.method == "POST":
        try:
            data = json.loads(request.body)
        except json.JSONDecodeError:
            return JsonResponse({"error": "Invalid JSON"}, status=400)
            
        email_or_username = data.get("email_or_username")
        pass1 = data.get("pass")
        
        if not email_or_username or not pass1:
            return JsonResponse({"error": "Missing email/username or password"}, status=400)

        try:
            curr_user = User.objects.get(Q(email=email_or_username) | Q(username=email_or_username))
        except User.DoesNotExist:
            return JsonResponse({"error": "User not found. Please check your Email/Username"}, status=400)

        user = authenticate(request, username=curr_user.username, password=pass1)
        if user is not None:
            login(request, user)
            return JsonResponse({
                "success": True,
                "user": {"username": user.username, "email": user.email}
            })
        else:
            return JsonResponse({"error": "Incorrect password. Please try again."}, status=400)
            
    return JsonResponse({"error": "Method not allowed"}, status=405)


@csrf_exempt
def LogoutPage(request):
    logout(request)
    return JsonResponse({"success": True})