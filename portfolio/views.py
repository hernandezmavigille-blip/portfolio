from django.shortcuts import render, redirect
from django.contrib import messages
from django.http import JsonResponse
from .models import Skill, Certificate, ContactMessage
from .forms import ContactForm


def home(request):
    """Main portfolio page."""
    skills = Skill.objects.all()
    certificates = Certificate.objects.all()
    context = {
        'skills': skills,
        'certificates': certificates,
    }
    return render(request, 'portfolio/index.html', context)


def contact_submit(request):
    """Handle contact form submission via AJAX."""
    if request.method == 'POST':
        form = ContactForm(request.POST)
        if form.is_valid():
            form.save()
            return JsonResponse({
                'success': True,
                'message': "Thank you! Your message has been sent successfully. I'll get back to you soon!"
            })
        else:
            errors = {field: errors[0] for field, errors in form.errors.items()}
            return JsonResponse({'success': False, 'errors': errors}, status=400)
    return JsonResponse({'success': False, 'message': 'Invalid request'}, status=405)


def about(request):
    """About page."""
    return render(request, 'portfolio/about.html')
