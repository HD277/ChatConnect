import json
from django.contrib.auth.models import User
from chat.models import UserRelation
from django.http import JsonResponse
from django.views.decorators.csrf import csrf_exempt

@csrf_exempt
def delete_friend(request):
    if not request.user.is_authenticated:
        return JsonResponse({"error": "Unauthorized"}, status=401)
        
    if request.method == "POST":
        try:
            data = json.loads(request.body)
        except json.JSONDecodeError:
            return JsonResponse({"error": "Invalid JSON"}, status=400)
            
        username = data.get("username")
        if not username:
            return JsonResponse({"error": "Username is required"}, status=400)
            
        try:
            friend = User.objects.get(username=username)
            exists = UserRelation.objects.filter(user=request.user, friend=friend).exists()
            if not exists:
                return JsonResponse({"error": "Relation does not exist"}, status=404)
                
            user_relation = UserRelation.objects.get(user=request.user, friend=friend)
            user_relation.delete()

            try:
                user_relation_reverse = UserRelation.objects.get(user=friend, friend=request.user)
                user_relation_reverse.delete()
            except UserRelation.DoesNotExist:
                pass
                
            return JsonResponse({"success": True, "message": "Friend/request deleted successfully."})

        except User.DoesNotExist:
            return JsonResponse({"error": "User not found"}, status=404)
            
    return JsonResponse({"error": "Method not allowed"}, status=405)


@csrf_exempt
def accept_request(request):
    if not request.user.is_authenticated:
        return JsonResponse({"error": "Unauthorized"}, status=401)
        
    if request.method == "POST":
        try:
            data = json.loads(request.body)
        except json.JSONDecodeError:
            return JsonResponse({"error": "Invalid JSON"}, status=400)
            
        username = data.get("username")
        if not username:
            return JsonResponse({"error": "Username is required"}, status=400)
            
        try:
            friend = User.objects.get(username=username)
            exists = UserRelation.objects.filter(user=request.user, friend=friend).exists()
            if exists:
                return JsonResponse({"error": "Relation already exists"}, status=400)
                
            relation_key = username + "_" + request.user.username
            user_relation = UserRelation(
                user=request.user, friend=friend, accepted=True, relation_key=relation_key
            )
            user_relation.save()

            try:
                user_relation_reverse = UserRelation.objects.get(user=friend, friend=request.user)
                user_relation_reverse.accepted = True
                user_relation_reverse.relation_key = relation_key
                user_relation_reverse.save()
            except UserRelation.DoesNotExist:
                # If for some reason reverse relation doesn't exist, create it as accepted
                user_relation_reverse = UserRelation(
                    user=friend, friend=request.user, accepted=True, relation_key=relation_key
                )
                user_relation_reverse.save()
                
            return JsonResponse({"success": True, "message": "Friend Added successfully."})

        except User.DoesNotExist:
            return JsonResponse({"error": "User not found"}, status=404)
            
    return JsonResponse({"error": "Method not allowed"}, status=405)


@csrf_exempt
def add_friend(request):
    if not request.user.is_authenticated:
        return JsonResponse({"error": "Unauthorized"}, status=401)
        
    if request.method == "POST":
        try:
            data = json.loads(request.body)
        except json.JSONDecodeError:
            return JsonResponse({"error": "Invalid JSON"}, status=400)
            
        username = data.get("username")
        if not username:
            return JsonResponse({"error": "Username is required"}, status=400)
            
        try:
            friend = User.objects.get(username=username)
            exists = UserRelation.objects.filter(user=request.user, friend=friend).exists()
            if exists:
                return JsonResponse({"error": "Friend request or relation already exists"}, status=400)
                
            user_relation = UserRelation(user=request.user, friend=friend, accepted=False)
            user_relation.save()
            return JsonResponse({"success": True, "message": "Request sent successfully."})

        except User.DoesNotExist:
            return JsonResponse({"error": "User not found"}, status=404)
            
    return JsonResponse({"error": "Method not allowed"}, status=405)


def search(request):
    if not request.user.is_authenticated:
        return JsonResponse({"error": "Unauthorized"}, status=401)
        
    if request.method == "GET":
        query = request.GET.get("q", "")
        if query:
            # Exclude current user from search results
            users = User.objects.filter(username__icontains=query).exclude(id=request.user.id)
            users_list = [{"username": u.username} for u in users]
            return JsonResponse({"query": query, "users": users_list})
        return JsonResponse({"query": query, "users": []})
        
    return JsonResponse({"error": "Method not allowed"}, status=405)
