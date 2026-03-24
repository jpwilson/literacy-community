import os
import sys
import traceback

def app(environ, start_response):
    """WSGI handler that tries to load Django, falls back to error details."""
    try:
        os.environ.setdefault("DJANGO_SETTINGS_MODULE", "config.settings")
        from django.core.wsgi import get_wsgi_application
        django_app = get_wsgi_application()
        return django_app(environ, start_response)
    except Exception as e:
        tb = traceback.format_exc()
        body = f"Django startup error:\n\n{tb}\n\nPython: {sys.version}\nPath: {sys.path}\nEnv DEBUG: {os.environ.get('DEBUG')}\nEnv DATABASE_URL: {os.environ.get('DATABASE_URL', 'NOT SET')[:30]}...\nCWD: {os.getcwd()}\nFiles: {os.listdir('.')}"
        start_response('500 Internal Server Error', [('Content-Type', 'text/plain')])
        return [body.encode('utf-8')]
