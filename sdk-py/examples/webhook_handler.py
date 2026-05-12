import json
import sys
import os
from http.server import HTTPServer, BaseHTTPRequestHandler

# Help Python find the umojapay folder
sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__), '..')))

from umojapay import UmojaPay

# Initialize SDK
umoja = UmojaPay(
    api_key='YOUR_API_KEY',
    api_secret='YOUR_API_SECRET'
)

class WebhookHandler(BaseHTTPRequestHandler):
    def do_GET(self):
        if self.path == '/':
            self.send_response(200)
            self.send_header('Content-type', 'application/json')
            self.end_headers()
            self.wfile.write(json.dumps({"status": "running"}).encode())
        else:
            self.send_error(404)

    def do_POST(self):
        print(f"--- Incoming Request: {self.path} ---")
        if self.path == '/umojapay/webhook':
            content_length = int(self.headers.get('Content-Length', 0))
            post_data = self.rfile.read(content_length)
            print(f"Payload: {post_data.decode('utf-8')}")
            
            payload = json.loads(post_data.decode('utf-8'))
            signature = self.headers.get('X-Signature')
            print(f"Signature Received: {signature}")

            if umoja.verify_webhook(payload, signature):
                print(f"✅ Webhook Verified: {payload.get('reference')}")
                self.send_response(200)
                self.send_header('Content-type', 'application/json')
                self.end_headers()
                self.wfile.write(json.dumps({"status": "success"}).encode())
            else:
                print("❌ Invalid Webhook Signature!")
                self.send_response(401)
                self.end_headers()
        else:
            print(f"⚠️ Unknown Path: {self.path}")
            self.send_error(404)

if __name__ == '__main__':
    server = HTTPServer(('', 5000), WebhookHandler)
    print("Server started on port 5000...")
    server.serve_forever()
