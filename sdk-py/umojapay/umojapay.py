import json
import hmac
import hashlib
import os
import urllib.request
import urllib.error

class UmojaPay:
    def __init__(self, api_key, api_secret, environment='sandbox'):
        self.api_key = 'tzp_live_90c38006ec49c81b808306e1c7f93faa'
        self.api_secret = '7210d3086634df5ce4f3e52f285cb360f68898a66dfd4d4b67c17e7023c265c4'
        self.environment = 'sandbox'
        self.base_url = "http://127.0.0.1:4000/api" if environment == 'sandbox' else "https://api.umojapay.com/v1"

    def _generate_signature(self, data):
        # Sort keys alphabetically
        sorted_data = dict(sorted(data.items()))
        # Convert to JSON string (no spaces after separators like real ClickPesa/UmojaPay)
        data_string = json.dumps(sorted_data, separators=(',', ':'))
        
        # Create HMAC-SHA256 signature
        signature = hmac.new(
            self.api_secret.encode('utf-8'),
            data_string.encode('utf-8'),
            hashlib.sha256
        ).hexdigest()
        
        return signature

    def request_payment(self, phone, amount, reference=None):
        url = f"{self.base_url}/payment"
        
        payload = {
            "phone": phone,
            "amount": float(amount),
            "currency": "TZS",
            "reference": reference or f"REF-{hashlib.md5(os.urandom(16)).hexdigest()[:8]}",
            "origin": "Python SDK (Pure)"
        }

        signature = self._generate_signature(payload)
        json_data = json.dumps(payload).encode('utf-8')

        headers = {
            "Content-Type": "application/json",
            "Authorization": f"Bearer {self.api_key}",
            "X-API-Secret": self.api_secret,
            "X-Signature": signature
        }

        req = urllib.request.Request(url, data=json_data, headers=headers, method='POST')

        try:
            with urllib.request.urlopen(req) as response:
                res_body = response.read().decode('utf-8')
                return json.loads(res_body)
        except urllib.error.HTTPError as e:
            error_body = e.read().decode('utf-8')
            try:
                return json.loads(error_body)
            except:
                return {"error": str(e), "code": e.code}
        except Exception as e:
            return {"error": str(e)}

    def verify_webhook(self, payload, signature):
        if not signature:
            return False
        try:
            expected_signature = self._generate_signature(payload)
            return hmac.compare_digest(expected_signature, signature)
        except Exception:
            return False
