from flask import Flask, send_from_directory, jsonify
from flask_cors import CORS
import subprocess
import os
import sys
import time
import requests
import atexit

app = Flask(__name__, static_folder='.')
CORS(app)

# Global variable to track Ollama process
ollama_process = None

def is_ollama_running():
    """Check if Ollama is already running"""
    try:
        response = requests.get('http://localhost:11434/api/tags', timeout=2)
        return response.status_code == 200
    except:
        return False

def start_ollama():
    """Start Ollama service"""
    global ollama_process

    if is_ollama_running():
        print("Ollama is already running!")
        return True

    print("Starting Ollama...")
    try:
        # Start Ollama serve in background
        ollama_process = subprocess.Popen(
            ['ollama', 'serve'],
            stdout=subprocess.PIPE,
            stderr=subprocess.PIPE,
            creationflags=subprocess.CREATE_NEW_CONSOLE if sys.platform == 'win32' else 0
        )

        # Wait for Ollama to be ready
        max_retries = 30
        for i in range(max_retries):
            if is_ollama_running():
                print("Ollama started successfully!")
                return True
            time.sleep(1)
            print(f"Waiting for Ollama to start... ({i+1}/{max_retries})")

        print("Ollama failed to start in time")
        return False
    except FileNotFoundError:
        print("Error: Ollama not found. Please make sure Ollama is installed and in PATH.")
        return False
    except Exception as e:
        print(f"Error starting Ollama: {e}")
        return False

def check_model():
    """Check if the required model is available"""
    try:
        response = requests.get('http://localhost:11434/api/tags')
        if response.status_code == 200:
            models = response.json().get('models', [])
            model_names = [model.get('name', '') for model in models]

            if any('gpt-oss:20b' in name for name in model_names):
                print("Model gpt-oss:20b is available!")
                return True
            else:
                print("Warning: Model gpt-oss:20b not found!")
                print("Available models:", model_names)
                print("You may need to run: ollama pull gpt-oss:20b")
                return False
    except Exception as e:
        print(f"Error checking models: {e}")
        return False

def cleanup():
    """Clean up Ollama process on exit"""
    global ollama_process
    if ollama_process:
        print("Stopping Ollama...")
        ollama_process.terminate()
        try:
            ollama_process.wait(timeout=5)
        except subprocess.TimeoutExpired:
            ollama_process.kill()

# Register cleanup function
atexit.register(cleanup)

@app.route('/')
def index():
    """Serve the main HTML file"""
    return send_from_directory('.', 'index.html')

@app.route('/<path:path>')
def serve_static(path):
    """Serve static files (CSS, JS)"""
    return send_from_directory('.', path)

@app.route('/api/status')
def status():
    """Check server and Ollama status"""
    ollama_running = is_ollama_running()
    model_available = check_model() if ollama_running else False

    return jsonify({
        'ollama_running': ollama_running,
        'model_available': model_available
    })

if __name__ == '__main__':
    print("=" * 50)
    print("Tom & Bob Conversation Loop Server")
    print("=" * 50)

    # Start Ollama
    if not start_ollama():
        print("\nWarning: Could not start Ollama automatically.")
        print("Please start Ollama manually and ensure it's running on port 11434")
    else:
        # Check if model is available
        check_model()

    print("\n" + "=" * 50)
    print("Starting Flask server...")
    print("Open http://localhost:5000 in your browser")
    print("Press Ctrl+C to stop")
    print("=" * 50 + "\n")

    # Start Flask server
    app.run(host='0.0.0.0', port=5000, debug=False)
