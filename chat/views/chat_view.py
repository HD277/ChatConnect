from django.contrib.auth.models import User
from chat.models import UserRelation, Messages
from django.http import JsonResponse

def chat(request, username):
    if not request.user.is_authenticated:
        return JsonResponse({"error": "Unauthorized"}, status=401)
        
    try:
        usersen = request.user
        friend = User.objects.get(username=username)
        
        # Verify if friend relation is active (accepted=True)
        exists = UserRelation.objects.filter(
            user=request.user, friend=friend, accepted=True
        ).exists()

        if not exists:
            return JsonResponse({"error": "You are not able to chat with this user."}, status=403)

        # Get relation key
        relation = UserRelation.objects.get(
            user=request.user, friend=friend, accepted=True
        )

        # Get previous messages
        messages = Messages.objects.filter(
            sender_name=usersen, receiver_name=friend
        ) | Messages.objects.filter(sender_name=friend, receiver_name=usersen)

        # Serialize messages
        messages_list = []
        for msg in messages:
            messages_list.append({
                "sender_name": msg.sender_name.username,
                "receiver_name": msg.receiver_name.username,
                "description": msg.description,
                "time": msg.time.strftime("%I:%M %p") if msg.time else ""
            })

        return JsonResponse({
            "relation_key": relation.relation_key,
            "curr_user": usersen.username,
            "friend": friend.username,
            "messages": messages_list
        })

    except User.DoesNotExist:
        return JsonResponse({"error": "User not found."}, status=404)
    except UserRelation.DoesNotExist:
        return JsonResponse({"error": "Chat relation details not found."}, status=404)
